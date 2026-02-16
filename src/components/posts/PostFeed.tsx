
import React from 'react';
import PostCard from './PostCard';

// Define a flexible Post type that can work with both data sources
interface PostFeedProps {
  posts: Array<{
    id: string | number;
    title: string;
    content: string;
    image: string | null;
    author?: string | null;
    author_name?: string;
    author_avatar?: string | null;
    authorAvatar?: string | null;
    date: string;
    has_poll?: boolean;
    poll_question?: string;
    poll_options?: string[];
    is_hidden?: boolean;
    [key: string]: any; // Allow additional properties
  }>;
  onDeletePost?: (postId: string, authorId: string | null) => Promise<boolean>;
  onHidePost?: (postId: string, hide: boolean) => Promise<boolean>;
}

const PostFeed: React.FC<PostFeedProps> = ({ posts, onDeletePost, onHidePost }) => {
  // Convert posts to a format compatible with PostCard
  const formattedPosts = posts.map(post => ({
    id: post.id.toString(),
    title: post.title,
    content: post.content,
    // Filter out placeholder URLs
    image: post.image && post.image.includes('source.unsplash.com') ? null : post.image,
    author: post.author || null,
    author_name: post.author_name || (typeof post.author === 'string' ? post.author : 'Anônimo'),
    author_avatar: post.author_avatar || post.authorAvatar || null,
    authorAvatar: post.authorAvatar || post.author_avatar || null,
    author_username: (post as any).author_username ?? null,
    author_is_verified: Boolean((post as any).author_is_verified ?? false),
    date: post.date,
    has_poll: post.has_poll || false,
    poll_question: post.poll_question || '',
    poll_options: post.poll_options || [],
    is_hidden: post.is_hidden || false
  }));

  return (
    <div className="space-y-4">
      {formattedPosts.map((post, index) => (
        <PostCard 
          key={post.id} 
          post={post} 
          index={index} 
          onDeletePost={onDeletePost}
          onHidePost={onHidePost}
        />
      ))}
      
      {posts.length === 0 && (
        <div className="text-center py-6 text-slate-500">
          Nenhuma postagem encontrada
        </div>
      )}
    </div>
  );
};

export default PostFeed;
