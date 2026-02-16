import { supabase } from '@/integrations/supabase/client';
import { ProfileEnrichmentData } from '@/types/profile';

export const useProfilesEnrichment = () => {
  const fetchProfiles = async (authorIds: string[]): Promise<Map<string, ProfileEnrichmentData>> => {
    if (authorIds.length === 0) {
      return new Map();
    }

    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('id, username, name, avatar_url, is_verified')
      .in('id', authorIds);

    if (profilesError || !profilesData) {
      return new Map();
    }

    const profilesMap = new Map<string, ProfileEnrichmentData>();
    profilesData.forEach(profile => {
      profilesMap.set(profile.id, {
        id: profile.id,
        username: profile.username || null,
        name: profile.name || null,
        avatar_url: profile.avatar_url || null,
        is_verified: Boolean(profile.is_verified)
      });
    });

    return profilesMap;
  };

  const enrichWithProfiles = <T extends { author?: string | null }>(
    items: T[],
    profilesMap: Map<string, ProfileEnrichmentData>
  ): (T & {
    author_username?: string | null;
    author_avatar?: string | null;
    author_is_verified?: boolean;
  })[] => {
    return items.map(item => {
      const profile = item.author ? profilesMap.get(item.author) : null;
      return {
        ...item,
        author_username: profile?.username ?? null,
        author_avatar: profile?.avatar_url ?? null,
        author_is_verified: Boolean(profile?.is_verified ?? false)
      };
    });
  };

  return {
    fetchProfiles,
    enrichWithProfiles
  };
};
