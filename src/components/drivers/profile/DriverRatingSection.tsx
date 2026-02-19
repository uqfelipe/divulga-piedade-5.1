
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Star, Send, Trash2, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import RatingStars from '@/components/businesses/RatingStars';
import { formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface Review {
  id: string;
  user_id: string;
  user_name: string;
  user_avatar: string | null;
  rating: number;
  comment: string | null;
  created_at: string;
}

interface DriverRatings {
  average: number;
  count: number;
  reviews: Review[];
}

interface DriverRatingSectionProps {
  driverId: number;
  ratings: DriverRatings | null;
  onRatingSubmitted: () => void;
}

const DriverRatingSection: React.FC<DriverRatingSectionProps> = ({
  driverId,
  ratings,
  onRatingSubmitted,
}) => {
  const { user } = useAuth();
  const [selectedRating, setSelectedRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const reviews = ratings?.reviews || [];
  const userReview = user ? reviews.find(r => r.user_id === user.id) : null;

  const handleSubmit = async () => {
    if (!user) {
      toast.error('Você precisa estar logado para avaliar.');
      return;
    }
    if (selectedRating === 0) {
      toast.error('Selecione uma nota.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await (supabase.rpc as any)('add_driver_rating', {
        p_driver_id: driverId,
        p_user_id: user.id,
        p_rating: selectedRating,
        p_comment: comment.trim() || null,
      });

      if (error) throw error;

      toast.success(userReview ? 'Avaliação atualizada!' : 'Avaliação enviada!');
      setSelectedRating(0);
      setComment('');
      onRatingSubmitted();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao enviar avaliação.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!user) return;
    setIsDeleting(true);
    try {
      const { error } = await (supabase.rpc as any)('delete_driver_rating', {
        p_driver_id: driverId,
        p_user_id: user.id,
      });
      if (error) throw error;
      toast.success('Avaliação removida!');
      onRatingSubmitted();
    } catch (err: any) {
      toast.error(err.message || 'Erro ao remover avaliação.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4 mt-4">
      {/* Resumo */}
      {ratings && ratings.count > 0 && (
        <div className="flex items-center gap-3 px-1">
          <RatingStars rating={Math.round(ratings.average)} size={20} />
          <span className="text-sm text-muted-foreground">
            {ratings.average.toFixed(1)} ({ratings.count} {ratings.count === 1 ? 'avaliação' : 'avaliações'})
          </span>
        </div>
      )}

      {/* Formulário - só mostra se usuário não avaliou ainda */}
      {user && !userReview && (
        <Card className="shadow-sm border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">Avaliar motorista</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <RatingStars
              rating={selectedRating}
              onChange={setSelectedRating}
              readOnly={false}
              size={28}
            />
            <Textarea
              placeholder="Deixe um comentário (opcional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              className="resize-none"
              rows={3}
            />
            <Button
              onClick={handleSubmit}
              disabled={isSubmitting || selectedRating === 0}
              size="sm"
              className="gap-1"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Enviar
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Avaliação do usuário com opção de remover */}
      {user && userReview && (
        <div className="flex gap-3 p-3 rounded-lg border border-primary/30 bg-primary/5">
          <Avatar className="w-8 h-8">
            <AvatarImage src={userReview.user_avatar || undefined} />
            <AvatarFallback>{userReview.user_name?.[0] || '?'}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Sua avaliação</span>
              <RatingStars rating={userReview.rating} size={14} />
            </div>
            {userReview.comment && (
              <p className="text-sm text-muted-foreground mt-1">{userReview.comment}</p>
            )}
            <Button
              onClick={handleDelete}
              disabled={isDeleting}
              variant="ghost"
              size="sm"
              className="gap-1 mt-2 text-destructive hover:text-destructive h-7 px-2"
            >
              {isDeleting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
              Remover avaliação
            </Button>
          </div>
        </div>
      )}

      {/* Lista de avaliações */}
      {reviews.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-muted-foreground px-1">Avaliações</h3>
          {reviews
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
            .map((review) => (
              <div key={review.id} className="flex gap-3 p-3 rounded-lg border border-border bg-card">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={review.user_avatar || undefined} />
                  <AvatarFallback>{review.user_name?.[0] || '?'}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium">{review.user_name}</span>
                    <RatingStars rating={review.rating} size={14} />
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground mt-1">{review.comment}</p>
                  )}
                  <span className="text-xs text-muted-foreground mt-1 block">
                    {formatDistanceToNow(new Date(review.created_at), { addSuffix: true, locale: ptBR })}
                  </span>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default DriverRatingSection;
