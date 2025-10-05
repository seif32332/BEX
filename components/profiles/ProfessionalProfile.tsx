import React, { useState } from 'react';
import type { ProfessionalProfile, Post } from '../../types';
import { ProfileHeader } from './ProfileHeader';
import { PostCard } from '../PostCard';
import { ProfileTabs } from './ProfileTabs';

interface ProfessionalProfileProps {
    profile: ProfessionalProfile;
    posts: Post[];
    navigateToProfile: (userId: string) => void;
}

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="bg-bex-accent/10 text-bex-accent text-sm font-semibold px-3 py-1.5 rounded-full">{children}</span>
);

export const ProfessionalProfileView: React.FC<ProfessionalProfileProps> = ({ profile, posts, navigateToProfile }) => {
    const [activeTab, setActiveTab] = useState('المنشورات');
    const TABS = ['المنشورات', 'الخدمات', 'المهارات'];

    return (
        <>
            <ProfileHeader profile={profile} />
            <ProfileTabs tabs={TABS} activeTab={activeTab} setActiveTab={setActiveTab} />
            
            <div className="space-y-6">
                {activeTab === 'المنشورات' && posts.map(post => <PostCard key={post.id} post={post} navigateToProfile={navigateToProfile} />)}
                {activeTab === 'الخدمات' && (
                    <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
                        {profile.services.map(service => (
                            <div key={service.title} className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                                <div className="flex justify-between items-start">
                                    <h4 className="font-bold text-lg">{service.title}</h4>
                                    <p className="font-semibold text-bex-accent">{service.rate}</p>
                                </div>
                                <p className="text-sm text-bex-gray-text dark:text-bex-gray mt-1">{service.description}</p>
                            </div>
                        ))}
                    </div>
                )}
                 {activeTab === 'المهارات' && (
                     <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5 space-y-4">
                        <p>{profile.yearsOfExperience} سنوات من الخبرة</p>
                        <div className="flex flex-wrap gap-2">
                           {profile.skills.map(skill => <Chip key={skill}>{skill}</Chip>)}
                        </div>
                     </div>
                 )}
            </div>
        </>
    );
};