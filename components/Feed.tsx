import React, { useEffect, useRef } from 'react';
import { PostCard } from './PostCard';
import { CreatePost } from './CreatePost';
import type { Post } from '../types';
import { usePosts } from '../hooks/usePosts';
import { PostCardSkeleton } from './PostCardSkeleton';
import { useI18n } from '../hooks/useI18n';

interface FeedProps {
  navigateToProfile: (userId: string) => void;
  highlightedPostId?: string | null;
}

export const Feed: React.FC<FeedProps> = ({ navigateToProfile, highlightedPostId }) => {
  const { data: posts, isLoading, error } = usePosts();
  const highlightedPostRef = useRef<HTMLDivElement>(null);
  const { t } = useI18n();

  useEffect(() => {
    if (highlightedPostId && highlightedPostRef.current) {
        highlightedPostRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedPostId]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* CreatePost Skeleton */}
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 animate-pulse">
            <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-full bg-gray-300 dark:bg-gray-700"></div>
                <div className="flex-1 space-y-3 mt-1">
                    <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
                    <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                </div>
            </div>
        </div>
        <PostCardSkeleton />
        <PostCardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center p-10 bg-bex-light dark:bg-bex-dark rounded-2xl border border-red-500/20">
        <h3 className="text-xl font-bold text-red-500">{t('errorSomethingWentWrong')}</h3>
        <p className="text-bex-gray-text dark:text-bex-gray mt-2">{t('errorLoadPosts')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CreatePost />
      {posts && posts.map(post => {
        const isHighlighted = post.id === highlightedPostId;
        return (
             <div key={post.id} ref={isHighlighted ? highlightedPostRef : null}>
                <PostCard 
                  post={post} 
                  navigateToProfile={navigateToProfile}
                  isHighlighted={isHighlighted}
                />
            </div>
        )
      })}
    </div>
  );
};
