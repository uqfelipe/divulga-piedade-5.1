
import { supabase } from '@/integrations/supabase/client';

export interface SubmitRatingParams {
  businessId: number;
  userId: string;
  rating: number;
  comment: string | null;
  userRatingId?: string;
}

export async function submitRating({
  businessId,
  userId,
  rating,
  comment,
}: SubmitRatingParams) {
  // Use the new RPC function to add rating to JSONB
  const { error } = await (supabase.rpc as any)('add_business_rating', {
    p_business_id: businessId,
    p_user_id: userId,
    p_rating: rating,
    p_comment: comment || null
  });

  if (error) throw error;
  return { updated: false };
}

export async function deleteRating(businessId: number, userId: string) {
  const { error } = await (supabase.rpc as any)('delete_business_rating', {
    p_business_id: businessId,
    p_user_id: userId
  });
  
  if (error) throw error;
}

export async function getBusinessAverageRating(businessId: number) {
  // Fetch directly from JSONB field
  const { data, error } = await supabase
    .from('business_profiles')
    .select('ratings')
    .eq('business_id', businessId)
    .single();
  
  if (error) throw error;
  
  const ratings = data?.ratings as any;
  return ratings?.average || 0;
}
