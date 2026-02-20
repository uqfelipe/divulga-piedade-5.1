import { supabase } from '@/integrations/supabase/client';
import type { BusinessRatings } from '@/types/business';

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
  const { error } = await supabase.rpc('add_business_rating', {
    p_business_id: businessId,
    p_user_id: userId,
    p_rating: rating,
    p_comment: comment || null
  });

  if (error) throw error;
  return { updated: false };
}

export async function deleteRating(businessId: number, userId: string) {
  const { error } = await supabase.rpc('delete_business_rating', {
    p_business_id: businessId,
    p_user_id: userId
  });
  
  if (error) throw error;
}

export async function getBusinessAverageRating(businessId: number) {
  const { data, error } = await supabase
    .from('business_profiles')
    .select('ratings')
    .eq('business_id', businessId)
    .single();
  
  if (error) throw error;
  
  const ratings = data?.ratings as unknown as BusinessRatings | null;
  return ratings?.average ?? 0;
}
