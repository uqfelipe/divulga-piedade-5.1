import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader?.startsWith('Bearer ')) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Caller client (to verify admin role)
    const callerClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const token = authHeader.replace('Bearer ', '');
    const { data: claimsData, error: claimsError } = await callerClient.auth.getClaims(token);
    if (claimsError || !claimsData?.claims) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const callerUserId = claimsData.claims.sub;

    // Service role client for all deletions
    const adminClient = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    // Verify caller is admin
    const { data: roleData } = await adminClient
      .from('user_roles')
      .select('role')
      .eq('user_id', callerUserId)
      .eq('role', 'admin')
      .single();

    if (!roleData) {
      return new Response(JSON.stringify({ error: 'Forbidden: Admin role required' }), {
        status: 403,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { targetUserId } = await req.json();

    if (!targetUserId) {
      return new Response(JSON.stringify({ error: 'targetUserId is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Prevent self-deletion
    if (targetUserId === callerUserId) {
      return new Response(JSON.stringify({ error: 'Cannot delete your own account' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const errors: string[] = [];

    // 1. Delete sell_item_payments
    const { error: e1 } = await adminClient.from('sell_item_payments').delete().eq('user_id', targetUserId);
    if (e1) errors.push(`sell_item_payments: ${e1.message}`);

    // 2. Delete sell_item_reports (reporter)
    const { error: e2 } = await adminClient.from('sell_item_reports').delete().eq('reporter_id', targetUserId);
    if (e2) errors.push(`sell_item_reports: ${e2.message}`);

    // 3. Delete post_reports (reporter)
    const { error: e3 } = await adminClient.from('post_reports').delete().eq('reporter_id', targetUserId);
    if (e3) errors.push(`post_reports: ${e3.message}`);

    // 4. Delete review_likes
    const { error: e4 } = await adminClient.from('review_likes').delete().eq('user_id', targetUserId);
    if (e4) errors.push(`review_likes: ${e4.message}`);

    // 5. Delete poll_votes
    const { error: e5 } = await adminClient.from('poll_votes').delete().eq('user_id', targetUserId);
    if (e5) errors.push(`poll_votes: ${e5.message}`);

    // 6. Delete post_reactions
    const { error: e6 } = await adminClient.from('post_reactions').delete().eq('user_id', targetUserId);
    if (e6) errors.push(`post_reactions: ${e6.message}`);

    // 7. Delete post_comments
    const { error: e7 } = await adminClient.from('post_comments').delete().eq('user_id', targetUserId);
    if (e7) errors.push(`post_comments: ${e7.message}`);

    // 8. Delete posts
    const { error: e8 } = await adminClient.from('posts').delete().eq('author', targetUserId);
    if (e8) errors.push(`posts: ${e8.message}`);

    // 9. Delete news
    const { error: e9 } = await adminClient.from('news').delete().eq('author_id', targetUserId);
    if (e9) errors.push(`news: ${e9.message}`);

    // 10. Delete sell_items
    const { error: e10a } = await adminClient.from('sell_items').delete().eq('user_id', targetUserId);
    if (e10a) errors.push(`sell_items (user_id): ${e10a.message}`);
    const { error: e10b } = await adminClient.from('sell_items').delete().eq('seller_id', targetUserId);
    if (e10b) errors.push(`sell_items (seller_id): ${e10b.message}`);

    // 11. Delete notifications
    const { error: e11 } = await adminClient.from('notifications').delete().eq('user_id', targetUserId);
    if (e11) errors.push(`notifications: ${e11.message}`);

    // 12. Delete user_favorites
    const { error: e12 } = await adminClient.from('user_favorites').delete().eq('user_id', targetUserId);
    if (e12) errors.push(`user_favorites: ${e12.message}`);

    // 13. Delete pinned_drivers
    const { error: e13 } = await adminClient.from('pinned_drivers').delete().eq('user_id', targetUserId);
    if (e13) errors.push(`pinned_drivers: ${e13.message}`);

    // 14. Delete game_scores
    const { error: e14 } = await adminClient.from('game_scores').delete().eq('user_id', targetUserId);
    if (e14) errors.push(`game_scores: ${e14.message}`);

    // 15. Clean JSONB ratings from business_profiles
    const { data: businesses } = await adminClient
      .from('business_profiles')
      .select('business_id, ratings');

    if (businesses) {
      for (const biz of businesses) {
        const ratings = biz.ratings as { average?: number; count?: number; reviews?: Array<{ user_id: string; rating: number }> } | null;
        if (!ratings?.reviews) continue;

        const hasUserReview = ratings.reviews.some((r) => r.user_id === targetUserId);
        if (!hasUserReview) continue;

        const updatedReviews = ratings.reviews.filter((r) => r.user_id !== targetUserId);
        const count = updatedReviews.length;
        const average = count > 0
          ? updatedReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / count
          : 0;

        await adminClient.from('business_profiles').update({
          ratings: { ...ratings, reviews: updatedReviews, count, average }
        }).eq('business_id', biz.business_id);
      }
    }

    // 16. Clean JSONB ratings from drivers
    const { data: drivers } = await adminClient
      .from('drivers')
      .select('id, ratings, rating');

    if (drivers) {
      for (const driver of drivers) {
        const ratings = driver.ratings as { average?: number; count?: number; reviews?: Array<{ user_id: string; rating: number }> } | null;
        if (!ratings?.reviews) continue;

        const hasUserReview = ratings.reviews.some((r) => r.user_id === targetUserId);
        if (!hasUserReview) continue;

        const updatedReviews = ratings.reviews.filter((r) => r.user_id !== targetUserId);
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

    // 17. Delete user_roles
    const { error: e17 } = await adminClient.from('user_roles').delete().eq('user_id', targetUserId);
    if (e17) errors.push(`user_roles: ${e17.message}`);

    // 18. Delete account_recovery
    const { error: e18 } = await adminClient.from('account_recovery').delete().eq('user_id', targetUserId);
    if (e18) errors.push(`account_recovery: ${e18.message}`);

    // 19. Delete storage files for user buckets
    const buckets = ['avatars', 'profile-covers', 'posts-images'];
    for (const bucket of buckets) {
      const { data: files } = await adminClient.storage.from(bucket).list(targetUserId);
      if (files && files.length > 0) {
        const paths = files.map((f) => `${targetUserId}/${f.name}`);
        await adminClient.storage.from(bucket).remove(paths);
      }
      // Also try root-level files named after the userId
      const { data: rootFiles } = await adminClient.storage.from(bucket).list('', {
        search: targetUserId,
      });
      if (rootFiles && rootFiles.length > 0) {
        const paths = rootFiles.map((f) => f.name);
        await adminClient.storage.from(bucket).remove(paths);
      }
    }

    // 19b. Delete product-images from user's businesses
    const { data: userBusinesses } = await adminClient
      .from('business_profiles')
      .select('business_id, products')
      .eq('user_id', targetUserId);

    if (userBusinesses) {
      for (const biz of userBusinesses) {
        const products = biz.products as Array<{ image?: string }> | null;
        if (!products || products.length === 0) continue;

        const imageUrls = products
          .map((p) => p.image)
          .filter((url): url is string => !!url);

        const paths = imageUrls.map((url) => {
          // Extract path from Supabase storage URL
          const match = url.match(/product-images\/(.+)$/);
          return match ? match[1] : null;
        }).filter((p): p is string => !!p);

        if (paths.length > 0) {
          await adminClient.storage.from('product-images').remove(paths);
        }
      }
    }

    // 20. Delete profile
    const { error: e20 } = await adminClient.from('profiles').delete().eq('id', targetUserId);
    if (e20) errors.push(`profiles: ${e20.message}`);

    // 21. Delete auth user (last step)
    const { error: authError } = await adminClient.auth.admin.deleteUser(targetUserId);
    if (authError) {
      errors.push(`auth.deleteUser: ${authError.message}`);
    }

    if (errors.length > 0) {
      console.error('Partial errors during deletion:', errors);
    }

    return new Response(JSON.stringify({ success: true, errors }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Unexpected error:', err);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
