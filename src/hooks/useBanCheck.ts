import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

export const useBanCheck = () => {
  const { user } = useAuth();
  const [isBanned, setIsBanned] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) { setIsBanned(false); return; }
    
    const checkBan = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('is_banned')
        .eq('id', user.id)
        .maybeSingle();
      setIsBanned(data?.is_banned ?? false);
    };
    checkBan();
  }, [user]);

  return isBanned;
};
