import { useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/utils/logger';

interface PageViewEvent {
  business_id: number;
}

export const useBusinessAnalytics = (businessId?: number | string) => {
  const { user } = useAuth();
  const trackedPageViewId = useRef<number | null>(null);

  const trackPageView = useCallback(async (overrideBusinessId?: number) => {
    // Only track for authenticated users
    if (!user) return;
    
    const effectiveBusinessId = overrideBusinessId ?? (
      typeof businessId === 'string' ? parseInt(businessId, 10) : businessId
    );
    
    if (!effectiveBusinessId || isNaN(effectiveBusinessId)) return;
    
    // Prevent duplicate tracking for the same business
    if (trackedPageViewId.current === effectiveBusinessId) return;
    
    trackedPageViewId.current = effectiveBusinessId;

    const event: PageViewEvent = {
      business_id: effectiveBusinessId
    };

    try {
      // Get session to include auth token
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session?.access_token) {
        logger.log('No session available for analytics tracking');
        return;
      }

      await supabase.functions.invoke('track-business-analytics', {
        body: event
      });
    } catch (error) {
      logger.error('Failed to track page view:', error);
    }
  }, [businessId, user]);

  return {
    trackPageView
  };
};
