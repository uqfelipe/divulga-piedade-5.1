
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Post } from "@/hooks/usePosts";
import { SellItem } from "@/hooks/useSellItems";
import { logger } from "@/utils/logger";

// Tipo definido para usar o tipo correto de perfil do Supabase
export interface Profile {
  id: string;
  name: string | null;
  username: string | null;
  avatar_url: string | null;
  cpf: string | null;
  whatsapp: string | null;
  city: string | null;
  neighborhood: string | null;
  street: string | null;
  number: string | null;
  created_at: string | null;
  name_changed: boolean | null;
  is_hidden: boolean | null;
  is_verified: boolean | null;
  email: string | null;
  funcao_user: string | null;
  // Novos campos
  bio: string | null;
  instagram: string | null;
  relationship_status: string | null;
  birthday: string | null;
  religion: string | null;
  gender: string | null;
  chave_pix: string | null;
  cover_url: string | null;
  posts?: Post[];
  sellItems?: SellItem[];
  gameCoins?: number;
}

/**
 * Hook personalizado para gerenciar os dados do perfil do usuário.
 * Busca os dados do perfil do usuário do Supabase e fornece valores de exibição com fallbacks.
 */
export const useProfileData = () => {
  const { user } = useAuth();

  // Consulta os dados do perfil usando o React Query
  const {
    data: profile,
    isLoading,
    error,
    refetch
  } = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async () => {
      // Não busca dados se não houver usuário autenticado
      if (!user?.id) {
        logger.log("No user ID found in useProfileData");
        return null;
      }
      
      try {
        logger.log("Fetching profile for user ID:", user.id);
        
        // Consulta a tabela 'profiles' do Supabase
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();  // Changed from single() to maybeSingle() to avoid errors when no profile exists
        
        // Lança erro se a consulta falhar
        if (error) {
          logger.error("Error fetching profile:", error);
          throw error;
        }
        
        logger.log("Profile data returned:", data);
        
        // Se não encontrou um perfil, cria um objeto vazio para retornar
        if (!data) {
          logger.log("No profile found, returning empty profile");
          return null;
        }
        
        // Fetch user's posts
        const { data: postsData } = await supabase
          .from('posts')
          .select('*')
          .eq('author', user.id)
          .order('created_at', { ascending: false });
        
        // Fetch user's sell items
        const { data: sellItemsData } = await supabase
          .from('sell_items')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        
        // Fetch game score
        const { data: gameScoreData } = await supabase
          .from('game_scores')
          .select('coins')
          .eq('user_id', user.id)
          .single();
        
        return {
          ...data,
          posts: postsData || [],
          sellItems: sellItemsData || [],
          gameCoins: gameScoreData?.coins || 0,
        } as Profile;
      } catch (err) {
        logger.error("Error in profile fetch function:", err);
        throw err;
      }
    },
    enabled: !!user?.id, // Só executa a consulta se houver um ID de usuário
    retry: 1, // Try once more on failure
  });

  // Cria um objeto de perfil de exibição com valores fallback
  const displayProfile = {
    name: profile?.name || user?.user_metadata?.name || user?.email?.split('@')[0] || "Usuário",
    username: profile?.username || "",
    email: user?.email || profile?.email || "",
    // Add timestamp to prevent caching issues
    avatarUrl: profile?.avatar_url 
      ? `${profile.avatar_url}?t=${Date.now()}`
      : user?.user_metadata?.avatar_url 
        ? `${user.user_metadata.avatar_url}?t=${Date.now()}`
        : "",
    cpf: profile?.cpf || "",
    whatsapp: profile?.whatsapp || "",
    city: profile?.city || "",
    neighborhood: profile?.neighborhood || "",
    street: profile?.street || "",
    number: profile?.number || "",
    createdAt: profile?.created_at || user?.created_at || "",
    isHidden: profile?.is_hidden || false,
    isVerified: profile?.is_verified || false,
    funcaoUser: profile?.funcao_user || "",
    // Novos campos
    bio: profile?.bio || "",
    instagram: profile?.instagram || "",
    relationshipStatus: profile?.relationship_status || "",
    birthday: profile?.birthday || "",
    religion: profile?.religion || "",
    gender: profile?.gender || "",
    chavePix: profile?.chave_pix || "",
    coverUrl: profile?.cover_url || "",
  };

  return {
    profile,
    isLoading,
    error,
    refetch,
    displayProfile
  };
};

export default useProfileData;
