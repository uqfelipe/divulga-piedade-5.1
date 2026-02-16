import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Medal, Award, Play, Search } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { useGameRanking } from '@/hooks/useGameRanking';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { RoleBadge } from '@/components/common/RoleBadge';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserRoleById } from '@/hooks/useUserRoleById';
import { logger } from '@/utils/logger';

const GameRanking = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { data: ranking, isLoading } = useGameRanking();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [onlineCount, setOnlineCount] = useState(0);

  // Setup Realtime presence for online users
  useEffect(() => {
    if (!user) return;

    const channel = supabase.channel('game-ranking-presence');

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const userIds = new Set<string>();
        
        Object.values(state).forEach((presences: any) => {
          presences.forEach((presence: any) => {
            if (presence.user_id) {
              userIds.add(presence.user_id);
            }
          });
        });
        
        setOnlineUsers(userIds);
        setOnlineCount(userIds.size);
      })
      .on('presence', { event: 'join' }, ({ newPresences }) => {
        logger.log('User joined:', newPresences);
      })
      .on('presence', { event: 'leave' }, ({ leftPresences }) => {
        logger.log('User left:', leftPresences);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      channel.untrack();
      supabase.removeChannel(channel);
    };
  }, [user]);

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      toast({
        title: "Digite um nome ou username",
        description: "Por favor, insira um nome ou username para pesquisar.",
        variant: "destructive"
      });
      return;
    }

    setIsSearching(true);
    setSearchResult(null);

    try {
      // Buscar perfil pelo nome ou username
      const { data: profiles, error: profileError } = await supabase
        .from('profiles')
        .select('id, name, avatar_url, username, is_verified')
        .or(`name.ilike.%${searchQuery}%,username.ilike.%${searchQuery}%`)
        .limit(1)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profiles) {
        toast({
          title: "Usuário não encontrado",
          description: "Nenhum usuário encontrado com esse nome ou username.",
          variant: "destructive"
        });
        setIsSearching(false);
        return;
      }

      // Buscar pontuação do usuário
      const { data: score, error: scoreError } = await supabase
        .from('game_scores')
        .select('coins, level, updated_at')
        .eq('user_id', profiles.id)
        .maybeSingle();

      if (scoreError) throw scoreError;

      if (!score) {
        toast({
          title: "Sem pontuação",
          description: `${profiles.name || 'Usuário'} ainda não jogou.`,
        });
        setIsSearching(false);
        return;
      }

      // Buscar posição no ranking
      const { data: allScores, error: rankError } = await supabase
        .from('game_scores')
        .select('user_id, coins')
        .order('coins', { ascending: false });

      if (rankError) throw rankError;

      const position = allScores?.findIndex(s => s.user_id === profiles.id) + 1 || 0;

      setSearchResult({
        user_id: profiles.id,
        player_name: profiles.name || 'Jogador',
        player_avatar: profiles.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profiles.name || 'Jogador')}&background=random`,
        player_username: profiles.username,
        is_verified: Boolean(profiles.is_verified),
        coins: score.coins,
        level: score.level,
        position
      });

      toast({
        title: "Usuário encontrado!",
        description: `${profiles.name} está na posição ${position}º`,
      });

    } catch (error) {
      logger.error('Erro ao pesquisar usuário:', error);
      toast({
        title: "Erro ao pesquisar",
        description: "Ocorreu um erro ao buscar o usuário. Tente novamente.",
        variant: "destructive"
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleNavigateToProfile = (userId: string | null, username?: string | null) => {
    if (!userId) return;
    
    if (username) {
      navigate(`/u/${username}`);
    } else {
      navigate(`/user/${userId}`);
    }
  };

  const getMedalIcon = (position: number) => {
    switch (position) {
      case 1:
        return <Trophy className="text-yellow-500" size={20} />;
      case 2:
        return <Medal className="text-gray-400" size={20} />;
      case 3:
        return <Award className="text-amber-600" size={20} />;
      default:
        return <span className="text-sm font-semibold text-muted-foreground w-5 text-center">{position}</span>;
    }
  };

  const getPodiumBg = (position: number, isCurrentUser: boolean) => {
    if (isCurrentUser) {
      return 'bg-gradient-to-r from-blue-500/20 to-blue-600/10 border-blue-500/50 ring-2 ring-blue-500/30';
    }
    
    switch (position) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/10 to-yellow-600/5 border-yellow-500/30';
      case 2:
        return 'bg-gradient-to-r from-gray-400/10 to-gray-500/5 border-gray-400/30';
      case 3:
        return 'bg-gradient-to-r from-amber-600/10 to-amber-700/5 border-amber-600/30';
      default:
        return 'hover:bg-muted/30';
    }
  };

  return (
    <div 
      className="min-h-screen pb-20" 
      style={{ background: 'linear-gradient(to bottom, #f2f6e6, #ddf0c9)' }}
    >
      {/* Header */}
      <div className="sticky top-0 z-10 backdrop-blur-sm border-b" style={{ background: 'rgba(242, 246, 230, 0.95)' }}>
        <div className="container max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 hover:bg-black/5"
              onClick={() => navigate(-1)}
              aria-label="Voltar"
            >
              <ArrowLeft size={20} style={{ color: '#111' }} />
            </Button>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg" style={{ background: 'rgba(17, 17, 17, 0.1)' }}>
                  <Trophy size={18} style={{ color: '#111' }} />
                </div>
                <h1 className="text-lg font-bold" style={{ color: '#111' }}>Ranking PixDeta</h1>
              </div>
              {onlineCount > 0 && (
                <div className="flex items-center gap-1.5 mt-1 ml-[38px]">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-xs font-medium text-green-600">
                    {onlineCount} online agora
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-3xl mx-auto px-4 py-4">
        {/* Play Button */}
        <Card className="mb-4 overflow-hidden shadow-sm" style={{ borderColor: 'rgba(17, 17, 17, 0.15)', background: '#fff' }}>
          <CardContent className="p-4" style={{ background: 'linear-gradient(to right, rgba(17, 17, 17, 0.03), transparent)' }}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-base mb-0.5" style={{ color: '#111' }}>Stick Hero</h2>
                <p className="text-xs" style={{ color: '#666' }}>Entre no ranking agora!</p>
              </div>
              <Button 
                onClick={() => navigate('/game/stick-hero')}
                className="h-9 gap-1.5 hover:bg-[#333]"
                style={{ background: '#111', color: '#fff' }}
              >
                <Play size={16} />
                Jogar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Search Bar */}
        <Card className="mb-4 shadow-sm" style={{ borderColor: 'rgba(17, 17, 17, 0.15)', background: '#fff' }}>
          <CardContent className="p-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <Input
                  type="text"
                  placeholder="Buscar jogador por nome ou username..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  className="pl-10"
                  style={{ borderColor: 'rgba(17, 17, 17, 0.15)' }}
                />
              </div>
              <Button 
                onClick={handleSearch}
                disabled={isSearching}
                className="hover:bg-[#333]"
                style={{ background: '#111', color: '#fff' }}
              >
                {isSearching ? 'Buscando...' : 'Buscar'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Search Result */}
        {searchResult && (
          <Card className="mb-4 shadow-sm" style={{ borderColor: 'rgba(59, 130, 246, 0.5)', background: '#fff' }}>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold mb-3" style={{ color: '#111' }}>Resultado da Busca</h3>
              <div
                className="flex items-center gap-3 p-3 rounded-lg border bg-gradient-to-r from-blue-500/10 to-blue-600/5 cursor-pointer hover:bg-blue-500/15 transition-all"
                style={{ borderColor: 'rgba(59, 130, 246, 0.3)' }}
                onClick={() => {
                  if (searchResult.player_username) {
                    navigate(`/u/${searchResult.player_username}`);
                  } else {
                    navigate(`/user/${searchResult.user_id}`);
                  }
                }}
              >
                <div className="flex items-center justify-center w-8">
                  <span className="text-sm font-bold text-blue-600">#{searchResult.position}</span>
                </div>

                <Avatar 
                  className="w-10 h-10 border-2 cursor-pointer hover:opacity-80 transition-opacity" 
                  style={{ borderColor: 'rgba(59, 130, 246, 0.5)' }}
                  onClick={() => handleNavigateToProfile(searchResult.user_id, searchResult.player_username)}
                >
                  <AvatarImage src={searchResult.player_avatar} />
                  <AvatarFallback className="text-sm font-medium" style={{ background: '#111', color: '#fff' }}>
                    {searchResult.player_name[0]}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1 flex-wrap">
                    <p 
                      className="font-semibold text-sm truncate text-blue-600 cursor-pointer hover:underline"
                      onClick={() => handleNavigateToProfile(searchResult.user_id, searchResult.player_username)}
                    >
                      {searchResult.player_name}
                    </p>
                    {searchResult.is_verified && <VerifiedBadge size={14} />}
                    {(() => {
                      const { isAdmin, isModerator } = useUserRoleById(searchResult.user_id || undefined);
                      return (isAdmin || isModerator) && (
                        <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="sm" showIcon={true} />
                      );
                    })()}
                  </div>
                  <p className="text-xs" style={{ color: '#666' }}>
                    {searchResult.player_username ? `@${searchResult.player_username}` : 'Sem username'}
                  </p>
                </div>

                <div className="text-right">
                  <p className="font-bold text-lg text-blue-600">
                    {searchResult.coins}
                  </p>
                  <p className="text-[10px] uppercase tracking-wide" style={{ color: '#666' }}>pts</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Ranking List */}
        <Card className="shadow-sm" style={{ background: '#fff', borderColor: 'rgba(17, 17, 17, 0.1)' }}>
          <CardContent className="p-3 space-y-2">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-lg border">
                  <Skeleton className="w-5 h-5" />
                  <Skeleton className="w-9 h-9 rounded-full" />
                  <div className="flex-1 space-y-1.5">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="h-5 w-12" />
                </div>
              ))
            ) : ranking?.length === 0 ? (
              <div className="text-center py-16">
                <div className="inline-flex p-3 bg-muted rounded-full mb-3">
                  <Trophy className="text-muted-foreground" size={32} />
                </div>
                <p className="text-muted-foreground font-medium mb-1">
                  Nenhuma pontuação ainda
                </p>
                <p className="text-xs text-muted-foreground">
                  Seja o primeiro a entrar no ranking!
                </p>
              </div>
            ) : (
              ranking?.map((player, index) => {
                const isCurrentUser = user?.id === player.user_id;
                const isOnline = onlineUsers.has(player.user_id);
                return (
                  <div
                    key={player.user_id}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-all cursor-pointer hover:bg-black/5 ${getPodiumBg(index + 1, isCurrentUser)}`}
                    style={{ borderColor: isCurrentUser ? 'rgba(59, 130, 246, 0.5)' : 'rgba(17, 17, 17, 0.1)' }}
                    onClick={() => {
                      if (player.player_username) {
                        navigate(`/u/${player.player_username}`);
                      } else {
                        navigate(`/user/${player.user_id}`);
                      }
                    }}
                  >
                  <div className="flex items-center justify-center w-5">
                    {getMedalIcon(index + 1)}
                  </div>

                  <div className="relative">
                    <Avatar 
                      className="w-9 h-9 border-2 cursor-pointer hover:opacity-80 transition-opacity" 
                      style={{ borderColor: 'rgba(17, 17, 17, 0.1)' }}
                      onClick={() => handleNavigateToProfile(player.user_id, player.player_username)}
                    >
                      <AvatarImage src={player.player_avatar || undefined} />
                      <AvatarFallback className="text-sm font-medium" style={{ background: '#111', color: '#fff' }}>
                        {player.player_name[0]}
                      </AvatarFallback>
                    </Avatar>
                    {isOnline && (
                      <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 border-2 border-white rounded-full"></div>
                    )}
                  </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p 
                          className={`font-semibold text-sm truncate cursor-pointer hover:underline ${isCurrentUser ? 'text-blue-600' : ''}`} 
                          style={{ color: isCurrentUser ? undefined : '#111' }}
                          onClick={() => handleNavigateToProfile(player.user_id, player.player_username)}
                        >
                          {player.player_name}
                        </p>
                        {player.is_verified && <VerifiedBadge size={14} />}
                        {(() => {
                          const { isAdmin, isModerator } = useUserRoleById(player.user_id || undefined);
                          return (isAdmin || isModerator) && (
                            <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="sm" showIcon={true} />
                          );
                        })()}
                        {isOnline && (
                          <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-green-100 text-green-700">
                            Online
                          </span>
                        )}
                      </div>
                      <p className="text-xs" style={{ color: '#666' }}>
                        {player.player_username ? `@${player.player_username}` : 'Sem username'}
                        {isCurrentUser && ' • Você está em ' + (index + 1) + 'º'}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className={`font-bold text-lg ${isCurrentUser ? 'text-blue-600' : ''}`} style={{ color: isCurrentUser ? undefined : '#111' }}>
                        {player.coins}
                      </p>
                      <p className="text-[10px] uppercase tracking-wide" style={{ color: '#666' }}>pts</p>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default GameRanking;
