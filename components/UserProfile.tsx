import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { socketService } from '../services/socketService';
import type { AnyProfile, ViewType, UserRole } from '../types';
import { usePosts } from '../hooks/usePosts';
import { useUpdateProfile } from '../hooks/useMutations';
import { authService } from '../services/authService';
import { useI18n } from '../hooks/useI18n';

import { EntrepreneurProfileDetails } from './profiles/EntrepreneurProfile';
import { InvestorProfileDetails } from './profiles/InvestorProfile';
import { CompanyProfileDetails } from './profiles/CompanyProfile';
import { ProfessionalProfileDetails } from './profiles/ProfessionalProfile';
import { EditProfileModal } from './EditProfileModal';
import { ProfileSidebar } from './profiles/ProfileHeader'; // Renamed to ProfileSidebar conceptually
import { ProfileTabs } from './profiles/ProfileTabs';
import { PostCard } from './PostCard';
import { PostCardSkeleton } from './PostCardSkeleton';

interface UserProfileProps {
    userId: string;
    navigateToProfile: (userId: string) => void;
    navigateTo: (view: 'deals' | 'chat', id: string) => void;
    setActiveView: (view: ViewType) => void;
}

// FIX: Added 'admin' role to satisfy the UserRole type, preventing a potential crash.
const TABS_BY_ROLE: Record<UserRole, string[]> = {
    entrepreneur: ['profileTabPosts', 'profileTabAbout', 'profileTabMilestones'],
    investor: ['profileTabPosts', 'profileTabThesis', 'profileTabPortfolio'],
    company: ['profileTabPosts', 'profileTabTeam', 'profileTabJobs', 'profileTabDeals'],
    professional: ['profileTabPosts', 'profileTabServices', 'profileTabSkills'],
    admin: ['profileTabPosts'],
};

export const UserProfile: React.FC<UserProfileProps> = ({ userId, navigateToProfile, navigateTo, setActiveView }) => {
    const [profile, setProfile] = useState<AnyProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    
    const { data: allPosts, isLoading: postsLoading, error: postsError } = usePosts();
    const { mutate: updateProfile } = useUpdateProfile();
    const { t } = useI18n();

    const currentUserId = authService.getCurrentUserId();
    const isOwnProfile = userId === currentUserId;

    const [activeTab, setActiveTab] = useState('profileTabPosts');

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);
        setActiveTab('profileTabPosts');
        
        api.fetchProfile(userId)
            .then(data => {
                if(isMounted) setProfile(data);
            })
            .catch(err => {
                console.error("Failed to fetch profile:", err);
                if(isMounted) setError(t('errorLoadProfile'));
            })
            .finally(() => {
                if(isMounted) setIsLoading(false);
            });
        
        const handleProfileUpdate = (updatedProfile: AnyProfile) => {
            if (isMounted && updatedProfile.user.id === userId) {
                setProfile(updatedProfile);
            }
        };

        socketService.on('profile-updated', handleProfileUpdate);

        return () => {
            isMounted = false;
            socketService.off('profile-updated', handleProfileUpdate);
        };
    }, [userId, t]);

    const handleProfileSave = (updatedData: Partial<AnyProfile>) => {
        if (!profile) return;
        updateProfile({ userId: profile.user.id, data: updatedData }, {
            onSuccess: (newProfile) => {
                setProfile(newProfile); // Update local state with response from API
                setIsEditModalOpen(false);
            }
        });
    };

    const renderTabContent = () => {
        if (!profile) return null;

        if (activeTab === 'profileTabPosts') {
             if (postsLoading) {
                return <div className="space-y-6"><PostCardSkeleton /><PostCardSkeleton /></div>;
            }
            const userPosts = allPosts?.filter(p => p.author.id === userId) || [];
            if(userPosts.length === 0) {
                 return (
                    <div className="text-center py-10">
                        <p className="text-bex-gray-text dark:text-bex-gray">{t('noPostsToDisplay')}</p>
                    </div>
                );
            }
            return (
                 <div className="space-y-6">
                    {userPosts.map((post) => (
                        <PostCard key={post.id} post={post} navigateToProfile={navigateToProfile} />
                    ))}
                </div>
            );
        }

        switch (profile.role) {
            case 'entrepreneur':
                return <EntrepreneurProfileDetails profile={profile} activeTab={activeTab} />;
            case 'investor':
                return <InvestorProfileDetails profile={profile} activeTab={activeTab} />;
            case 'company':
                return <CompanyProfileDetails 
                    profile={profile} 
                    activeTab={activeTab} 
                    navigateTo={navigateTo}
                    setActiveView={setActiveView}
                />;
            case 'professional':
                 return <ProfessionalProfileDetails profile={profile} activeTab={activeTab} />;
            default:
                return null;
        }
    }


    if (isLoading) {
        return (
            <div className="text-center py-20 bg-bex-light dark:bg-bex-dark rounded-2xl">
                <p className="text-bex-gray-text dark:text-bex-gray">{t('loadingProfile')}</p>
            </div>
        );
    }

    if (error || !profile) {
        return (
             <div className="text-center py-20 bg-bex-light dark:bg-bex-dark rounded-2xl">
                <p className="text-red-500">{error || t('profileNotFound')}</p>
            </div>
        );
    }
    
    const TAB_KEYS = TABS_BY_ROLE[profile.role];
  
    return (
        <div>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Banner */}
                    <div className="h-48 bg-gray-300 dark:bg-gray-700 relative rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-800/50">
                        <img src={profile.bannerUrl} alt="Cover" className="w-full h-full object-cover" />
                    </div>

                    {/* Mobile/Tablet Sidebar Content */}
                    <div className="lg:hidden">
                         <ProfileSidebar 
                            profile={profile} 
                            isOwnProfile={isOwnProfile}
                            onEditClick={() => setIsEditModalOpen(true)}
                            navigateTo={navigateTo}
                        />
                    </div>
                    
                    {/* Tabs and Content */}
                    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl border border-gray-200 dark:border-gray-800/50">
                        <ProfileTabs tabs={TAB_KEYS} activeTab={activeTab} setActiveTab={setActiveTab} />
                        <div className="p-6">
                            {renderTabContent()}
                        </div>
                    </div>
                </div>

                {/* Desktop Sticky Sidebar */}
                <div className="hidden lg:block lg:col-span-4">
                    <div className="sticky top-20">
                        <ProfileSidebar 
                            profile={profile} 
                            isOwnProfile={isOwnProfile}
                            onEditClick={() => setIsEditModalOpen(true)}
                            navigateTo={navigateTo}
                        />
                    </div>
                </div>
            </div>

            {isEditModalOpen && (
                <EditProfileModal 
                    profile={profile}
                    onClose={() => setIsEditModalOpen(false)}
                    onSave={handleProfileSave}
                />
            )}
        </div>
    );
};