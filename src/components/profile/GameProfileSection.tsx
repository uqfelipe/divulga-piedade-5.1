import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Trophy, Calendar } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Skeleton } from '@/components/ui/skeleton';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import WhatsAppButton from '@/components/common/WhatsAppButton';
import LogoutButton from '@/components/profile/LogoutButton';

interface GameProfileSectionProps {
  userId: string;
  userName: string;
}

const GameProfileSection: React.FC<GameProfileSectionProps> = ({
  userId,
  userName
}) => {
  const navigate = useNavigate();

  // Buscar pontuação do jogador
  const { data: gameScore, isLoading } = useQuery({
    queryKey: ['game-score', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('game_scores')
        .select('coins, level, updated_at')
        .eq('user_id', userId)
        .maybeSingle();

      if (error) throw error;
      return data;
    }
  });

  // Buscar posição no ranking
  const { data: rankingPosition, isLoading: isLoadingRank } = useQuery({
    queryKey: ['game-ranking-position', userId],
    queryFn: async () => {
      const { data: allScores, error } = await supabase
        .from('game_scores')
        .select('user_id, coins')
        .order('coins', { ascending: false });

      if (error) throw error;
      
      const position = allScores?.findIndex(s => s.user_id === userId) + 1 || 0;
      return position;
    },
    enabled: !!gameScore
  });

  const formatLastPlayed = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
    } catch {
      return 'Data indisponível';
    }
  };

  const getRankSuffix = (position: number) => {
    if (position === 1) return 'º Lugar';
    if (position === 2) return 'º Lugar';
    if (position === 3) return 'º Lugar';
    return 'º Lugar';
  };

  if (isLoading || isLoadingRank) {
    return (
      <Card className="border shadow-sm">
        <CardContent className="p-4 space-y-3">
          <Skeleton className="h-24 w-full rounded-lg" />
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-16 w-full rounded-md" />
            <Skeleton className="h-16 w-full rounded-md" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-10 flex-1 rounded-md" />
            <Skeleton className="h-10 flex-1 rounded-md" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!gameScore) {
    return (
      <Card className="border shadow-sm">
        <CardContent className="p-6 text-center space-y-3">
          <div className="inline-flex p-3 rounded-full bg-secondary/50">
            <Trophy className="h-8 w-8 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-base mb-1">Ainda não jogou</h3>
            <p className="text-sm text-muted-foreground">
              {userName} ainda não jogou o PixDeta
            </p>
          </div>
          <Button 
            onClick={() => navigate('/game/stick-hero')}
            className="mt-2 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary"
          >
            <Trophy className="mr-2 h-4 w-4" />
            Jogar Agora
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border shadow-sm overflow-hidden">
      <CardContent className="p-4 space-y-3">
        {/* Pontuação */}
        <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg p-3 border border-primary/10">
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="h-4 w-4 text-primary" />
            <p className="text-xs text-muted-foreground">Pontuação PixDeta</p>
          </div>
          <div className="flex items-end justify-between">
            <p className="text-2xl font-bold">{gameScore.coins}</p>
            <Badge variant="secondary" className="text-xs px-2 py-0.5 h-5">
              {gameScore.level || 'Novato'}
            </Badge>
          </div>
        </div>

        {/* Ranking */}
        {rankingPosition && rankingPosition > 0 && (
          <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/5 rounded-lg p-3 border border-yellow-500/20">
            <div className="flex items-center gap-2 mb-1">
              <Trophy className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
              <p className="text-xs text-muted-foreground">Posição no Ranking</p>
            </div>
            <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
              {rankingPosition}{getRankSuffix(rankingPosition)}
            </p>
          </div>
        )}

        {/* Última partida */}
        <div className="flex items-center gap-2 p-3 rounded-lg bg-secondary/30">
          <Calendar className="h-4 w-4 text-muted-foreground flex-shrink-0" />
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground">Última partida</p>
            <p className="text-sm font-medium">{formatLastPlayed(gameScore.updated_at)}</p>
          </div>
        </div>

        {/* Botão de ação */}
        <div className="pt-1 space-y-0">
          <Button 
            onClick={() => navigate('/game/stick-hero')}
            className="w-full h-10 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md hover:shadow-lg transition-all"
          >
            <Trophy className="mr-1.5 h-4 w-4" />
            <span className="font-semibold">Jogar</span>
          </Button>

          {/* Botão de Suporte WhatsApp */}
          <div className="-mt-3 -mb-3">
            <WhatsAppButton />
          </div>

          {/* Botão de Logout */}
          <div className="-mt-6 -mb-3">
            <LogoutButton />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GameProfileSection;
