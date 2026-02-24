import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

function extractStoragePath(url: string): { bucket: string; path: string } | null {
  try {
    const u = new URL(url);
    const parts = u.pathname.split('/');
    const idx = parts.indexOf('public');
    if (idx === -1 || idx >= parts.length - 2) return null;
    return { bucket: parts[idx + 1], path: parts.slice(idx + 2).join('/') };
  } catch { return null; }
}

async function deleteStorageByUrls(adminClient: ReturnType<typeof createClient>, urls: string[]) {
  const groups: Record<string, string[]> = {};
  for (const url of urls) {
    if (!url) continue;
    const info = extractStoragePath(url);
    if (info) (groups[info.bucket] ??= []).push(info.path);
  }
  for (const [bucket, paths] of Object.entries(groups)) {
    await adminClient.storage.from(bucket).remove(paths);
  }
}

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

    const { data: { user }, error: userError } = await callerClient.auth.getUser(
      authHeader.replace('Bearer ', '')
    );

    if (userError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = user.id;
    console.log(`Starting self-deletion for user: ${userId}`);

    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const errors: string[] = [];
    const del = async (table: string, column: string, value: string) => {
      const { error } = await adminClient.from(table).delete().eq(column, value);
      if (error) errors.push(`${table}.${column}: ${error.message}`);
    };

    // 1. Collect image URLs before deletion
    const imageUrlsToDelete: string[] = [];

    const { data: userAds } = await adminClient.from('advertisements').select('image_url').eq('user_id', userId);
    if (userAds) imageUrlsToDelete.push(...userAds.map(a => a.image_url).filter(Boolean));

    const { data: userDrivers } = await adminClient.from('drivers').select('avatar_url, cover_image, vehicle_photo, cnh_photo').eq('user_id', userId);
    if (userDrivers) {
      for (const d of userDrivers) {
        if (d.avatar_url) imageUrlsToDelete.push(d.avatar_url);
        if (d.cover_image) imageUrlsToDelete.push(d.cover_image);
        if (d.vehicle_photo) imageUrlsToDelete.push(d.vehicle_photo);
        if (d.cnh_photo) imageUrlsToDelete.push(d.cnh_photo);
      }
    }

    const { data: userBusinesses } = await adminClient
      .from('business_profiles')
      .select('business_id, avatar_url, cover_image, fotos, products')
      .eq('user_id', userId);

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

    const { data: userSellItems } = await adminClient.from('sell_items').select('images').or(`user_id.eq.${userId},seller_id.eq.${userId}`);
    if (userSellItems) {
      for (const item of userSellItems) {
        if (item.images) imageUrlsToDelete.push(...(item.images as string[]));
      }
    }

    // 2. Delete from related tables
    await del('sell_item_payments', 'user_id', userId);
    await del('sell_item_reports', 'reporter_id', userId);
    await del('review_likes', 'user_id', userId);
    await del('notifications', 'user_id', userId);
    await del('user_favorites', 'user_id', userId);
    await del('pinned_drivers', 'user_id', userId);
    await del('game_scores', 'user_id', userId);
    await del('sell_items', 'user_id', userId);
    await del('sell_items', 'seller_id', userId);
    await del('news', 'author_id', userId);
    await del('advertisements', 'user_id', userId);
    await del('drivers', 'user_id', userId);
    await del('business_profiles', 'user_id', userId);
    await del('account_recovery', 'user_id', userId);

    // 3. Clean JSONB ratings from business_profiles
    const { data: allBusinesses } = await adminClient.from('business_profiles').select('business_id, ratings');
    if (allBusinesses) {
      for (const biz of allBusinesses) {
        const ratings = biz.ratings as { average?: number; count?: number; reviews?: Array<{ user_id: string; rating: number }> } | null;
        if (!ratings?.reviews?.some(r => r.user_id === userId)) continue;
        const updatedReviews = ratings.reviews!.filter(r => r.user_id !== userId);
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
        if (!ratings?.reviews?.some(r => r.user_id === userId)) continue;
        const updatedReviews = ratings.reviews!.filter(r => r.user_id !== userId);
        const count = updatedReviews.length;
        const average = count > 0 ? updatedReviews.reduce((s, r) => s + (r.rating || 0), 0) / count : 5;
        await adminClient.from('drivers').update({
          ratings: { ...ratings, reviews: updatedReviews, count, average },
          rating: average,
        }).eq('id', driver.id);
      }
    }

    // 5. Delete user_roles
    await del('user_roles', 'user_id', userId);

    // 6. Delete storage
    await deleteUserStorageFolders(adminClient, userId);
    if (imageUrlsToDelete.length > 0) {
      await deleteStorageByUrls(adminClient, imageUrlsToDelete);
    }

    // 7. Delete profile
    await del('profiles', 'id', userId);

    // 8. Delete auth user (last)
    const { error: authError } = await adminClient.auth.admin.deleteUser(userId);
    if (authError) errors.push(`auth.deleteUser: ${authError.message}`);

    const criticalErrors = errors.filter(e => e.includes('profiles:') || e.includes('auth.deleteUser'));
    const success = criticalErrors.length === 0;

    if (errors.length > 0) console.warn('Errors during self-deletion:', errors);
    console.log(`Self-deletion of ${userId} completed. Success: ${success}`);

    return new Response(
      JSON.stringify({ success, message: success ? 'Conta excluída com sucesso' : 'Exclusão parcial', errors }),
      { status: success ? 200 : 207, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in delete-user-account:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Erro desconhecido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
