import { Post } from '@/types/post';

export const usePostsFilter = (posts: Post[], setPosts: (posts: Post[]) => void) => {
  const filterPosts = (searchTerm: string) => {
    if (!searchTerm.trim()) {
      return posts;
    }
    
    const term = searchTerm.toLowerCase().trim();
    return posts.filter(
      post => 
        post.title.toLowerCase().includes(term) || 
        post.content.toLowerCase().includes(term) ||
        post.author_name.toLowerCase().includes(term)
    );
  };

  const filterByLatest = () => {
    const sorted = [...posts].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });
    setPosts(sorted);
  };

  const filterByOldest = () => {
    const sorted = [...posts].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateA - dateB;
    });
    setPosts(sorted);
  };

  return {
    filterPosts,
    filterByLatest,
    filterByOldest
  };
};
