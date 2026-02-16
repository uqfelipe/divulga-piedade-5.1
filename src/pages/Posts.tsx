import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import Header from '../components/Header';
import PostSearchBar from '../components/posts/PostSearchBar';
import CreatePostCard from '../components/posts/create-post';
import PostFilterBar from '../components/posts/PostFilterBar';
import PostFeed from '../components/posts/PostFeed';
import { Toaster } from "@/components/ui/toaster";
import { usePosts, Post } from '@/hooks/usePosts';
import { Skeleton } from "@/components/ui/skeleton";
import { useSEO } from '@/hooks/useSEO';

const Posts: React.FC = () => {
  const [loaded, setLoaded] = useState(false);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const { 
    posts, 
    loading, 
    error, 
    filterPosts, 
    filterByLatest, 
    filterByOldest, 
    addPost,
    deletePost,
    hidePost
  } = usePosts();

  // SEO dinâmico
  useSEO({
    title: 'Postagens',
    description: 'Veja as postagens da comunidade de Piedade de Caratinga-MG. Compartilhe ideias, fotos e enquetes.',
    keywords: 'postagens, comunidade piedade de caratinga, caratinga, minas gerais, social, fotos, enquetes',
    url: '/posts',
  });
  const location = useLocation();

  // Set the posts once they've loaded
  useEffect(() => {
    if (!loading) {
      setFilteredPosts(posts);
      setLoaded(true);
      
      // Check if there's a specific post ID in the URL query parameters
      const queryParams = new URLSearchParams(location.search);
      const specificPostId = queryParams.get('post');
      
      if (specificPostId) {
        // Scroll to the specific post if it exists
        setTimeout(() => {
          const postElement = document.getElementById(`post-${specificPostId}`);
          if (postElement) {
            postElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Add a highlight effect
            postElement.classList.add('ring-2', 'ring-primary', 'ring-offset-2');
            setTimeout(() => {
              postElement.classList.remove('ring-2', 'ring-primary', 'ring-offset-2');
            }, 2000);
          }
        }, 500);
      }
    }
  }, [posts, loading, location.search]);

  // Search functionality
  const handleSearch = (term: string) => {
    setFilteredPosts(filterPosts(term));
  };

  // Function to handle filtering by reactions (using post ID as a proxy for popularity)
  const filterByReactions = () => {
    const sorted = [...filteredPosts].sort((a, b) => {
      return b.id.localeCompare(a.id); // Just a placeholder, as we don't track reactions in the database yet
    });
    setFilteredPosts(sorted);
  };

  // Handle new post creation
  const handlePostCreated = (newPost: Post) => {
    addPost(newPost);
  };

  // Handle post deletion
  const handleDeletePost = async (postId: string, authorId: string | null) => {
    return await deletePost(postId, authorId);
  };

  // Handle post hide/show
  const handleHidePost = async (postId: string, hide: boolean) => {
    return await hidePost(postId, hide);
  };

  return (
    <div className="min-h-screen pb-20">
      <Header title="Postagens" />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
        {/* Barra de pesquisa */}
        <PostSearchBar onSearch={handleSearch} />
        
        {/* Criar postagem */}
        <CreatePostCard onPostCreated={handlePostCreated} />

        {/* Filtros */}
        <PostFilterBar 
          onFilterLatest={filterByLatest}
          onFilterOldest={filterByOldest}
          onFilterByReactions={filterByReactions}
        />

        {/* Loading state */}
        {loading && (
          <div className="space-y-4 mt-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-lg border p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
                <div className="mt-3">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-full mt-2" />
                  <Skeleton className="h-40 w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && !loading && (
          <div className="text-center py-8 text-red-500">
            <p>{error}</p>
          </div>
        )}

        {/* Feed de postagens */}
        {!loading && !error && (
          <PostFeed posts={filteredPosts} onDeletePost={handleDeletePost} onHidePost={handleHidePost} />
        )}
      </div>

      <ScrollToTop />
      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default Posts;
