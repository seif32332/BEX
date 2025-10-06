import React, { useState, useEffect } from 'react';
import { useFollowUser, useUnfollowUser } from '../hooks/useMutations';
import { useI18n } from '../hooks/useI18n';

interface FollowButtonProps {
  userId: string;
  initialIsFollowing: boolean;
}

export const FollowButton: React.FC<FollowButtonProps> = ({ userId, initialIsFollowing }) => {
  const [isFollowing, setIsFollowing] = useState(initialIsFollowing);
  const [isHovering, setIsHovering] = useState(false);
  const { mutate: follow, isPending: isFollowingPending } = useFollowUser();
  const { mutate: unfollow, isPending: isUnfollowingPending } = useUnfollowUser();
  
  const { t, locale } = useI18n();
  const texts = {
    ar: { following: 'تتابعه', unfollow: 'إلغاء المتابعة', follow: 'متابعة' },
    en: { following: 'Following', unfollow: 'Unfollow', follow: 'Follow' }
  }[locale];
  
  const isPending = isFollowingPending || isUnfollowingPending;

  useEffect(() => {
    setIsFollowing(initialIsFollowing);
  }, [initialIsFollowing]);

  const handleFollow = () => {
    follow(userId, { onSuccess: () => setIsFollowing(true) });
  };
  
  const handleUnfollow = () => {
    unfollow(userId, { onSuccess: () => setIsFollowing(false) });
  };

  if (isFollowing) {
    return (
      <button
        onClick={handleUnfollow}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        disabled={isPending}
        className={`w-full px-4 py-2 text-sm font-semibold rounded-full transition-all duration-200 ${
          isHovering 
          ? 'bg-red-500/10 border border-red-500 text-red-500' 
          : 'border border-gray-300 dark:border-gray-700 text-gray-600 dark:text-gray-400'
        }`}
      >
        {isPending ? '...' : isHovering ? texts.unfollow : texts.following}
      </button>
    );
  }

  return (
    <button
      onClick={handleFollow}
      disabled={isPending}
      className="w-full px-4 py-2 text-sm font-bold rounded-full bg-green-400 text-gray-950 hover:bg-green-500 transition-all duration-200"
    >
      {isPending ? '...' : texts.follow}
    </button>
  );
};