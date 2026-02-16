
import React from 'react';
import { Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';

interface CreatePostActionsProps {
  onPostCreated?: (newPost: any) => void;
}

const CreatePostActions: React.FC<CreatePostActionsProps> = () => {
  const navigate = useNavigate();

  return (
    <div className="flex border-t pt-3 gap-2">
      <Button 
        variant="ghost" 
        className="flex-1 rounded-full"
        onClick={() => navigate('/create-post')}
      >
        <Image className="h-5 w-5 mr-2" />
        Nova Publicação
      </Button>
      
      <Button 
        variant="ghost" 
        className="flex-1 rounded-full"
        onClick={() => navigate('/my-posts')}
      >
        Meus Posts
      </Button>
    </div>
  );
};

export default CreatePostActions;
