import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function deleteUserStorage(adminClient: ReturnType<typeof createClient>, userId: string) {
  const buckets = ['avatars', 'profile-covers', 'posts-images'];

  for (const bucket of buckets) {
    // List files in the user's folder
    const { data: files } = await adminClient.storage.from(bucket).list(userId);
    if (files && files.length > 0) {
      const paths = files.map((f) => `${userId}/${f.name}`);
      await adminClient.storage.from(bucket).remove(paths);
    }

    // Also try root-level files named after the userId
    const { data: rootFiles } = await adminClient.storage.from(bucket).list('', {
      search: userId,
    });
    if (rootFiles && rootFiles.length > 0) {
      const paths = rootFiles.map((f) => f.name);
      await adminClient.storage.from(bucket).remove(paths);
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
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Verify the calling user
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
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userId = user.id;
    console.log(`Starting full account deletion for user: ${userId}`);

    // Service role client for all operations
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    const errors: string[] = [];

    // 1. Delete sell_item_payments
    const { error: e1 } = await adminClient.from('sell_item_payments').delete().eq('user_id', userId);
    if (e1) errors.push(`sell_item_payments: ${e1.message}`);

    // 2. Delete sell_item_reports (as reporter)
    const { error: e2 } = await adminClient.from('sell_item_reports').delete().eq('reporter_id', userId);
    if (e2) errors.push(`sell_item_reports: ${e2.message}`);

    // 3. Delete review_likes
    const { error: e3 } = await adminClient.from('review_likes').delete().eq('user_id', userId);
    if (e3) errors.push(`review_likes: ${e3.message}`);

    // 4. Delete notifications
    const { error: e4 } = await adminClient.from('notifications').delete().eq('user_id', userId);
    if (e4) errors.push(`notifications: ${e4.message}`);

    // 5. Delete user_favorites
    const { error: e5 } = await adminClient.from('user_favorites').delete().eq('user_id', userId);
    if (e5) errors.push(`user_favorites: ${e5.message}`);

    // 6. Delete pinned_drivers
    const { error: e6 } = await adminClient.from('pinned_drivers').delete().eq('user_id', userId);
    if (e6) errors.push(`pinned_drivers: ${e6.message}`);

    // 7. Delete game_scores
    const { error: e7 } = await adminClient.from('game_scores').delete().eq('user_id', userId);
    if (e7) errors.push(`game_scores: ${e7.message}`);

    // 8. Delete sell_items
    const { error: e8a } = await adminClient.from('sell_items').delete().eq('user_id', userId);
    if (e8a) errors.push(`sell_items (user_id): ${e8a.message}`);
    const { error: e8b } = await adminClient.from('sell_items').delete().eq('seller_id', userId);
    if (e8b) errors.push(`sell_items (seller_id): ${e8b.message}`);

    // 9. Delete news authored by user
    const { error: e9 } = await adminClient.from('news').delete().eq('author_id', userId);
    if (e9) errors.push(`news: ${e9.message}`);

    // 10. Clean JSONB ratings from business_profiles
    const { data: businesses } = await adminClient
      .from('business_profiles')
      .select('business_id, ratings');

    if (businesses) {
      for (const biz of businesses) {
        const ratings = biz.ratings as { average?: number; count?: number; reviews?: Array<{ user_id: string; rating: number }> } | null;
        if (!ratings?.reviews) continue;

        const hasUserReview = ratings.reviews.some((r) => r.user_id === userId);
        if (!hasUserReview) continue;

        const updatedReviews = ratings.reviews.filter((r) => r.user_id !== userId);
        const count = updatedReviews.length;
        const average = count > 0
          ? updatedReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / count
          : 0;

        await adminClient.from('business_profiles').update({
          ratings: { ...ratings, reviews: updatedReviews, count, average }
        }).eq('business_id', biz.business_id);
      }
    }

    // 11. Clean JSONB ratings from drivers
    const { data: drivers } = await adminClient
      .from('drivers')
      .select('id, ratings');

    if (drivers) {
      for (const driver of drivers) {
        const ratings = driver.ratings as { average?: number; count?: number; reviews?: Array<{ user_id: string; rating: number }> } | null;
        if (!ratings?.reviews) continue;

        const hasUserReview = ratings.reviews.some((r) => r.user_id === userId);
        if (!hasUserReview) continue;

        const updatedReviews = ratings.reviews.filter((r) => r.user_id !== userId);
        const count = updatedReviews.length;
        const average = count > 0
          ? updatedReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / count
          : 5;

        await adminClient.from('drivers').update({
          ratings: { ...ratings, reviews: updatedReviews, count, average },
          rating: average,
        }).eq('id', driver.id);
      }
    }

    // 12. Delete account_recovery
    const { error: e12 } = await adminClient.from('account_recovery').delete().eq('user_id', userId);
    if (e12) errors.push(`account_recovery: ${e12.message}`);

    // 13. Delete user_roles
    const { error: e13 } = await adminClient.from('user_roles').delete().eq('user_id', userId);
    if (e13) errors.push(`user_roles: ${e13.message}`);

    // 14. Clean storage buckets
    await deleteUserStorage(adminClient, userId);

    // 15. Delete profile
    const { error: e15 } = await adminClient.from('profiles').delete().eq('id', userId);
    if (e15) errors.push(`profiles: ${e15.message}`);

    // 16. Delete auth user (last step)
    const { error: authError } = await adminClient.auth.admin.deleteUser(userId);
    if (authError) {
      errors.push(`auth.deleteUser: ${authError.message}`);
    }

    if (errors.length > 0) {
      console.warn('Partial errors during self-deletion:', errors);
    }

    console.log(`Account deletion completed for user: ${userId}`);

    return new Response(
      JSON.stringify({ success: true, message: 'Conta excluída com sucesso', errors }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error in delete-user-account function:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
