import { useState, useMemo } from 'react';

interface Profile {
  id: string;
  name: string | null;
  is_hidden: boolean;
  [key: string]: any;
}

export const useUsersFilter = (profiles: Profile[], itemsPerPage: number = 12) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProfiles = useMemo(() => {
    return profiles.filter(profile => 
      profile.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [profiles, searchTerm]);

  const totalPages = Math.ceil((filteredProfiles?.length || 0) / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProfiles = filteredProfiles.slice(startIndex, endIndex);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  };

  return {
    currentPage,
    searchTerm,
    filteredProfiles,
    currentProfiles,
    totalPages,
    handlePageChange,
    handleSearch,
    setSearchTerm
  };
};
