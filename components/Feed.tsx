import React from 'react';
import { PostCard } from './PostCard';
import { CreatePost } from './CreatePost';
import type { Post } from '../types';

interface FeedProps {
  posts: Post[];
  navigateToProfile: (userId: string) => void;
}

export const Feed: React.FC<FeedProps> = ({ posts, navigateToProfile }) => {
  return (
    <div className="space-y-6">
      <CreatePost />
      {posts.map(post => (
        <PostCard 
          key={post.id} 
          post={post} 
          navigateToProfile={navigateToProfile}
        />
      ))}
    </div>
  );
};