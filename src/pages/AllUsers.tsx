import React, { useState } from 'react';
import Header from '../components/Header';
import BottomNavigation from '../components/BottomNavigation';
import ScrollToTop from '../components/ScrollToTop';
import SearchBar from '@/components/SearchBar';
import UsersEmptyState from '@/components/users/UsersEmptyState';
import UsersInfiniteGrid from '@/components/users/UsersInfiniteGrid';
import { useUsersInfiniteScroll } from '@/hooks/useUsersInfiniteScroll';
import { useSEO } from '@/hooks/useSEO';

const AllUsers: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const { profiles, isLoading, isLoadingMore, hasMore, loadMore } = useUsersInfiniteScroll(searchTerm);

  useSEO({
    title: 'Usuários',
    description: 'Conheça os usuários da comunidade de Piedade de Caratinga, Minas Gerais. Conecte-se com moradores locais.',
    keywords: 'usuários piedade de caratinga, comunidade, moradores, caratinga, minas gerais, rede social',
    url: '/users',
  });

  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };
  
  // Render no results state
  if (!isLoading && profiles.length === 0 && searchTerm) {
    return (
      <div className="min-h-screen pb-20">
        <Header title="Usuários" centerTitle showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-6">
          <SearchBar 
            placeholder="Buscar usuários..." 
            onSearch={handleSearch} 
          />
          <UsersEmptyState 
            title="Sem resultados" 
            message={`Nenhum usuário encontrado para "${searchTerm}".`}
          />
        </div>
        <ScrollToTop />
        <BottomNavigation />
      </div>
    );
  }
  
  // Render empty state
  if (!isLoading && profiles.length === 0 && !searchTerm) {
    return (
      <div className="min-h-screen pb-20">
        <Header title="Usuários" centerTitle showBackButton />
        <div className="max-w-lg mx-auto px-4 pt-6">
          <UsersEmptyState 
            title="Sem usuários" 
            message="Nenhum usuário disponível no momento."
          />
        </div>
        <ScrollToTop />
        <BottomNavigation />
      </div>
    );
  }
  
  // Render users
  return (
    <div className="min-h-screen pb-20">
      <Header title="Usuários" centerTitle showBackButton />
      <div className="max-w-lg mx-auto px-4 pt-6">
        <SearchBar 
          placeholder="Buscar usuários..." 
          onSearch={handleSearch} 
        />
        
        <UsersInfiniteGrid
          profiles={profiles}
          isLoading={isLoading}
          isLoadingMore={isLoadingMore}
          hasMore={hasMore}
          onLoadMore={loadMore}
        />
      </div>
      <ScrollToTop />
      <BottomNavigation />
    </div>
  );
};

export default AllUsers;
