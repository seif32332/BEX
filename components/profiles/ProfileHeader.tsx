import React from 'react';
import type { AnyProfile } from '../../types';
import { StatItem } from './Stat';
import { VerificationBadge } from '../VerificationBadge';

interface ProfileHeaderProps {
    profile: AnyProfile;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({ profile }) => {
    const { user, bannerUrl, bio, country, connectionsCount, followersCount, verificationTier } = profile;

    const getActionButtons = () => {
        const isOwnProfile = false; // Placeholder for auth logic
        if (isOwnProfile) {
            return (
                <button className="px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-all duration-200 transform hover:scale-105">
                    تعديل الملف
                </button>
            );
        }
        return (
            <>
                <button className="px-4 py-1.5 text-sm font-semibold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-all duration-200 transform hover:scale-105">
                    متابعة
                </button>
                <button className="px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-all duration-200 transform hover:scale-105">
                    رسالة
                </button>
            </>
        )
    }

    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl border border-gray-200 dark:border-gray-800/50 overflow-hidden">
            <div className="h-48 bg-gray-300 dark:bg-gray-700 relative">
                <img src={bannerUrl} alt="Cover" className="w-full h-full object-cover" />
            </div>
            
            <div className="p-5">
                <div className="flex justify-between items-start">
                    <div className="relative -mt-20">
                        <img src={user.avatarUrl} alt={user.name} className="h-28 w-28 rounded-full object-cover border-4 border-bex-light dark:border-bex-dark" />
                    </div>
                    <div className="flex space-x-2 space-x-reverse mt-2">
                        {getActionButtons()}
                    </div>
                </div>
               
                <div className="mt-2">
                    <div className="flex items-center space-x-2 space-x-reverse">
                        <h2 className="text-2xl font-bold text-bex-dark-text dark:text-bex-light-gray">{user.name}</h2>
                        <VerificationBadge tier={verificationTier} className="h-6 w-6" />
                    </div>
                    <p className="text-bex-gray-text dark:text-bex-gray">{user.title}</p>
                    <p className="text-sm text-bex-gray-text dark:text-bex-gray mt-1">{country}</p>
                </div>

                 <p className="mt-4 text-bex-dark-text dark:text-bex-light-gray">
                    {bio}
                </p>

                <div className="mt-5 flex justify-around p-4 bg-bex-lighter dark:bg-bex-darker rounded-xl">
                    <StatItem value={followersCount.toLocaleString()} label="متابع" />
                    <StatItem value={connectionsCount.toLocaleString()} label="اتصال" />
                </div>
            </div>
        </div>
    )
}