import { useState } from 'react';
import { api } from '../services/api';
import { updatePostCache, addPostToCache, addCommentToCache, getCachedPosts } from './usePosts';
import { authService } from '../services/authService';
import type { Post, Comment } from '../types';

// A generic hook to simulate useMutation from React Query
function useMutation<TData, TVariables, TContext = unknown>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  { onMutate, onSuccess, onError }: {
    onMutate?: (variables: TVariables) => TContext | void;
    onSuccess?: (data: TData, variables: TVariables, context: TContext | void) => void;
    onError?: (error: Error, variables: TVariables, context: TContext | void) => void;
  }
) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = (variables: TVariables, options?: { onSuccess?: (data: TData) => void }) => {
    setIsPending(true);
    setError(null);
    const context = onMutate?.(variables);

    mutationFn(variables)
      .then(data => {
        onSuccess?.(data, variables, context);
        options?.onSuccess?.(data as TData);
      })
      .catch(err => {
        const error = err instanceof Error ? err : new Error('An unknown error occurred');
        setError(error);
        onError?.(error, variables, context);
        console.error("Mutation failed:", error);
      })
      .finally(() => {
        setIsPending(false);
      });
  };

  return { mutate, isPending, error };
}

// Specific mutation hooks
export const useCreatePost = () => {
  return useMutation(api.createPost, {
    onSuccess: (newPost) => {
      addPostToCache(newPost);
    }
  });
};

export const useToggleLike = () => {
  return useMutation(api.toggleLike, {
    onMutate: (postId: string) => {
      const currentPosts = getCachedPosts();
      const currentUserId = authService.getCurrentUserId();
      if (!currentPosts || !currentUserId) return;

      const postToUpdate = currentPosts.find(p => p.id === postId);
      if (!postToUpdate) return;
      
      const originalPost = { ...postToUpdate, likes: [...postToUpdate.likes] };
      
      const isLiked = postToUpdate.likes.includes(currentUserId);
      const optimisticallyUpdatedPost: Post = {
        ...postToUpdate,
        likes: isLiked
          ? postToUpdate.likes.filter(id => id !== currentUserId)
          : [...postToUpdate.likes, currentUserId],
      };
      updatePostCache(optimisticallyUpdatedPost);
      
      return { originalPost };
    },
    onSuccess: (updatedPostFromServer) => {
      updatePostCache(updatedPostFromServer);
    },
    onError: (error, postId, context) => {
      // FIX: The `context` can be void. Check for its existence before accessing its properties to satisfy TypeScript's type narrowing.
      if (context) {
        updatePostCache(context.originalPost);
      }
    }
  });
};

export const useAddComment = () => {
  return useMutation(api.addComment, {
    onMutate: ({ postId, content }: { postId: string, content: string }) => {
      const currentUser = authService.getCurrentUser();
      if (!currentUser) return; // Guard clause

      const optimisticComment: Comment = {
        id: `temp-${Date.now()}`,
        author: currentUser,
        content,
        timestamp: 'الآن',
      };
      addCommentToCache(postId, optimisticComment);
    },
    onSuccess: (newComment, { postId }) => {
      addCommentToCache(postId, newComment, true);
    }
  });
};
