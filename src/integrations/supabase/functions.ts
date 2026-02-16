
// This file contains TypeScript interfaces for Supabase RPC functions
// It helps TypeScript understand the return types of our custom database functions

export interface PollVote {
  id: string;
  post_id: string;
  user_id: string;
  option_index: number;
  created_at?: string;
}

// The TypeScript declaration below is just for documentation
// and won't be used directly in the code
declare module '@supabase/supabase-js' {
  interface SupabaseClient {
    rpc<T = any>(
      fn: 'get_poll_votes_for_post',
      params: { post_id_param: string }
    ): Promise<{ data: PollVote[]; error: any }>;
    
    rpc<T = any>(
      fn: 'check_user_vote',
      params: { post_id_param: string; user_id_param: string }
    ): Promise<{ data: boolean; error: any }>;
    
    rpc<T = any>(
      fn: 'update_poll_vote',
      params: { post_id_param: string; user_id_param: string; option_index_param: number }
    ): Promise<{ data: null; error: any }>;
    
    rpc<T = any>(
      fn: 'insert_poll_vote',
      params: { post_id_param: string; user_id_param: string; option_index_param: number }
    ): Promise<{ data: null; error: any }>;
    
    rpc<T = any>(
      fn: 'is_username_available',
      params: { check_username: string; current_user_id?: string | null }
    ): Promise<{ data: boolean; error: any }>;
    
    rpc<T = any>(
      fn: 'respond_to_business_review',
      params: { p_business_id: number; p_review_id: string; p_response: string }
    ): Promise<{ data: null; error: any }>;
    
    rpc<T = any>(
      fn: 'delete_business_rating',
      params: { p_business_id: number; p_user_id: string }
    ): Promise<{ data: null; error: any }>;
  }
}
