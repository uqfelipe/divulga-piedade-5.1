import React, { useState, memo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { PostCardHeader } from './PostCardHeader';
import { PostCardContent } from './PostCardContent';
import { ReactionDisplay } from './ReactionDisplay';
import { ReactionButtons } from './ReactionButtons';
import { usePostReactions } from '@/hooks/usePostReactions';
import { Post } from '@/types/post';
import { usePostData } from '@/hooks/posts/usePostData';
import { usePostFavorite } from '@/hooks/posts/usePostFavorite';
import { usePostActions } from '@/hooks/posts/usePostActions';
import { useUserRole } from '@/hooks/useUserRole';
import { Trash2, Edit, EyeOff, Eye } from 'lucide-react';
import ElegantAlert from '@/components/common/ElegantAlert';

interface PostCardProps {
  post: Post & {
    has_poll?: boolean;
    poll_question?: string;
    poll_options?: string[];
    authorAvatar?: string | null;
    is_hidden?: boolean;
  };
  index: number;
  onDeletePost?: (postId: string, authorId: string | null) => Promise<boolean>;
  onHidePost?: (postId: string, hide: boolean) => Promise<boolean>;
}

const PostCard: React.FC<PostCardProps> = memo(({ post, index, onDeletePost, onHidePost }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showHideAlert, setShowHideAlert] = useState(false);
  const [showDeleteAlert, setShowDeleteAlert] = useState(false);
  const postIdString = post.id.toString();
  const { isAdmin, isModerator } = useUserRole();
  const isAdminOrMod = isAdmin || isModerator;
  
  const { isAnonymous, hasValidImage, isCurrentUserAuthor, authorAvatar, formattedDate } = usePostData(post);
  const { isPostFavorite, handleFavoriteToggle } = usePostFavorite(post, authorAvatar);
  const { isDeleting, isHiding, handleDelete, handleHide, handleEdit } = usePostActions(postIdString, onDeletePost, onHidePost);
  
  // Only the author can edit their own post
  const canEdit = isCurrentUserAuthor;
  // Admin/Moderator can delete any post, users can delete their own
  const canDelete = isCurrentUserAuthor || isAdminOrMod;
  // Only admin/moderator can hide posts
  const canHide = isAdminOrMod && onHidePost;
  
  const {
    reactions,
    selectedReaction,
    reactionCounts,
    handleReaction,
    reportPost,
    getTotalReactions,
    reportCount
  } = usePostReactions(postIdString);

  const totalReactions = getTotalReactions();

  return (
    <Card 
      id={`post-${postIdString}`} 
      className={`overflow-hidden animate-fade-in transition-shadow ${post.is_hidden ? 'opacity-60 border-yellow-500/50' : ''}`}
    >
      <CardContent className="p-0">
        {post.is_hidden && isAdminOrMod && (
          <div className="bg-yellow-500/20 text-yellow-700 dark:text-yellow-400 text-xs px-4 py-1 flex items-center gap-1">
            <EyeOff className="h-3 w-3" />
            Post oculto (visível apenas para admins)
          </div>
        )}
        <PostCardHeader
          author={post.author_name}
          username={post.author_username}
          date={formattedDate}
          isFavorite={isPostFavorite}
          onFavoriteToggle={handleFavoriteToggle}
          isAnonymous={isAnonymous}
          isCurrentUserAuthor={isCurrentUserAuthor}
          authorAvatar={authorAvatar}
          isVerified={post.author_is_verified}
          authorId={post.author}
        >
          {(canEdit || canDelete || canHide) && (
            <div className="flex gap-1">
              {canEdit && (
                <button 
                  onClick={handleEdit}
                  className="p-1 rounded-full hover:bg-muted transition-colors active:scale-95"
                  title="Editar"
                >
                  <Edit className="h-4 w-4 text-blue-500" />
                </button>
              )}
              {canHide && (
                <>
                  <button 
                    className="p-1 rounded-full hover:bg-muted transition-colors active:scale-95"
                    disabled={isHiding}
                    title={post.is_hidden ? "Mostrar post" : "Ocultar post"}
                    onClick={() => setShowHideAlert(true)}
                  >
                    {post.is_hidden ? (
                      <Eye className="h-4 w-4 text-green-500" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-yellow-500" />
                    )}
                  </button>
                  <ElegantAlert
                    isOpen={showHideAlert}
                    onClose={() => setShowHideAlert(false)}
                    onConfirm={async () => {
                      await handleHide(!post.is_hidden);
                      setShowHideAlert(false);
                    }}
                    type="warning"
                    title={post.is_hidden ? "Mostrar postagem" : "Ocultar postagem"}
                    message={post.is_hidden
                      ? "Deseja tornar esta postagem visível novamente para todos os usuários?"
                      : "Deseja ocultar esta postagem? Ela ficará invisível para usuários comuns."
                    }
                    confirmText={post.is_hidden ? "Mostrar" : "Ocultar"}
                    cancelText="Cancelar"
                    isLoading={isHiding}
                  />
                </>
              )}
              {canDelete && (
                <>
                  <button 
                    className="p-1 rounded-full hover:bg-muted transition-colors active:scale-95"
                    disabled={isDeleting}
                    title="Excluir"
                    onClick={() => setShowDeleteAlert(true)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </button>
                  <ElegantAlert
                    isOpen={showDeleteAlert}
                    onClose={() => setShowDeleteAlert(false)}
                    onConfirm={async () => {
                      await handleDelete(post.author);
                      setShowDeleteAlert(false);
                    }}
                    type="error"
                    title="Excluir postagem"
                    message="Tem certeza que deseja excluir esta postagem? Esta ação não pode ser desfeita."
                    confirmText="Excluir"
                    cancelText="Cancelar"
                    isLoading={isDeleting}
                  />
                </>
              )}
            </div>
          )}
        </PostCardHeader>
        
        <PostCardContent
          title={post.title}
          content={post.content}
          image={hasValidImage ? post.image : null}
          onImageLoad={() => setImageLoaded(true)}
          imageLoaded={imageLoaded}
          hasPoll={post.has_poll}
          pollQuestion={post.poll_question}
          pollOptions={post.poll_options}
          postId={postIdString}
        />
        
        <div className="p-2 px-4">
          <ReactionDisplay
            reactions={reactions}
            reactionCounts={reactionCounts}
            totalReactions={totalReactions}
            reportCount={reportCount}
          />
          
          <ReactionButtons
            reactions={reactions}
            selectedReaction={selectedReaction}
            onReaction={handleReaction}
            onReport={reportPost}
            reactionCounts={reactionCounts}
          />
        </div>
      </CardContent>
    </Card>
  );
});

PostCard.displayName = 'PostCard';

export default PostCard;
