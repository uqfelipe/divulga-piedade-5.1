import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useFetchReports = (postId: string) => {
  const [reportCount, setReportCount] = useState<number>(0);
  
  useEffect(() => {
    if (postId) {
      fetchReports();
      
      // Set up real-time subscription for report changes
      const channel = supabase
        .channel('public:post_reports')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'post_reports',
          filter: `post_id=eq.${postId}`
        }, () => {
          // When any change happens to reports for this post, refresh the count
          fetchReports();
        })
        .subscribe();
        
      // Clean up subscription when component unmounts
      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [postId]);
  
  const fetchReports = async () => {
    try {
      const { data, error } = await supabase
        .from('post_reports')
        .select('id', { count: 'exact' })
        .eq('post_id', postId);
      
      if (error) throw error;
      
      setReportCount(data?.length || 0);
    } catch (error) {
      console.error('Error fetching reports:', error);
      setReportCount(0);
    }
  };
  
  return {
    reportCount,
    fetchReports
  };
};
