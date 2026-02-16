
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Header from '../components/Header';
import ScrollToTop from '../components/ScrollToTop';
import BottomNavigation from '../components/BottomNavigation';
import { Toaster } from "@/components/ui/toaster";
import PostSearchBar from '../components/posts/PostSearchBar';
import PostFilterBar from '../components/posts/PostFilterBar';
import PostFeed from '../components/posts/PostFeed';
import { Button } from "@/components/ui/button";
import { Plus, ArrowLeft } from 'lucide-react';
import { usePosts, Post } from '@/hooks/usePosts';
import { useAuth } from '@/contexts/AuthContext';
import { Skeleton } from "@/components/ui/skeleton";

const MyPosts: React.FC = () => {
  const [loaded, setLoaded] = useState(false);
  const [filteredPosts, setFilteredPosts] = useState<Post[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const { 
    posts, 
    loading, 
    error,
    filterPosts,
    filterByLatest,
    filterByOldest,
    deletePost 
  } = usePosts();
  
  useEffect(() => {
    if (!loading && user) {
      // Filter only the user's posts
      const userPosts = posts.filter(post => post.author === user.id);
      setFilteredPosts(userPosts);
      setLoaded(true);
      
      // Handle highlight parameter
      const highlightId = searchParams.get('highlight');
      if (highlightId) {
        setTimeout(() => {
          const element = document.getElementById(`post-${highlightId}`);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
            element.classList.add('ring-2', 'ring-primary', 'ring-offset-2');
            setTimeout(() => {
              element.classList.remove('ring-2', 'ring-primary', 'ring-offset-2');
            }, 3000);
          }
          // Remove highlight param from URL
          setSearchParams({});
        }, 500);
      }
    }
  }, [posts, loading, user, searchParams, setSearchParams]);

  // Search functionality
  const handleSearch = (term: string) => {
    if (!user) return;
    
    if (!term.trim()) {
      // If search is empty, show all user posts
      const userPosts = posts.filter(post => post.author === user.id);
      setFilteredPosts(userPosts);
    } else {
      // Filter user posts by search term
      const searchResults = filterPosts(term).filter(post => post.author === user.id);
      setFilteredPosts(searchResults);
    }
  };

  const goToCreatePost = () => {
    navigate('/create-post');
  };

  const goBack = () => {
    navigate('/posts');
  };

  // Handle post deletion
  const handleDeletePost = async (postId: string, authorId: string | null) => {
    return await deletePost(postId, authorId);
  };

  return (
    <div className={`min-h-screen pb-20 transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}>
      <Header title="Meus Posts" />
      
      <div className="max-w-lg mx-auto px-4 pt-2">
        <div className="flex items-center mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={goBack} 
            className="mr-2"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-bold">Meus Posts</h1>
        </div>

        {/* Search bar */}
        <PostSearchBar onSearch={handleSearch} />
        
        {/* Create new post button */}
        <div className="mt-4 mb-6">
          <Button 
            className="w-full" 
            onClick={goToCreatePost}
          >
            <Plus className="h-4 w-4 mr-2" />
            Criar Nova Publicação
          </Button>
        </div>

        {/* Filters */}
        <PostFilterBar 
          onFilterLatest={filterByLatest}
          onFilterOldest={filterByOldest}
          onFilterByReactions={() => {}}
        />

        {/* User posts feed */}
        {loading && (
          <div className="space-y-4 mt-4">
            {[1, 2].map((i) => (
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
                  <Skeleton className="h-40 w-full mt-4" />
                </div>
              </div>
            ))}
          </div>
        )}
        
        {!loading && filteredPosts.length > 0 && (
          <PostFeed posts={filteredPosts} onDeletePost={handleDeletePost} />
        )}
        
        {!loading && filteredPosts.length === 0 && (
          <div className="text-center py-12 px-4 bg-slate-50 rounded-lg border border-slate-200 mt-6">
            <div className="mb-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mx-auto h-10 w-10 text-slate-400"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-1">Você ainda não tem posts</h3>
            <p className="text-slate-500">
              Clique no botão "Criar Nova Publicação" acima para começar a compartilhar.
            </p>
          </div>
        )}
      </div>

      <ScrollToTop />
      <BottomNavigation />
      <Toaster />
    </div>
  );
};

export default MyPosts;
