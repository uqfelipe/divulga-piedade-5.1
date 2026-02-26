import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const usePendingPaymentsCount = () => {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  const SERVICE_TYPES = ['verified_badge', 'promotion_ad', 'business_renewal'];

  useEffect(() => {
    if (!user) { setCount(0); return; }

    const fetchCount = async () => {
      const { data, error } = await supabase
        .from('sell_item_payments')
        .select('id, sell_item_data')
        .eq('user_id', user.id)
        .eq('status', 'pending');

      if (error) { setCount(0); return; }

      const filtered = (data || []).filter(
        (p: any) => !SERVICE_TYPES.includes((p.sell_item_data as any)?.type)
      );
      setCount(filtered.length);
    };

    fetchCount();
  }, [user]);

  return count;
};
