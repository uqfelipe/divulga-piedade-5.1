
import React, { useState, useMemo } from 'react';
import SectionHeader from '../SectionHeader';
import UserCard from '../UserCard';
import useProfiles from '@/hooks/useProfiles';
import { Skeleton } from "@/components/ui/skeleton";
import SearchBar from '@/components/SearchBar';
import { useUserCityContext } from '@/hooks/useUserCityContext';
import { shouldShowByCity } from '@/utils/cityFilter';

const UsersSection: React.FC = () => {
  const { profiles, loading, error } = useProfiles();
  const [searchTerm, setSearchTerm] = useState('');
  const { userCities, userId, isAdminOrMod } = useUserCityContext();

  // Filter by city first
  const cityFilteredProfiles = useMemo(() => 
    profiles.filter(profile => shouldShowByCity(profile.city, userCities, userId, isAdminOrMod)),
    [profiles, userCities, userId, isAdminOrMod]
  );
  
  const totalUsers = cityFilteredProfiles.length;

  // Filter profiles based on search term
  const filteredProfiles = cityFilteredProfiles.filter(profile => 
    profile.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle search
  const handleSearch = (term: string) => {
    setSearchTerm(term);
  };

  // Show loading skeletons while profiles are being fetched
  if (loading) {
    return (
      <section className="mb-8">
        <SectionHeader title="Usuários" delay="0.5s" viewAllUrl="/users" />
        <div className="grid grid-cols-4 gap-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center">
              <Skeleton className="w-16 h-16 rounded-full mb-2" />
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </div>
      </section>
    );
  }
  
  // Show error message if fetching fails
  if (error) {
    return (
      <section className="mb-8">
        <SectionHeader title="Usuários" delay="0.5s" viewAllUrl="/users" />
        <div className="p-4 text-center text-muted-foreground">
          Não foi possível carregar os usuários.
        </div>
      </section>
    );
  }
  
  // Show empty state if no profiles
  if (profiles.length === 0) {
    return (
      <section className="mb-8">
        <SectionHeader title="Usuários" delay="0.5s" viewAllUrl="/users" />
        <div className="p-4 text-center text-muted-foreground">
          Nenhum usuário disponível no momento.
        </div>
      </section>
    );
  }
  
  // Show no results message if no users match search
  if (filteredProfiles.length === 0 && searchTerm) {
    return (
      <section className="mb-8">
        <SectionHeader title="Usuários" delay="0.5s" viewAllUrl="/users" />
        <SearchBar 
          placeholder="Buscar usuários..." 
          onSearch={handleSearch}
          className="mb-4" 
        />
        <div className="p-4 text-center text-muted-foreground">
          Nenhum usuário encontrado para "{searchTerm}".
        </div>
      </section>
    );
  }
  
  // Limit to 9 profiles for the home page (3x3 grid)
  const displayProfiles = filteredProfiles.slice(0, 9);
  
  return (
    <section className="mb-8">
      <SectionHeader 
        title="Usuários" 
        delay="0.5s" 
        showViewAll={true}
        viewAllText={`Ver todos (${totalUsers})`}
        viewAllUrl="/users" 
      />
      <SearchBar 
        placeholder="Buscar usuários..." 
        onSearch={handleSearch}
        className="mb-4" 
      />
      <div className="grid grid-cols-3 gap-3 w-full">
        {displayProfiles.map((profile, index) => (
          <div key={profile.id} className="flex justify-center min-w-0">
            <UserCard 
              user={{
                id: profile.id,
                name: profile.name || profile.username || `Usuário ${profile.id.slice(0, 8)}`,
                username: profile.username,
                avatar: profile.avatar_url || '/placeholder.svg',
                is_hidden: profile.is_hidden || false,
                is_verified: profile.is_verified || false
              }} 
              index={index} 
            />
          </div>
        ))}
      </div>
    </section>
  );
};

export default UsersSection;
