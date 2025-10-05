import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { AnyProfile, ViewType } from '../types';
import { PostCard } from './PostCard';
import { usePosts } from '../hooks/usePosts';

import { EntrepreneurProfileView } from './profiles/EntrepreneurProfile';
import { InvestorProfileView } from './profiles/InvestorProfile';
import { CompanyProfileView } from './profiles/CompanyProfile';
import { ProfessionalProfileView } from './profiles/ProfessionalProfile';

interface UserProfileProps {
    userId: string;
    navigateToProfile: (userId: string) => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({ userId, navigateToProfile }) => {
    const [profile, setProfile] = useState<AnyProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    
    // Fetch all posts to filter them for the user later
    const { data: allPosts, isLoading: postsLoading, error: postsError } = usePosts();

    useEffect(() => {
        setIsLoading(true);
        api.fetchProfile(userId)
            .then(data => {
                setProfile(data);
            })
            .catch(err => {
                console.error("Failed to fetch profile:", err);
                setError("Could not load profile.");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [userId]);

    if (isLoading || postsLoading) {
        return (
            <div className="text-center py-20 bg-bex-light dark:bg-bex-dark rounded-2xl">
                <p className="text-bex-gray-text dark:text-bex-gray">Loading Profile...</p>
            </div>
        );
    }

    if (error || !profile) {
        return (
             <div className="text-center py-20 bg-bex-light dark:bg-bex-dark rounded-2xl">
                <p className="text-red-500">{error || "Profile not found."}</p>
            </div>
        );
    }
    
    const userPosts = allPosts?.filter(p => p.author.id === userId) || [];

    const renderProfile = () => {
        switch (profile.role) {
            case 'entrepreneur':
                return <EntrepreneurProfileView profile={profile} posts={userPosts} navigateToProfile={navigateToProfile} />;
            case 'investor':
                return <InvestorProfileView profile={profile} posts={userPosts} navigateToProfile={navigateToProfile} />;
            case 'company':
                return <CompanyProfileView profile={profile} posts={userPosts} navigateToProfile={navigateToProfile} />;
            case 'professional':
                 return <ProfessionalProfileView profile={profile} posts={userPosts} navigateToProfile={navigateToProfile} />;
            default:
                return <p>Unknown profile type</p>;
        }
    }
  
    return (
        <div className="space-y-6">
            {renderProfile()}
        </div>
    );
};