import React, { useState, useMemo } from 'react';
import RatingStars from './RatingStars';
import BusinessResponseForm from './BusinessResponseForm';
import { ReviewLikeButton } from './ReviewLikeButton';
import { RatingsSortDropdown, SortOption } from './RatingsSortDropdown';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow 
} from '@/components/ui/table';
import ElegantAlert from '@/components/common/ElegantAlert';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { format } from 'date-fns';
import { ChevronDown, Store, CheckCircle, Clock, Pencil, Trash2 } from 'lucide-react';
import { submitBusinessResponse, checkUserCanRespond } from '@/utils/businessResponseActions';
import { deleteRating } from '@/utils/ratingActions';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/utils/logger';

interface RatingsSectionProps {
  businessId: number;
  ratings?: {
    average: number;
    count: number;
    reviews: RatingItem[];
  };
  onResponseAdded?: () => void;
  onEditReview?: () => void;
  onDeleteReview?: () => void;
}

interface RatingItem {
  id: string;
  rating: number;
  comment: string | null;
  created_at: string;
  user_id?: string;
  user_name?: string;
  response?: string;
  response_date?: string;
}

const RatingsSection: React.FC<RatingsSectionProps> = ({ 
  businessId, 
  ratings, 
  onResponseAdded,
  onEditReview,
  onDeleteReview 
}) => {
  const reviews = ratings?.reviews || [];
  const { toast } = useToast();
  const { user } = useAuth();
  const [respondingToReviewId, setRespondingToReviewId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [canRespond, setCanRespond] = useState(false);
  const [expandedResponses, setExpandedResponses] = useState<Set<string>>(new Set());
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'responded'>('all');
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Contadores para os filtros
  const pendingCount = useMemo(() => 
    reviews.filter(r => !r.response).length, 
    [reviews]
  );
  const respondedCount = useMemo(() => 
    reviews.filter(r => r.response).length, 
    [reviews]
  );

  // Filter then sort reviews
  const sortedReviews = useMemo(() => {
    // Apply filter first
    let filtered = reviews;
    switch (filterStatus) {
      case 'pending':
        filtered = reviews.filter(r => !r.response);
        break;
      case 'responded':
        filtered = reviews.filter(r => r.response);
        break;
      default:
        filtered = reviews;
    }
    
    // Then sort
    const sorted = [...filtered];
    
    switch (sortBy) {
      case 'recent':
        return sorted.sort((a, b) => 
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
      case 'useful':
        // This will be populated by the hook in real-time
        return sorted;
      case 'highest':
        return sorted.sort((a, b) => b.rating - a.rating);
      case 'lowest':
        return sorted.sort((a, b) => a.rating - b.rating);
      default:
        return sorted;
    }
  }, [reviews, sortBy, filterStatus]);

  React.useEffect(() => {
    if (user) {
      checkUserCanRespond(businessId).then(setCanRespond);
    }
  }, [user, businessId]);

  const handleSubmitResponse = async (reviewId: string, response: string) => {
    setIsSubmitting(true);
    try {
      await submitBusinessResponse({
        businessId,
        reviewId,
        response
      });
      
      toast({
        title: 'Resposta enviada!',
        description: 'Sua resposta foi publicada com sucesso.',
      });
      
      setRespondingToReviewId(null);
      onResponseAdded?.();
    } catch (error: any) {
      logger.error('Error submitting response:', error);
      toast({
        title: 'Erro ao enviar resposta',
        description: error.message || 'Não foi possível enviar a resposta. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const toggleResponseExpanded = (reviewId: string) => {
    setExpandedResponses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(reviewId)) {
        newSet.delete(reviewId);
      } else {
        newSet.add(reviewId);
      }
      return newSet;
    });
  };

  const handleDeleteRating = async () => {
    if (!deletingReviewId || !user) return;
    
    setIsDeleting(true);
    try {
      await deleteRating(businessId, user.id);
      
      toast({
        title: 'Avaliação excluída!',
        description: 'Sua avaliação foi removida com sucesso.',
      });
      
      setDeletingReviewId(null);
      onDeleteReview?.();
    } catch (error: any) {
      logger.error('Error deleting rating:', error);
      toast({
        title: 'Erro ao excluir avaliação',
        description: error.message || 'Não foi possível excluir a avaliação. Tente novamente.',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Componente de card para mobile
  const ReviewCard = ({ rating }: { rating: RatingItem }) => {
    const isOwnReview = user && rating.user_id === user.id;
    
    return (
      <div className="bg-card rounded-lg border p-4 space-y-3">
        {/* Header com nome e status */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="font-medium text-sm truncate flex-1">{rating.user_name}</span>
            {isOwnReview && (
              <Badge variant="outline" className="text-xs shrink-0">Você</Badge>
            )}
          </div>
        {rating.response ? (
          <Badge className="bg-green-500/10 text-green-600 border-green-500/30 text-xs shrink-0 rounded-full">
            <CheckCircle className="w-3 h-3" />
            <span className="ml-1 hidden xs:inline">Respondida</span>
          </Badge>
        ) : canRespond && (
          <Badge className="bg-orange-500/10 text-orange-600 border-orange-500/30 text-xs shrink-0 rounded-full">
            <Clock className="w-3 h-3" />
            <span className="ml-1 hidden xs:inline">Pendente</span>
          </Badge>
        )}
      </div>
      
      {/* Rating e Data */}
      <div className="flex items-center justify-between text-sm">
        <div className="flex items-center gap-2">
          <RatingStars rating={rating.rating} size={14} />
          <span className="font-medium">{rating.rating.toFixed(1)}</span>
        </div>
        <span className="text-muted-foreground text-xs">
          {format(new Date(rating.created_at), 'dd/MM/yy')}
        </span>
      </div>
      
      {/* Comentário */}
      {rating.comment && (
        <p className="text-sm text-muted-foreground italic leading-relaxed">"{rating.comment}"</p>
      )}
      
      {/* Likes e ações */}
      <div className="flex items-center justify-between">
        <ReviewLikeButton businessId={businessId} reviewId={rating.id} />
        
        {isOwnReview && (
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={onEditReview}
              className="h-7 text-xs"
            >
              <Pencil className="w-3 h-3 mr-1" />
              Editar
            </Button>
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setDeletingReviewId(rating.id)}
              className="h-7 text-xs text-destructive hover:text-destructive"
            >
              <Trash2 className="w-3 h-3 mr-1" />
              Excluir
            </Button>
          </div>
        )}
      </div>
      
      {/* Resposta existente */}
      {rating.response && (
        <Collapsible 
          open={expandedResponses.has(rating.id)}
          onOpenChange={() => toggleResponseExpanded(rating.id)}
        >
          <CollapsibleTrigger asChild>
            <Button 
              variant="ghost" 
              size="sm"
              className="h-auto py-1.5 px-2 text-xs hover:bg-muted/50 w-full justify-start"
            >
              <Store className="w-3 h-3 mr-1.5" />
              Ver resposta do estabelecimento
              <ChevronDown className={`w-3 h-3 ml-auto transition-transform ${expandedResponses.has(rating.id) ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-2">
            <div className="bg-primary/5 border border-primary/20 rounded-md p-3 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                <Store className="w-3.5 h-3.5" />
                <span>Resposta do estabelecimento</span>
              </div>
              <p className="text-sm">{rating.response}</p>
              {rating.response_date && (
                <p className="text-xs text-muted-foreground">
                  Respondido em {format(new Date(rating.response_date), 'dd/MM/yyyy')}
                </p>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>
      )}
      
      {/* Botão para responder */}
      {canRespond && !rating.response && respondingToReviewId !== rating.id && (
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setRespondingToReviewId(rating.id)}
          className="w-full"
        >
          Responder
        </Button>
      )}
      
      {/* Formulário de resposta */}
      {respondingToReviewId === rating.id && (
        <div className="mt-2">
          <BusinessResponseForm
            reviewId={rating.id}
            onSubmit={(response) => handleSubmitResponse(rating.id, response)}
            onCancel={() => setRespondingToReviewId(null)}
            isSubmitting={isSubmitting}
          />
        </div>
      )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho responsivo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
        <h2 className="text-lg font-bold">
          ⭐ Avaliações ({ratings?.count || 0})
        </h2>
        {reviews.length > 0 && (
          <RatingsSortDropdown value={sortBy} onChange={setSortBy} />
        )}
      </div>
      
      {reviews.length > 0 ? (
        <div className="space-y-4">
          {/* Filtros rápidos com scroll horizontal */}
          <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 scrollbar-thin scrollbar-thumb-muted scrollbar-track-transparent">
            <Button
              variant={filterStatus === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('all')}
              className="shrink-0 rounded-full"
            >
              <span className="hidden xs:inline">Todas</span>
              <span className="xs:hidden">Todas</span>
              <span className="ml-1">({reviews.length})</span>
            </Button>
            <Button
              variant={filterStatus === 'pending' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('pending')}
              className={`shrink-0 rounded-full ${filterStatus === 'pending' ? '' : 'border-orange-500/30 text-orange-600 hover:bg-orange-500/10'}`}
            >
              <Clock className="w-3.5 h-3.5 mr-1" />
              <span className="hidden xs:inline">Pendentes</span>
              <span className="xs:hidden">Pend.</span>
              <span className="ml-1">({pendingCount})</span>
            </Button>
            <Button
              variant={filterStatus === 'responded' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterStatus('responded')}
              className={`shrink-0 rounded-full ${filterStatus === 'responded' ? '' : 'border-green-500/30 text-green-600 hover:bg-green-500/10'}`}
            >
              <CheckCircle className="w-3.5 h-3.5 mr-1" />
              <span className="hidden xs:inline">Respondidas</span>
              <span className="xs:hidden">Resp.</span>
              <span className="ml-1">({respondedCount})</span>
            </Button>
          </div>

          {/* Layout de cards para mobile */}
          <div className="block md:hidden space-y-3">
            {sortedReviews.map((rating) => (
              <ReviewCard key={rating.id} rating={rating} />
            ))}
          </div>

          {/* Layout de tabela para desktop */}
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuário</TableHead>
                  <TableHead>Avaliação</TableHead>
                  <TableHead>Data</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                 {sortedReviews.map((rating) => {
                   const isOwnReview = user && rating.user_id === user.id;
                   
                   return (
                     <React.Fragment key={rating.id}>
                      <TableRow>
                        <TableCell>
                          <div className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <span>{rating.user_name}</span>
                              {isOwnReview && (
                                <Badge variant="outline" className="text-xs">Você</Badge>
                              )}
                            </div>
                          {rating.response ? (
                            <div>
                              <Badge 
                                variant="outline" 
                                className="bg-green-500/10 text-green-600 border-green-500/30 text-xs rounded-full"
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Respondida
                              </Badge>
                            </div>
                          ) : canRespond && (
                            <div>
                              <Badge 
                                variant="outline" 
                                className="bg-orange-500/10 text-orange-600 border-orange-500/30 text-xs rounded-full"
                              >
                                <Clock className="w-3 h-3 mr-1" />
                                Pendente
                              </Badge>
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-2">
                          <div className="flex items-center">
                            <RatingStars rating={rating.rating} size={16} />
                            <span className="ml-2 font-medium">{rating.rating.toFixed(1)}</span>
                          </div>
                          {rating.comment && (
                            <div className="text-sm text-muted-foreground">
                              "{rating.comment}"
                            </div>
                          )}
                          
                          {/* Botão de like e ações */}
                          <div className="flex items-center justify-between gap-2 mt-2">
                            <ReviewLikeButton businessId={businessId} reviewId={rating.id} />
                            
                            {isOwnReview && (
                              <div className="flex gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={onEditReview}
                                  className="h-7 text-xs"
                                >
                                  <Pencil className="w-3 h-3 mr-1" />
                                  Editar
                                </Button>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => setDeletingReviewId(rating.id)}
                                  className="h-7 text-xs text-destructive hover:text-destructive"
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Excluir
                                </Button>
                              </div>
                            )}
                          </div>
                          
                          {/* Mostrar resposta existente */}
                          {rating.response && (
                            <Collapsible 
                              open={expandedResponses.has(rating.id)}
                              onOpenChange={() => toggleResponseExpanded(rating.id)}
                            >
                              <CollapsibleTrigger asChild>
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  className="h-auto py-1 px-2 text-xs hover:bg-muted/50"
                                >
                                  <Store className="w-3 h-3 mr-1" />
                                  Ver resposta do estabelecimento
                                  <ChevronDown className={`w-3 h-3 ml-1 transition-transform ${expandedResponses.has(rating.id) ? 'rotate-180' : ''}`} />
                                </Button>
                              </CollapsibleTrigger>
                              <CollapsibleContent className="mt-2">
                                <div className="bg-primary/5 border border-primary/20 rounded-md p-3 space-y-1">
                                  <div className="flex items-center gap-1.5 text-xs font-medium text-primary">
                                    <Store className="w-3.5 h-3.5" />
                                    <span>Resposta do estabelecimento</span>
                                  </div>
                                  <p className="text-sm">{rating.response}</p>
                                  {rating.response_date && (
                                    <p className="text-xs text-muted-foreground">
                                      Respondido em {format(new Date(rating.response_date), 'dd/MM/yyyy')}
                                    </p>
                                  )}
                                </div>
                              </CollapsibleContent>
                            </Collapsible>
                          )}
                          
                          {/* Botão para responder (só para donos) */}
                          {canRespond && !rating.response && respondingToReviewId !== rating.id && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setRespondingToReviewId(rating.id)}
                              className="h-auto py-1 px-3 text-xs"
                            >
                              Responder
                            </Button>
                          )}
                          
                          {/* Formulário de resposta */}
                          {respondingToReviewId === rating.id && (
                            <div className="mt-2">
                              <BusinessResponseForm
                                reviewId={rating.id}
                                onSubmit={(response) => handleSubmitResponse(rating.id, response)}
                                onCancel={() => setRespondingToReviewId(null)}
                                isSubmitting={isSubmitting}
                              />
                            </div>
                          )}
                        </div>
                        </TableCell>
                        <TableCell>{format(new Date(rating.created_at), 'dd/MM/yyyy')}</TableCell>
                      </TableRow>
                    </React.Fragment>
                   );
                 })}
              </TableBody>
            </Table>
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          Nenhuma avaliação disponível
        </div>
      )}
      
      {/* Dialog de confirmação de exclusão */}
      <ElegantAlert
        isOpen={!!deletingReviewId}
        onClose={() => setDeletingReviewId(null)}
        onConfirm={handleDeleteRating}
        type="error"
        title="Excluir avaliação?"
        message="Esta ação não pode ser desfeita. Sua avaliação será removida permanentemente."
        confirmText="Excluir"
        cancelText="Cancelar"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default RatingsSection;
