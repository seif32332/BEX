import React, { useState } from 'react';
import type { CompanyProfile, Post } from '../../types';
import { ProfileHeader } from './ProfileHeader';
import { PostCard } from '../PostCard';
import { ProfileTabs } from './ProfileTabs';

interface CompanyProfileProps {
    profile: CompanyProfile;
    posts: Post[];
    navigateToProfile: (userId: string) => void;
}

export const CompanyProfileView: React.FC<CompanyProfileProps> = ({ profile, posts, navigateToProfile }) => {
    const [activeTab, setActiveTab] = useState('المنشورات');
    const TABS = ['المنشورات', 'الفريق', 'الوظائف'];

    return (
        <>
            <ProfileHeader profile={profile} />
            <ProfileTabs tabs={TABS} activeTab={activeTab} setActiveTab={setActiveTab} />
            
            <div className="space-y-6">
                {activeTab === 'المنشورات' && posts.map(post => <PostCard key={post.id} post={post} navigateToProfile={navigateToProfile} />)}
                {activeTab === 'الفريق' && (
                    <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5">
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                             {profile.team.map(member => (
                                 <div key={member.user.id} className="text-center">
                                     <img src={member.user.avatarUrl} alt={member.user.name} className="h-20 w-20 mx-auto rounded-full object-cover mb-2" />
                                     <p className="font-bold">{member.user.name}</p>
                                     <p className="text-sm text-bex-gray-text dark:text-bex-gray">{member.title}</p>
                                 </div>
                             ))}
                         </div>
                    </div>
                )}
                 {activeTab === 'الوظائف' && (
                     <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5 space-y-4">
                        {profile.jobs.map(job => (
                            <div key={job.title} className="flex justify-between items-center p-3 bg-bex-lighter dark:bg-bex-darker rounded-lg">
                                <div>
                                    <p className="font-bold">{job.title}</p>
                                    <p className="text-sm text-bex-gray-text dark:text-bex-gray">{job.type} &middot; {job.location}</p>
                                </div>
                                <button className="px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors">
                                    تقديم
                                </button>
                            </div>
                        ))}
                     </div>
                 )}
            </div>
        </>
    );
};