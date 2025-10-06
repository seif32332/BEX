import React, { useState } from 'react';
import type { Post } from '../types';
import { HeartIcon, ChatBubbleOvalLeftIcon, ShareIcon, HeartIconSolid } from './icons/Icons';
import { authService } from '../services/authService';
import { useToggleLike, useAddComment, useSharePost } from '../hooks/useMutations';
import { VerificationBadge } from './VerificationBadge';
import { ShareModal } from './ShareModal';
import { useI18n } from '../hooks/useI18n';

interface PostCardProps {
  post: Post;
  navigateToProfile: (userId: string) => void;
  isHighlighted?: boolean;
}

const PostActionButton: React.FC<{
  icon: React.ReactNode;
  count: number;
  label: string;
  onClick?: () => void;
  isActive?: boolean;
}> = ({ icon, count, label, onClick, isActive }) => (
    <button onClick={onClick} className={`flex items-center gap-2 transition-colors group ${isActive ? 'text-red-500' : 'text-bex-gray-text dark:text-bex-gray hover:text-bex-accent'}`}>
        <div className="p-2 rounded-full group-hover:bg-bex-accent/10 transition-transform duration-200 group-hover:scale-110">
            {icon}
        </div>
        <span className="text-sm">{count}</span>
    </button>
);

export const PostCard: React.FC<PostCardProps> = ({ post, navigateToProfile, isHighlighted }) => {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const { t } = useI18n();
  
  const currentUser = authService.getCurrentUser()!;
  const currentUserId = authService.getCurrentUserId()!;
  const isLiked = post.likes.includes(currentUserId);

  const { mutate: toggleLike } = useToggleLike();
  const { mutate: addComment, isPending: isCommenting } = useAddComment();
  const { mutate: sharePost } = useSharePost();

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newComment.trim()) {
      addComment({ postId: post.id, content: newComment.trim() }, {
        onSuccess: () => {
          setNewComment('');
          setShowComments(true);
        }
      });
    }
  };
  
  const handleShare = () => {
    sharePost(post.id);
    setIsShareModalOpen(true);
  };

  const highlightClass = isHighlighted ? 'bg-bex-accent/10 transition-colors duration-1000' : '';

  return (
    <>
    {isShareModalOpen && <ShareModal postUrl={`${window.location.origin}/post/${post.id}`} onClose={() => setIsShareModalOpen(false)} />}
    <div className={`bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 transition-all duration-300 hover:shadow-xl hover:border-gray-300 dark:hover:border-gray-700 hover:-translate-y-1 ${highlightClass}`}>
      <div className="flex items-start gap-4">
        <button onClick={() => navigateToProfile(post.author.id)} className="focus:outline-none rounded-full focus:ring-2 focus:ring-offset-2 focus:ring-offset-bex-light dark:focus:ring-offset-bex-dark focus:ring-bex-accent">
          <img src={post.author.avatarUrl} alt={post.author.name} className="h-12 w-12 rounded-full object-cover" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <button onClick={() => navigateToProfile(post.author.id)} className="font-bold text-bex-dark-text dark:text-bex-light-gray hover:underline focus:outline-none">
              {post.author.name}
            </button>
            <VerificationBadge tier={post.author.verificationTier} className="h-5 w-5" />
            <p className="text-sm text-bex-gray-text dark:text-bex-gray">· {post.timestamp}</p>
          </div>
          <p className="text-sm text-bex-gray-text dark:text-bex-gray">{post.author.title}</p>
        </div>
      </div>
      
      <p className="my-4 text-bex-dark-text dark:text-bex-light-gray whitespace-pre-line">{post.content}</p>

      {post.imageUrl && (
        <div className="mt-4 rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <img src={post.imageUrl} alt="Post content" className="w-full h-auto object-cover" />
        </div>
      )}

      <div className="mt-4 flex justify-around border-t border-gray-200 dark:border-gray-800 pt-2">
        <PostActionButton 
            icon={isLiked ? <HeartIconSolid className="h-6 w-6" /> : <HeartIcon className="h-6 w-6" />} 
            count={post.likes.length} 
            label={t('postLike')}
            onClick={() => toggleLike(post.id)}
            isActive={isLiked}
        />
        <PostActionButton 
            icon={<ChatBubbleOvalLeftIcon className="h-6 w-6" />} 
            count={post.comments.length} 
            label={t('postComment')}
            onClick={() => setShowComments(!showComments)}
        />
        <PostActionButton 
            icon={<ShareIcon className="h-6 w-6" />} 
            count={post.shares} 
            label={t('postShare')}
            onClick={handleShare}
        />
      </div>

      {showComments && (
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
          <form onSubmit={handleCommentSubmit} className="flex items-start gap-3 mb-6">
            <img src={currentUser.avatarUrl} alt="Your avatar" className="h-9 w-9 rounded-full"/>
            <div className="flex-1">
              <input 
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder={t('postAddCommentPlaceholder')}
                className="w-full bg-bex-lighter dark:bg-bex-darker border border-gray-300 dark:border-gray-700 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-bex-accent"
              />
            </div>
             <button type="submit" disabled={!newComment.trim() || isCommenting} className="rounded-full bg-bex-accent py-2 px-4 text-sm font-bold text-bex-darker transition-all disabled:opacity-50 hover:bg-bex-accent-hover transform hover:scale-105">
              {isCommenting ? t('posting') : t('postAction')}
            </button>
          </form>

          <div className="space-y-4">
            {post.comments.map(comment => (
              <div key={comment.id} className="flex items-start gap-3">
                <img src={comment.author.avatarUrl} alt={comment.author.name} className="h-9 w-9 rounded-full"/>
                <div className="flex-1 bg-bex-lighter dark:bg-bex-darker rounded-xl p-3">
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-sm">{comment.author.name}</p>
                    <p className="text-xs text-bex-gray-text dark:text-bex-gray">· {comment.timestamp}</p>
                  </div>
                   <p className="text-sm mt-1">{comment.content}</p>
                </div>
              </div>
            )).reverse()}
            {post.comments.length === 0 && (
                <p className="text-sm text-center text-bex-gray-text dark:text-bex-gray py-4">{t('postNoComments')}</p>
            )}
          </div>
        </div>
      )}
    </div>
    </>
  );
};
