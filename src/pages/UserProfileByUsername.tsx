import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import BottomNavigation from '@/components/BottomNavigation';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import UserProfileHeader from '@/components/profile/UserProfileHeader';
import UserProfileTabs from '@/components/profile/UserProfileTabs';
import UserProfileSkeleton from '@/components/profile/UserProfileSkeleton';
import UserProfileError from '@/components/profile/UserProfileError';
import { SellItem } from '@/hooks/useSellItems';

const UserProfileByUsername = () => {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();
  
  // Buscar perfil pelo username
  const { data: profile, isLoading, error } = useQuery({
    queryKey: ['profile-by-username', username],
    queryFn: async () => {
      if (!username) throw new Error('Username não fornecido');
      
      // Use public view to avoid exposing sensitive data (email, cpf, etc.)
      const { data, error } = await supabase
        .from('profiles_public')
        .select('*')
        .eq('username', username.toLowerCase())
        .eq('is_hidden', false) // Não mostrar perfis ocultos
        .maybeSingle();
      
      if (error) throw error;
      if (!data) throw new Error('Perfil não encontrado');
      
      return data;
    },
    enabled: !!username
  });

  const { data: sellItems = [] } = useQuery<SellItem[]>({
    queryKey: ['user-sell-items', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      
      const { data, error } = await supabase
        .from('sell_items')
        .select('*')
        .eq('user_id', profile.id)
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []) as SellItem[];
    },
    enabled: !!profile?.id
  });

  const handleBackClick = () => navigate(-1);

  if (isLoading) {
    return (
      <div className="flex flex-col min-h-screen bg-gradient-to-b from-background via-background to-secondary/5">
        <Header />
        <main className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6 animate-fade-in">
          <UserProfileSkeleton onBackClick={handleBackClick} />
        </main>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col min-h-screen bg-gradient-to-b from-background via-background to-secondary/5">
        <Header />
        <main className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6 animate-fade-in">
          <UserProfileError onBackClick={handleBackClick} />
        </main>
      </div>
    );
  }

  const displayName = profile.name || "Usuário";
  const avatarUrl = profile.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`;

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-background via-background to-secondary/5">
      <Header />
      
      <main className="flex-1 container max-w-4xl mx-auto px-4 pb-12 pt-6 animate-fade-in">
        {/* Cabeçalho do perfil */}
        <UserProfileHeader 
          profile={{
            ...profile,
            // Add required fields that may not exist in public view
            cpf: null,
            whatsapp: null,
            street: null,
            number: null,
            birthday: null,
            gender: null,
            religion: null,
            relationship_status: null,
            instagram: null,
            chave_pix: null,
            email: null,
            ip_rede: null,
            ban_reason: null,
            is_banned: false,
            theme_preference: 'system',
            updated_at: profile.created_at,
            name_changed: false
          } as any}
          displayName={displayName}
          avatarUrl={avatarUrl}
          age={null}
        />
        
        {/* Tabs com informações do usuário e itens à venda */}
        <UserProfileTabs 
          sellItems={sellItems}
        />
      </main>

      <BottomNavigation />
    </div>
  );
};

export default UserProfileByUsername;
