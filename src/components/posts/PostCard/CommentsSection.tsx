import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Trash2, MessageCircle } from 'lucide-react';
import { usePostComments } from '@/hooks/usePostComments';
import { Skeleton } from '@/components/ui/skeleton';
import { VerifiedBadge } from '@/components/common/VerifiedBadge';
import { RoleBadge } from '@/components/common/RoleBadge';
import { useRealtimeComments } from '@/hooks/realtime';
import { useUserRoleById } from '@/hooks/useUserRoleById';
import { useToast } from '@/hooks/use-toast';
import ElegantAlert from '@/components/common/ElegantAlert';

interface CommentsSectionProps {
  postId: string;
}

export const CommentsSection: React.FC<CommentsSectionProps> = ({ postId }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { comments, loading, addComment, deleteComment, commentsCount } = usePostComments(postId);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentToDelete, setCommentToDelete] = useState<string | null>(null);
  const [isDeletingComment, setIsDeletingComment] = useState(false);
  
  // Adicionar realtime para comentários
  useRealtimeComments(postId);

  const MAX_COMMENT_LENGTH = 100;

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: 'Login necessário',
        description: 'Você precisa estar logado para comentar.',
        variant: 'destructive',
      });
      return;
    }

    if (!newComment.trim()) return;

    if (newComment.trim().length > MAX_COMMENT_LENGTH) {
      toast({
        title: 'Comentário muito longo',
        description: `O comentário deve ter no máximo ${MAX_COMMENT_LENGTH} caracteres.`,
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    const success = await addComment(newComment.trim(), user.id);
    
    if (success) {
      setNewComment('');
    }
    
    setIsSubmitting(false);
  };

  const confirmDeleteComment = async () => {
    if (!user || !commentToDelete) return;
    setIsDeletingComment(true);
    await deleteComment(commentToDelete, user.id);
    setCommentToDelete(null);
    setIsDeletingComment(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return 'agora';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d`;
    
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  };

  const handleNavigateToProfile = (userId: string | null, username?: string | null) => {
    if (!userId) return;
    
    if (username) {
      navigate(`/u/${username}`);
    } else {
      navigate(`/user/${userId}`);
    }
  };

  return (
    <div className="border-t pt-2">
      {/* Comments toggle button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => setShowComments(!showComments)}
        className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{commentsCount} {commentsCount === 1 ? 'comentário' : 'comentários'}</span>
      </Button>

      {/* Comments section */}
      {showComments && (
        <div className="mt-2 space-y-3">
          {/* Comment input */}
          {user && (
            <form onSubmit={handleSubmitComment} className="flex gap-2">
              <Avatar className="h-8 w-8 flex-shrink-0">
                <AvatarImage src={user.user_metadata?.avatar_url} />
                <AvatarFallback>
                  {user.user_metadata?.name?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <Textarea
                  value={newComment}
                  onChange={(e) => {
                    if (e.target.value.length <= MAX_COMMENT_LENGTH) {
                      setNewComment(e.target.value);
                    }
                  }}
                  placeholder="Adicione um comentário..."
                  className="min-h-[60px] resize-none"
                  disabled={isSubmitting}
                  maxLength={MAX_COMMENT_LENGTH}
                />
                <div className="flex justify-between items-center">
                  <span className="text-xs text-muted-foreground">
                    {newComment.length}/{MAX_COMMENT_LENGTH}
                  </span>
                  <Button
                    type="submit"
                    size="sm"
                    disabled={!newComment.trim() || isSubmitting}
                  >
                    {isSubmitting ? 'Enviando...' : 'Comentar'}
                  </Button>
                </div>
              </div>
            </form>
          )}

          {/* Comments list */}
          {loading ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="flex gap-2">
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-12 w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : comments.length > 0 ? (
            <div className="max-h-[300px] overflow-y-auto pr-2 space-y-3">
              {comments.map((comment) => {
                const { isAdmin, isModerator } = useUserRoleById(comment.user_id || undefined);
                return (
                <div key={comment.id} className="flex gap-2 group">
                  <Avatar 
                    className="h-8 w-8 flex-shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                    onClick={() => handleNavigateToProfile(comment.user_id, comment.username)}
                  >
                    <AvatarImage src={comment.user_avatar || undefined} />
                    <AvatarFallback>
                      {comment.user_name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1 flex-wrap">
                          <span 
                            className="text-sm font-medium truncate cursor-pointer hover:underline"
                            onClick={() => handleNavigateToProfile(comment.user_id, comment.username)}
                          >
                            {comment.user_name}
                          </span>
                          {comment.is_verified && <VerifiedBadge size={12} />}
                          {(isAdmin || isModerator) && (
                            <RoleBadge role={isAdmin ? 'admin' : 'moderator'} size="sm" showIcon={true} />
                          )}
                        </div>
                        {comment.username && (
                          <span className="text-xs text-muted-foreground">@{comment.username}</span>
                        )}
                      </div>
                      <span className="text-xs text-muted-foreground ml-auto">
                        {formatDate(comment.created_at)}
                      </span>
                        {user && user.id === comment.user_id && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity ml-auto"
                            onClick={() => setCommentToDelete(comment.id)}
                          >
                            <Trash2 className="h-3 w-3 text-destructive" />
                          </Button>
                        )}
                    </div>
                    <p className="text-sm break-words">{comment.content}</p>
                  </div>
                </div>
              )})}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4">
              Seja o primeiro a comentar
            </p>
          )}
        </div>
      )}

      <ElegantAlert
        isOpen={!!commentToDelete}
        onClose={() => setCommentToDelete(null)}
        onConfirm={confirmDeleteComment}
        type="error"
        title="Excluir comentário"
        message="Tem certeza que deseja excluir este comentário? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        isLoading={isDeletingComment}
      />
    </div>
  );
};
