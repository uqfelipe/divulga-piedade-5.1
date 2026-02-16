
import React from 'react';
import Header from '../../components/Header';
import BottomNavigation from '../../components/BottomNavigation';
import SearchBar from '@/components/SearchBar';

interface UsersEmptyStateProps {
  title: string;
  message: string;
  searchTerm?: string;
  handleSearch?: (term: string) => void;
  showSearch?: boolean;
}

const UsersEmptyState: React.FC<UsersEmptyStateProps> = ({
  title,
  message,
  searchTerm,
  handleSearch,
  showSearch = false,
}) => {
  return (
    <div className="min-h-screen pb-20">
      <Header title="Usuários" centerTitle showBackButton />
      <div className="max-w-lg mx-auto px-4 pt-6">
        {showSearch && handleSearch && (
          <SearchBar 
            placeholder="Buscar usuários..." 
            onSearch={handleSearch} 
          />
        )}
        <div className="p-4 text-center text-muted-foreground">
          {message}
        </div>
      </div>
      <BottomNavigation />
    </div>
  );
};

export default UsersEmptyState;
