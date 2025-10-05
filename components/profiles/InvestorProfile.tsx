import React, { useState } from 'react';
import type { InvestorProfile, Post } from '../../types';
import { ProfileHeader } from './ProfileHeader';
import { PostCard } from '../PostCard';
import { ProfileTabs } from './ProfileTabs';

interface InvestorProfileProps {
    profile: InvestorProfile;
    posts: Post[];
    navigateToProfile: (userId: string) => void;
}

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="bg-bex-accent/10 text-bex-accent text-sm font-semibold px-3 py-1 rounded-full">{children}</span>
);

export const InvestorProfileView: React.FC<InvestorProfileProps> = ({ profile, posts, navigateToProfile }) => {
    const [activeTab, setActiveTab] = useState('المنشورات');
    const TABS = ['المنشورات', 'أطروحة الاستثمار', 'المحفظة الاستثمارية'];

    return (
        <>
            <ProfileHeader profile={profile} />
            <ProfileTabs tabs={TABS} activeTab={activeTab} setActiveTab={setActiveTab} />
            
            <div className="space-y-6">
                {activeTab === 'المنشورات' && posts.map(post => <PostCard key={post.id} post={post} navigateToProfile={navigateToProfile} />)}
                {activeTab === 'أطروحة الاستثمار' && (
                    <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5 space-y-4">
                        <div className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                            <p className="text-bex-gray-text dark:text-bex-gray">حجم الشيك</p>
                            <p className="text-xl font-bold">{profile.thesis.checkSizeMin.toLocaleString()} - {profile.thesis.checkSizeMax.toLocaleString()} ريال</p>
                        </div>
                         <div className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                            <p className="text-bex-gray-text dark:text-bex-gray mb-2">القطاعات</p>
                            <div className="flex flex-wrap gap-2">
                                {profile.thesis.sectors.map(s => <Chip key={s}>{s}</Chip>)}
                            </div>
                        </div>
                         <div className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                            <p className="text-bex-gray-text dark:text-bex-gray mb-2">المراحل</p>
                            <div className="flex flex-wrap gap-2">
                                {profile.thesis.stageFocus.map(s => <Chip key={s}>{s.toUpperCase()}</Chip>)}
                            </div>
                        </div>
                        <p className="pt-2">{profile.thesis.note}</p>
                    </div>
                )}
                 {activeTab === 'المحفظة الاستثمارية' && (
                     <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5">
                         <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                             {profile.portfolio.map(item => (
                                 <a key={item.companyName} href={item.url} target="_blank" rel="noopener noreferrer" className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg text-center hover:shadow-md transition-shadow">
                                     <img src={item.logoUrl} alt={item.companyName} className="h-16 w-16 mx-auto rounded-full object-contain mb-2 bg-white p-1" />
                                     <p className="font-bold">{item.companyName}</p>
                                     <p className="text-sm text-bex-gray-text dark:text-bex-gray">{item.role}</p>
                                 </a>
                             ))}
                         </div>
                     </div>
                 )}
            </div>
        </>
    );
};