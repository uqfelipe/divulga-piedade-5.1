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
import { Post } from '@/hooks/usePosts';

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

  // Buscar posts e sell items do usuário
  const { data: posts = [] } = useQuery<Post[]>({
    queryKey: ['user-posts', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('author', profile.id)
        .eq('is_hidden', false)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []) as Post[];
    },
    enabled: !!profile?.id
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

  // Calcula a idade a partir da data de nascimento
  // Note: birthday is not available in public view for privacy reasons
  const calculateAge = (birthdayStr: string | null) => {
    if (!birthdayStr) return null;
    
    const parts = birthdayStr.split('/');
    if (parts.length !== 3) return null;
    
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    
    if (isNaN(day) || isNaN(month) || isNaN(year)) return null;
    
    const birthday = new Date(year, month - 1, day);
    const ageDifMs = Date.now() - birthday.getTime();
    const ageDate = new Date(ageDifMs);
    return Math.abs(ageDate.getUTCFullYear() - 1970);
  };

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

  // Age is not available in public view (birthday is private)
  const age = null;
  const displayName = profile.name || "Usuário";
  const avatarUrl = profile.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(displayName)}&background=random`;

  // Create the displayProfile object using only public fields
  // Private data (email, cpf, whatsapp, etc.) is not exposed in public profiles
  const displayProfile = {
    name: profile.name || '',
    email: '', // Not available in public view
    cpf: '', // Not available in public view
    whatsapp: '', // Not available in public view
    city: profile.city || '',
    neighborhood: profile.neighborhood || '',
    street: '', // Not available in public view
    number: '', // Not available in public view
    bio: profile.bio || '',
    instagram: '', // Not available in public view
    relationshipStatus: '', // Not available in public view
    birthday: '', // Not available in public view
    religion: '', // Not available in public view
    gender: '', // Not available in public view
  };

  // Profile completeness cannot be verified with public view data
  // So we assume it's complete for viewing purposes
  const isProfileComplete = () => {
    return true; // Cannot verify with public data
  };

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
          age={age}
        />
        
        {/* Tabs com informações do usuário, posts e itens à venda */}
        <UserProfileTabs 
          userId={profile?.id || ""}
          displayProfile={displayProfile}
          posts={posts}
          sellItems={sellItems}
          isProfileComplete={isProfileComplete()}
        />
      </main>

      <BottomNavigation />
    </div>
  );
};

export default UserProfileByUsername;
