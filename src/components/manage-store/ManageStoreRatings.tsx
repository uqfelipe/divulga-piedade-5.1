import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MessageSquare, Pencil, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import BusinessResponseForm from '@/components/businesses/BusinessResponseForm';
import { submitBusinessResponse, updateBusinessResponse, deleteBusinessResponse } from '@/utils/businessResponseActions';
import { toast } from '@/hooks/use-toast';
import type { StoreBusiness } from '@/hooks/useManageStore';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ManageStoreRatingsProps {
  business: StoreBusiness;
  onRefresh: () => void;
}

type FilterType = 'all' | 'pending' | 'responded';

const ManageStoreRatings: React.FC<ManageStoreRatingsProps> = ({ business, onRefresh }) => {
  const [respondingTo, setRespondingTo] = useState<string | null>(null);
  const [editingTo, setEditingTo] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');

  const ratings = business.ratings || { average: 0, count: 0, reviews: [] };
  const reviews: any[] = Array.isArray(ratings.reviews) ? ratings.reviews : [];

  const filteredReviews = useMemo(() => {
    switch (filter) {
      case 'pending':
        return reviews.filter(r => !r.response);
      case 'responded':
        return reviews.filter(r => !!r.response);
      default:
        return reviews;
    }
  }, [reviews, filter]);

  const pendingCount = reviews.filter(r => !r.response).length;
  const respondedCount = reviews.filter(r => !!r.response).length;

  // Star distribution
  const starCounts = useMemo(() => {
    const counts = [0, 0, 0, 0, 0];
    reviews.forEach(r => {
      if (r.rating >= 1 && r.rating <= 5) counts[r.rating - 1]++;
    });
    return counts;
  }, [reviews]);

  const handleSubmitResponse = async (reviewId: string, response: string) => {
    setIsSubmitting(true);
    try {
      await submitBusinessResponse({
        businessId: business.business_id,
        reviewId,
        response,
      });
      toast({ title: 'Resposta enviada com sucesso!' });
      setRespondingTo(null);
      onRefresh();
    } catch (err: any) {
      toast({ title: 'Erro ao enviar resposta', description: err.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditResponse = async (reviewId: string, response: string) => {
    setIsSubmitting(true);
    try {
      await updateBusinessResponse({
        businessId: business.business_id,
        reviewId,
        response,
      });
      toast({ title: 'Resposta editada com sucesso!' });
      setEditingTo(null);
      onRefresh();
    } catch (err: any) {
      toast({ title: 'Erro ao editar resposta', description: err.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteResponse = async (reviewId: string) => {
    setIsSubmitting(true);
    try {
      await deleteBusinessResponse({
        businessId: business.business_id,
        reviewId,
      });
      toast({ title: 'Resposta excluída com sucesso!' });
      onRefresh();
    } catch (err: any) {
      toast({ title: 'Erro ao excluir resposta', description: err.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (count: number) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`w-3.5 h-3.5 ${i <= count ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground/30'}`} />
      ))}
    </div>
  );

  if (reviews.length === 0) {
    return (
      <Card className="p-6 text-center">
        <Star className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
        <h3 className="font-semibold text-foreground mb-1">Nenhuma avaliação ainda</h3>
        <p className="text-sm text-muted-foreground">As avaliações dos clientes aparecerão aqui.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-foreground">{Number(ratings.average || 0).toFixed(1)}</div>
            {renderStars(Math.round(ratings.average || 0))}
            <div className="text-xs text-muted-foreground mt-1">{ratings.count || 0} avaliações</div>
          </div>
          <div className="flex-1 space-y-1">
            {[5, 4, 3, 2, 1].map(star => {
              const count = starCounts[star - 1];
              const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-xs">
                  <span className="w-3 text-muted-foreground">{star}</span>
                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 text-right text-muted-foreground">{count}</span>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Filter Tabs */}
      <div className="flex gap-2">
        {([
          { key: 'all' as FilterType, label: 'Todas', count: reviews.length },
          { key: 'pending' as FilterType, label: 'Pendentes', count: pendingCount },
          { key: 'responded' as FilterType, label: 'Respondidas', count: respondedCount },
        ]).map(({ key, label, count }) => (
          <Button
            key={key}
            variant={filter === key ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(key)}
            className="text-xs gap-1"
          >
            {label}
            <Badge variant="secondary" className="ml-1 text-[10px] px-1.5 py-0 h-4">
              {count}
            </Badge>
          </Button>
        ))}
      </div>

      {/* Reviews List */}
      <div className="space-y-3">
        {filteredReviews.length === 0 ? (
          <Card className="p-4 text-center">
            <p className="text-sm text-muted-foreground">
              {filter === 'pending' ? 'Nenhuma avaliação pendente.' : 'Nenhuma avaliação respondida.'}
            </p>
          </Card>
        ) : (
          filteredReviews.map((review: any) => (
            <Card key={review.id} className="p-3 sm:p-4 space-y-3">
              <div className="flex items-start gap-3">
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarFallback className="text-xs bg-primary/10 text-primary">
                    {(review.user_name || 'U').charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-foreground truncate">
                      {review.user_name || 'Usuário'}
                    </span>
                    <span className="text-xs text-muted-foreground flex-shrink-0">
                      {review.created_at
                        ? format(new Date(review.created_at), "dd/MM/yyyy", { locale: ptBR })
                        : ''}
                    </span>
                  </div>
                  {renderStars(review.rating)}
                  {review.comment && (
                    <p className="text-sm text-muted-foreground mt-1.5">{review.comment}</p>
                  )}
                </div>
              </div>

              {/* Existing response */}
              {review.response && editingTo !== review.id && (
                <div className="ml-8 sm:ml-11 p-3 bg-primary/5 rounded-lg border border-primary/10">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-primary" />
                      <span className="text-xs font-medium text-primary">Resposta do estabelecimento</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6"
                        onClick={() => setEditingTo(review.id)}
                        disabled={isSubmitting}
                      >
                        <Pencil className="w-3 h-3 text-muted-foreground" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive hover:text-destructive"
                        onClick={() => handleDeleteResponse(review.id)}
                        disabled={isSubmitting}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-foreground">{review.response}</p>
                  {review.response_date && (
                    <span className="text-[10px] text-muted-foreground mt-1 block">
                      {format(new Date(review.response_date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </span>
                  )}
                </div>
              )}

              {/* Edit response form */}
              {editingTo === review.id && (
                <div className="ml-8 sm:ml-11">
                  <BusinessResponseForm
                    reviewId={review.id}
                    onSubmit={(response) => handleEditResponse(review.id, response)}
                    onCancel={() => setEditingTo(null)}
                    isSubmitting={isSubmitting}
                    initialValue={review.response || ''}
                  />
                </div>
              )}

              {/* Respond button / form */}
              {!review.response && respondingTo !== review.id && (
                <div className="ml-8 sm:ml-11">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setRespondingTo(review.id)}
                    className="text-xs gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    Responder
                  </Button>
                </div>
              )}

              {respondingTo === review.id && (
                <div className="ml-8 sm:ml-11">
                  <BusinessResponseForm
                    reviewId={review.id}
                    onSubmit={(response) => handleSubmitResponse(review.id, response)}
                    onCancel={() => setRespondingTo(null)}
                    isSubmitting={isSubmitting}
                  />
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default ManageStoreRatings;
