
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import CreatePostHeader from './CreatePostHeader';
import CreatePostActions from './CreatePostActions';
import { useAuth } from '@/contexts/AuthContext';
import useProfileData from '@/hooks/profile/useProfileData';

interface CreatePostCardProps {
  onPostCreated?: (newPost: any) => void;
}

const CreatePostCard: React.FC<CreatePostCardProps> = ({ onPostCreated }) => {
  const { user } = useAuth();
  const { profile, displayProfile } = useProfileData();

  return (
    <Card className="mb-6 mt-4">
      <CardContent className="p-4">
        <CreatePostHeader 
          isAnonymous={false}
          userName={displayProfile.name}
          userUsername={profile?.username}
          isVerified={profile?.is_verified}
          avatarUrl={profile?.avatar_url || displayProfile.avatarUrl}
          userId={user?.id}
        />
        <CreatePostActions onPostCreated={onPostCreated} />
      </CardContent>
    </Card>
  );
};

export default CreatePostCard;
