import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Post, Comment } from '../types';

// Simple global cache
let cachedPosts: Post[] | null = null;
let postPromise: Promise<Post[]> | null = null;

export const getCachedPosts = () => cachedPosts;

// Emitter for broadcasting updates
const listeners = new Set<(posts: Post[]) => void>();

const broadcastUpdate = (newData: Post[]) => {
  cachedPosts = newData;
  listeners.forEach(listener => listener(newData));
};

export const updatePostCache = (updatedPost: Post) => {
    if (cachedPosts) {
        const newCache = cachedPosts.map(p => p.id === updatedPost.id ? updatedPost : p);
        broadcastUpdate(newCache);
    }
}

export const addPostToCache = (newPost: Post) => {
    if (cachedPosts) {
        broadcastUpdate([newPost, ...cachedPosts]);
    }
}

export const addCommentToCache = (postId: string, commentToAdd: Comment, isSuccessUpdate: boolean = false) => {
    if (!cachedPosts) return;

    const newCache = cachedPosts.map(post => {
        if (post.id === postId) {
            let updatedComments = [...post.comments];
            if (isSuccessUpdate) {
                // Replace the optimistic comment with the real one from the server
                const tempIndex = updatedComments.findIndex(c => c.id.startsWith('temp-'));
                if (tempIndex !== -1) {
                    updatedComments[tempIndex] = commentToAdd;
                } else {
                    // This case shouldn't happen in normal flow, but as a fallback, just add it.
                    updatedComments.push(commentToAdd);
                }
            } else {
                // This is the optimistic update, just add the temporary comment
                updatedComments.push(commentToAdd);
            }
            return { ...post, comments: updatedComments };
        }
        return post;
    });
    broadcastUpdate(newCache);
};


export const usePosts = () => {
  const [data, setData] = useState<Post[] | null>(cachedPosts);
  const [isLoading, setIsLoading] = useState(!cachedPosts);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onUpdate = (newData: Post[]) => {
      setData(newData);
    };
    listeners.add(onUpdate);
    return () => {
      listeners.delete(onUpdate);
    };
  }, []);

  useEffect(() => {
    if (!cachedPosts && !postPromise) {
      setIsLoading(true);
      postPromise = api.fetchPosts()
        .then(posts => {
          broadcastUpdate(posts);
          setData(posts);
          return posts;
        })
        .catch(err => {
          setError("Failed to fetch posts");
          console.error(err);
          throw err;
        })
        .finally(() => {
          setIsLoading(false);
          postPromise = null;
        });
    }
  }, []);

  return { data, isLoading, error };
};
