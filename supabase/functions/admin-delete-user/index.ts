import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ALLOWED_ORIGINS = [
  'https://divulgacaratinga.com.br',
  'https://www.divulgacaratinga.com.br',
  'https://id-preview--6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovable.app',
  'https://6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovableproject.com',
];

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('Origin') || '';
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
  };
}

/** Extract storage path from a Supabase public URL */
function extractStoragePath(url: string): { bucket: string; path: string } | null {
  try {
    const u = new URL(url);
    const parts = u.pathname.split('/');
    const idx = parts.indexOf('public');
    if (idx === -1 || idx >= parts.length - 2) return null;
    return { bucket: parts[idx + 1], path: parts.slice(idx + 2).join('/') };
  } catch { return null; }
}

/** Delete files from storage by extracting paths from URLs */
async function deleteStorageByUrls(adminClient: ReturnType<typeof createClient>, urls: string[]) {
  const groups: Record<string, string[]> = {};
  for (const url of urls) {
    if (!url) continue;
    const info = extractStoragePath(url);
    if (info) {
      (groups[info.bucket] ??= []).push(info.path);
    }
  }
  for (const [bucket, paths] of Object.entries(groups)) {
    await adminClient.storage.from(bucket).remove(paths);
  }
}

/** Delete all files in a user's folder across standard buckets */
async function deleteUserStorageFolders(adminClient: ReturnType<typeof createClient>, userId: string) {
  const buckets = ['avatars', 'profile-covers', 'posts-images'];
  for (const bucket of buckets) {
    const { data: files } = await adminClient.storage.from(bucket).list(userId);
    if (files?.length) {
      await adminClient.storage.from(bucket).remove(files.map(f => `${userId}/${f.name}`));
    }
    const { data: rootFiles } = await adminClient.storage.from(bucket).list('', { search: userId });
    if (rootFiles?.length) {
      await adminClient.storage.from(bucket).remove(rootFiles.map(f => f.name));
    }
  }
}

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'No authorization header' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const callerClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData, error: userError } = await callerClient.auth.getUser();
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const callerUserId = userData.user.id;

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Verify admin role server-side
    const { data: roleData } = await adminClient
      .from('user_roles').select('role')
      .eq('user_id', callerUserId).eq('role', 'admin').single();

    if (!roleData) {
      return new Response(JSON.stringify({ error: 'Forbidden: Admin role required' }), {
        status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { targetUserId } = await req.json();
    if (!targetUserId) {
      return new Response(JSON.stringify({ error: 'targetUserId is required' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (targetUserId === callerUserId) {
      return new Response(JSON.stringify({ error: 'Cannot delete your own account' }), {
        status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log(`Admin ${callerUserId} starting deletion of user ${targetUserId}`);
    const errors: string[] = [];

    // Helper to delete and track errors
    const del = async (table: string, column: string, value: string) => {
      const { error } = await adminClient.from(table).delete().eq(column, value);
      if (error) errors.push(`${table}.${column}: ${error.message}`);
    };

    // 1. Collect image URLs from user's records BEFORE deleting them
    const imageUrlsToDelete: string[] = [];

    // Collect advertisement images
    const { data: userAds } = await adminClient.from('advertisements').select('image_url').eq('user_id', targetUserId);
    if (userAds) imageUrlsToDelete.push(...userAds.map(a => a.image_url).filter(Boolean));

    // Collect driver images
    const { data: userDrivers } = await adminClient.from('drivers').select('avatar_url, cover_image, vehicle_photo, cnh_photo').eq('user_id', targetUserId);
    if (userDrivers) {
      for (const d of userDrivers) {
        if (d.avatar_url) imageUrlsToDelete.push(d.avatar_url);
        if (d.cover_image) imageUrlsToDelete.push(d.cover_image);
        if (d.vehicle_photo) imageUrlsToDelete.push(d.vehicle_photo);
        if (d.cnh_photo) imageUrlsToDelete.push(d.cnh_photo);
      }
    }

    // Collect business images
    const { data: userBusinesses } = await adminClient
      .from('business_profiles')
      .select('business_id, avatar_url, cover_image, fotos, products')
      .eq('user_id', targetUserId);

    if (userBusinesses) {
      for (const biz of userBusinesses) {
        if (biz.avatar_url) imageUrlsToDelete.push(biz.avatar_url);
        if (biz.cover_image) imageUrlsToDelete.push(biz.cover_image);
        const fotos = biz.fotos as string[] | null;
        if (fotos) imageUrlsToDelete.push(...fotos);
        const products = biz.products as Array<{ image?: string }> | null;
        if (products) imageUrlsToDelete.push(...products.map(p => p.image).filter(Boolean) as string[]);
      }
    }

    // Collect sell_items images
    const { data: userSellItems } = await adminClient.from('sell_items').select('images').or(`user_id.eq.${targetUserId},seller_id.eq.${targetUserId}`);
    if (userSellItems) {
      for (const item of userSellItems) {
        if (item.images) imageUrlsToDelete.push(...(item.images as string[]));
      }
    }

    // 2. Delete from all related tables (order matters for FK constraints)
    await del('sell_item_payments', 'user_id', targetUserId);
    await del('sell_item_reports', 'reporter_id', targetUserId);
    await del('review_likes', 'user_id', targetUserId);
    await del('notifications', 'user_id', targetUserId);
    await del('user_favorites', 'user_id', targetUserId);
    await del('pinned_drivers', 'user_id', targetUserId);
    await del('game_scores', 'user_id', targetUserId);
    await del('sell_items', 'user_id', targetUserId);
    await del('sell_items', 'seller_id', targetUserId);
    await del('news', 'author_id', targetUserId);
    await del('advertisements', 'user_id', targetUserId);
    await del('drivers', 'user_id', targetUserId);
    await del('business_profiles', 'user_id', targetUserId);

    // 3. Clean JSONB ratings from business_profiles
    const { data: allBusinesses } = await adminClient.from('business_profiles').select('business_id, ratings');
    if (allBusinesses) {
      for (const biz of allBusinesses) {
        const ratings = biz.ratings as { average?: number; count?: number; reviews?: Array<{ user_id: string; rating: number }> } | null;
        if (!ratings?.reviews?.some(r => r.user_id === targetUserId)) continue;
        const updatedReviews = ratings.reviews!.filter(r => r.user_id !== targetUserId);
        const count = updatedReviews.length;
        const average = count > 0 ? updatedReviews.reduce((s, r) => s + (r.rating || 0), 0) / count : 0;
        await adminClient.from('business_profiles').update({
          ratings: { ...ratings, reviews: updatedReviews, count, average }
        }).eq('business_id', biz.business_id);
      }
    }

    // 4. Clean JSONB ratings from drivers
    const { data: allDrivers } = await adminClient.from('drivers').select('id, ratings');
    if (allDrivers) {
      for (const driver of allDrivers) {
        const ratings = driver.ratings as { average?: number; count?: number; reviews?: Array<{ user_id: string; rating: number }> } | null;
        if (!ratings?.reviews?.some(r => r.user_id === targetUserId)) continue;
        const updatedReviews = ratings.reviews!.filter(r => r.user_id !== targetUserId);
        const count = updatedReviews.length;
        const average = count > 0 ? updatedReviews.reduce((s, r) => s + (r.rating || 0), 0) / count : 5;
        await adminClient.from('drivers').update({
          ratings: { ...ratings, reviews: updatedReviews, count, average },
          rating: average,
        }).eq('id', driver.id);
      }
    }

    // 5. Delete user_roles
    await del('user_roles', 'user_id', targetUserId);

    // 6. Delete storage
    await deleteUserStorageFolders(adminClient, targetUserId);
    if (imageUrlsToDelete.length > 0) {
      await deleteStorageByUrls(adminClient, imageUrlsToDelete);
    }

    // 7. Delete profile
    await del('profiles', 'id', targetUserId);

    // 8. Delete auth user (always last)
    const { error: authError } = await adminClient.auth.admin.deleteUser(targetUserId);
    if (authError) errors.push(`auth.deleteUser: ${authError.message}`);

    const criticalErrors = errors.filter(e =>
      e.includes('profiles:') || e.includes('auth.deleteUser')
    );
    const success = criticalErrors.length === 0;
    const status = success ? 200 : 207;

    console.log(`Deletion of ${targetUserId} completed. Success: ${success}. Errors: ${errors.length}`);

    return new Response(
      JSON.stringify({ success, errors, message: success ? 'Conta excluída com sucesso' : 'Exclusão parcial — verifique os erros' }),
      { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Unexpected error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
