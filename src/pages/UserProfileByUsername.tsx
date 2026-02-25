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
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={handleBackClick}
        className="fixed top-20 left-4 z-50 bg-background/95 backdrop-blur-md shadow-xl border border-border/50 hover:bg-background/90 transition-all duration-300"
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      
      <main className="flex-1">
        <div className="animate-fade-in">
          {/* Cover */}
          <div className="relative w-full h-44 md:h-52">
            {profile.cover_url ? (
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${profile.cover_url})` }}
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary/80 via-primary/60 to-primary/40" />
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background/20" />
          </div>

          {/* Avatar overlapping cover */}
          <div className="flex flex-col items-center -mt-20 relative z-10 px-4">
            <UserProfileHeader 
              profile={profile}
              displayName={displayName}
              avatarUrl={avatarUrl}
              age={null}
            />

            {/* Username */}
            {profile.username && (
              <div className="mt-2 w-full max-w-sm">
                <div className="flex items-center gap-3 bg-muted/50 rounded-xl px-4 py-3 border border-border/50">
                  <span className="text-sm text-muted-foreground shrink-0">@</span>
                  <span className="text-sm text-foreground truncate">{profile.username}</span>
                </div>
              </div>
            )}
          </div>

          {/* Content below */}
          <div className="px-4 md:px-6 mt-6 max-w-sm mx-auto pb-12">
            <UserProfileTabs 
              sellItems={sellItems}
            />
          </div>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
};

export default UserProfileByUsername;
