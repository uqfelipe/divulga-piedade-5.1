
import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

interface PostSearchBarProps {
  onSearch: (term: string) => void;
}

const PostSearchBar: React.FC<PostSearchBarProps> = ({ onSearch }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const term = e.target.value;
    setSearchTerm(term);
    onSearch(term);
  };

  return (
    <div className="sticky top-12 z-10 bg-background pt-2 pb-2">
      <div className="relative">
        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Pesquisar postagens..."
          className="pl-10 bg-muted/50"
          value={searchTerm}
          onChange={handleSearch}
        />
      </div>
    </div>
  );
};

export default PostSearchBar;
