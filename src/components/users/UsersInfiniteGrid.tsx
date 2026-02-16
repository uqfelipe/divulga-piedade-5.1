import React from 'react';
import { useInView } from 'react-intersection-observer';
import UserCard from '../UserCard';
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface Profile {
  id: string;
  name: string | null;
  username: string | null;
  avatar_url: string | null;
  is_hidden: boolean;
  is_verified: boolean;
  bio: string | null;
  city: string | null;
  neighborhood: string | null;
}

interface UsersInfiniteGridProps {
  profiles: Profile[];
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  onLoadMore: () => void;
}

const UsersInfiniteGrid: React.FC<UsersInfiniteGridProps> = ({
  profiles,
  isLoading,
  isLoadingMore,
  hasMore,
  onLoadMore
}) => {
  const { ref } = useInView({
    threshold: 0,
    onChange: (inView) => {
      if (inView && hasMore && !isLoadingMore) {
        onLoadMore();
      }
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-3 mt-4 w-full">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="p-3 flex flex-col items-center">
            <Skeleton className="w-12 h-12 rounded-full mb-2" />
            <Skeleton className="h-3 w-16 mb-1" />
            <Skeleton className="h-2 w-12" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-3 mt-4 w-full">
        {profiles.map((profile, index) => (
          <Card key={profile.id} className="p-2 flex flex-col items-center min-w-0">
            <UserCard 
              user={{
                id: profile.id,
                name: profile.name || profile.username || `Usuário ${profile.id.slice(0, 8)}`,
                username: profile.username || undefined,
                avatar: profile.avatar_url || '/placeholder.svg',
                is_hidden: profile.is_hidden || false,
                is_verified: profile.is_verified || false,
                bio: profile.bio || undefined,
                city: profile.city || undefined,
                neighborhood: profile.neighborhood || undefined
              }} 
              index={index} 
            />
          </Card>
        ))}
      </div>

      {/* Trigger invisível para carregar mais */}
      {hasMore && (
        <div ref={ref} className="py-8">
          {isLoadingMore && (
            <div className="grid grid-cols-3 gap-3 w-full">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-3 flex flex-col items-center">
                  <Skeleton className="w-12 h-12 rounded-full mb-2" />
                  <Skeleton className="h-3 w-16 mb-1" />
                  <Skeleton className="h-2 w-12" />
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mensagem de fim da lista */}
      {!hasMore && profiles.length > 0 && (
        <div className="text-center py-8 text-muted-foreground text-sm">
          Fim da lista de usuários
        </div>
      )}
    </>
  );
};

export default UsersInfiniteGrid;
