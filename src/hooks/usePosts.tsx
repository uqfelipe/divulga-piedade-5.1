import { usePostsData } from '@/hooks/posts/usePostsData';
import { usePostsFilter } from '@/hooks/posts/usePostsFilter';
import { usePostsMutations } from '@/hooks/posts/usePostsMutations';

export type { Post } from '@/types/post';

/**
 * Main facade hook for posts - combines data, filter, and mutation hooks
 */
export const usePosts = () => {
  const { posts, setPosts, loading, error, addPost } = usePostsData();
  const { filterPosts, filterByLatest, filterByOldest } = usePostsFilter(posts, setPosts);
  const { deletePost, updatePost, hidePost } = usePostsMutations(posts, setPosts);

  return {
    posts,
    loading,
    error,
    filterPosts,
    filterByLatest,
    filterByOldest,
    addPost,
    deletePost,
    updatePost,
    hidePost,
  };
};

export default usePosts;
