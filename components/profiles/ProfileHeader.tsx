import React from 'react';
import type { AnyProfile } from '../../types';
import { StatItem } from './Stat';
import { VerificationBadge } from '../VerificationBadge';
import { FollowButton } from '../FollowButton';
import { useI18n } from '../../hooks/useI18n';

interface ProfileSidebarProps {
    profile: AnyProfile;
    isOwnProfile: boolean;
    onEditClick: () => void;
    navigateTo: (view: 'deals' | 'chat', id: string) => void;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({ profile, isOwnProfile, onEditClick, navigateTo }) => {
    const { user, bio, country, connectionsCount, followersCount, verificationTier } = profile;
    const { t } = useI18n();

    const getActionButtons = () => {
        if (isOwnProfile) {
            return (
                <button 
                    onClick={onEditClick}
                    className="w-full px-4 py-2 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-all duration-200 transform hover:scale-105">
                    {t('editProfile')}
                </button>
            );
        }
        return (
            <div className="flex flex-col sm:flex-row gap-2">
                <FollowButton userId={profile.user.id} initialIsFollowing={profile.isFollowedByCurrentUser ?? false} />
                <button 
                    onClick={() => navigateTo('chat', profile.user.id)}
                    className="w-full px-4 py-2 text-sm font-semibold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-all duration-200 transform hover:scale-105">
                    {t('message')}
                </button>
            </div>
        );
    };

    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl border border-gray-200 dark:border-gray-800/50 p-5">
            <div className="relative -mt-20">
                <img src={user.avatarUrl} alt={user.name} className="h-28 w-28 mx-auto rounded-full object-cover border-4 border-bex-light dark:border-bex-dark" />
            </div>
           
            <div className="mt-2 text-center">
                <div className="flex items-center justify-center gap-2">
                    <h2 className="text-2xl font-bold text-bex-dark-text dark:text-bex-light-gray">{user.name}</h2>
                    <VerificationBadge tier={verificationTier} className="h-6 w-6" />
                </div>
                <p className="text-bex-gray-text dark:text-bex-gray">{user.title}</p>
                <p className="text-sm text-bex-gray-text dark:text-bex-gray mt-1">{country}</p>
            </div>

             <p className="mt-4 text-bex-dark-text dark:text-bex-light-gray text-center">
                {bio}
            </p>

            <div className="mt-5 flex justify-around p-4 bg-bex-lighter dark:bg-bex-darker rounded-xl">
                <StatItem value={followersCount.toLocaleString()} label={t('followers')} />
                <StatItem value={connectionsCount.toLocaleString()} label={t('connections')} />
            </div>

             <div className="mt-6 border-t border-gray-200 dark:border-gray-800/50 pt-5">
                {getActionButtons()}
            </div>
        </div>
    );
};