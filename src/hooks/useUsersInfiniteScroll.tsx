import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { logger } from '@/utils/logger';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

interface Profile {
  id: string;
  name: string | null;
  username: string | null;
  avatar_url: string | null;
  is_hidden: boolean;
  is_verified: boolean;
  bio: string | null;
  city: string | null;
  neighborhood: string | null;
}

export const useUsersInfiniteScroll = (searchTerm: string = '') => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const ITEMS_PER_PAGE = 20;
  const { userCities, userId, isAdminOrMod } = useUserCityContext();

  const fetchProfiles = async (pageNum: number, append = false) => {
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }

    const from = pageNum * ITEMS_PER_PAGE;
    const to = from + ITEMS_PER_PAGE - 1;

    let query = supabase
      .from('profiles_public')
      .select('id, name, username, avatar_url, is_hidden, is_verified, bio, city, neighborhood')
      .eq('is_hidden', false)
      .order('created_at', { ascending: false });

    if (searchTerm) {
      query = query.ilike('name', `%${searchTerm}%`);
    }

    const { data, error } = await query.range(from, to);

    if (error) {
      logger.error('Error fetching profiles:', error);
      setIsLoading(false);
      setIsLoadingMore(false);
      return;
    }

    const formatted = (data || []) as Profile[];
    const filtered = formatted.filter(p => shouldShowByCity(p.city, userCities, userId, isAdminOrMod));

    if (append) {
      setProfiles(prev => [...prev, ...filtered]);
    } else {
      setProfiles(filtered);
    }

    setHasMore(formatted.length === ITEMS_PER_PAGE);
    setIsLoading(false);
    setIsLoadingMore(false);
  };

  const loadMore = () => {
    if (!isLoadingMore && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchProfiles(nextPage, true);
    }
  };

  useEffect(() => {
    // Reset quando searchTerm muda
    setPage(0);
    setProfiles([]);
    setHasMore(true);
    fetchProfiles(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  return { profiles, isLoading, isLoadingMore, hasMore, loadMore };
};
