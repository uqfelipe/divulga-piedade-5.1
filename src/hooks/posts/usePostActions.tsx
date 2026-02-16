import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export const usePostActions = (
  postId: string, 
  onDeletePost?: (postId: string, authorId: string | null) => Promise<boolean>,
  onHidePost?: (postId: string, hide: boolean) => Promise<boolean>
) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isHiding, setIsHiding] = useState(false);
  const navigate = useNavigate();

  const handleDelete = async (authorId: string | null) => {
    if (!onDeletePost) return;
    
    setIsDeleting(true);
    try {
      await onDeletePost(postId, authorId);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleHide = async (hide: boolean) => {
    if (!onHidePost) return;
    
    setIsHiding(true);
    try {
      await onHidePost(postId, hide);
    } finally {
      setIsHiding(false);
    }
  };

  const handleEdit = () => {
    navigate(`/posts/${postId}/edit`);
  };

  return {
    isDeleting,
    isHiding,
    handleDelete,
    handleHide,
    handleEdit
  };
};
