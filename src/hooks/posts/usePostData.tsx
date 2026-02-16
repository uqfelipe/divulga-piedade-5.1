import { useAuth } from '@/contexts/AuthContext';
import { Post } from '@/types/post';

export const usePostData = (post: Post) => {
  const { user } = useAuth();

  const isAnonymous = post.is_anonymous || post.author_name.toLowerCase() === 'anônimo';
  
  const hasValidImage = post.image && 
                      post.image.trim() !== '' && 
                      !post.image.includes('source.unsplash.com');
  
  const isCurrentUserAuthor = user && post.author === user.id;

  const authorAvatar = post.author_avatar || 
    (isCurrentUserAuthor && user?.user_metadata?.avatar_url ? user.user_metadata.avatar_url : null);

  const formattedDate = new Date(post.date).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return {
    isAnonymous,
    hasValidImage,
    isCurrentUserAuthor,
    authorAvatar,
    formattedDate
  };
};
