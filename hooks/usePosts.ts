import { useState, useEffect } from 'react';
import { api } from '../services/api';
import { socketService } from '../services/socketService';
import type { Post } from '../types';

export const usePosts = () => {
  const [data, setData] = useState<Post[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    // Fetch initial data
    api.fetchPosts()
      .then(posts => {
        if (isMounted) setData(posts);
      })
      .catch(err => {
        if (isMounted) setError("Failed to fetch posts");
        console.error(err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
      
    // Subscribe to real-time updates
    const handlePostsUpdate = (updatedPosts: Post[]) => {
      if (isMounted) {
        setData(updatedPosts);
      }
    };
    socketService.on('posts-updated', handlePostsUpdate);


    return () => {
      isMounted = false;
      socketService.off('posts-updated', handlePostsUpdate);
    };
  }, []);

  return { data, isLoading, error };
};