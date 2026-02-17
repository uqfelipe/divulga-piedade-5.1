import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';

export interface SubmitBusinessResponseParams {
  businessId: number;
  reviewId: string;
  response: string;
}

export async function submitBusinessResponse({
  businessId,
  reviewId,
  response,
}: SubmitBusinessResponseParams) {
  // Validação client-side
  const trimmedResponse = response.trim();
  
  if (trimmedResponse.length < 10) {
    throw new Error('A resposta deve ter no mínimo 10 caracteres');
  }
  
  if (trimmedResponse.length > 500) {
    throw new Error('A resposta deve ter no máximo 500 caracteres');
  }
  
  // Chamar função do banco
  const { error } = await (supabase.rpc as any)('respond_to_business_review', {
    p_business_id: businessId,
    p_review_id: reviewId,
    p_response: trimmedResponse
  });
  
  if (error) throw error;
}

export async function updateBusinessResponse({
  businessId,
  reviewId,
  response,
}: SubmitBusinessResponseParams) {
  const trimmedResponse = response.trim();
  if (trimmedResponse.length < 10) throw new Error('A resposta deve ter no mínimo 10 caracteres');
  if (trimmedResponse.length > 500) throw new Error('A resposta deve ter no máximo 500 caracteres');

  const { error } = await (supabase.rpc as any)('update_business_review_response', {
    p_business_id: businessId,
    p_review_id: reviewId,
    p_response: trimmedResponse,
  });
  if (error) throw error;
}

export interface DeleteBusinessResponseParams {
  businessId: number;
  reviewId: string;
}

export async function deleteBusinessResponse({
  businessId,
  reviewId,
}: DeleteBusinessResponseParams) {
  const { error } = await (supabase.rpc as any)('delete_business_review_response', {
    p_business_id: businessId,
    p_review_id: reviewId,
  });
  if (error) throw error;
}

export async function checkUserCanRespond(businessId: number): Promise<boolean> {
  const { data, error } = await (supabase.rpc as any)('can_edit_business', {
    p_business_id: businessId
  });
  if (error) {
    logger.error('Error checking permissions:', error);
    return false;
  }
  return data === true;
}
