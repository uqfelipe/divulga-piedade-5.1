
import React from 'react';
import UserCard from '../UserCard';
import { Card } from "@/components/ui/card";
import { Profile } from '@/hooks/profile/useProfileData';

interface UsersGridProps {
  profiles: Profile[];
}

const UsersGrid: React.FC<UsersGridProps> = ({ profiles }) => {
  return (
    <div className="grid grid-cols-3 gap-3 mt-4 w-full">
      {profiles.map((profile, index) => (
        <Card key={profile.id} className="p-3 flex flex-col items-center min-w-0">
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
        </Card>
      ))}
    </div>
  );
};

export default UsersGrid;
