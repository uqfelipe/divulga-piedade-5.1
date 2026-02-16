import { useFavoriteToggle } from '@/hooks/common/useFavoriteToggle';
import { Post } from '@/types/post';

export const usePostFavorite = (post: Post, authorAvatar: string | null) => {
  const { toggleFavorite, isFavorite } = useFavoriteToggle();
  const postIdString = post.id.toString();
  const isPostFavorite = isFavorite(postIdString);

  const handleFavoriteToggle = async () => {
    await toggleFavorite({
      id: postIdString,
      title: post.title,
      description: post.content,
      price: 0,
      image: post.image || '',
      seller: post.author_name,
      date: new Date(post.date).toLocaleDateString('pt-BR'),
      location: "Local não especificado",
      type: 'post',
      author: post.author_name,
      content: post.content,
      authorAvatar: authorAvatar,
      hasPoll: post.has_poll,
      pollQuestion: post.poll_question,
      pollOptions: post.poll_options
    }, postIdString);
  };

  return {
    isPostFavorite,
    handleFavoriteToggle
  };
};
