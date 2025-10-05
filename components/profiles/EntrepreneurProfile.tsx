import React, { useState } from 'react';
import type { EntrepreneurProfile, Post } from '../../types';
import { ProfileHeader } from './ProfileHeader';
import { PostCard } from '../PostCard';
import { ProfileTabs } from './ProfileTabs';

interface EntrepreneurProfileProps {
    profile: EntrepreneurProfile;
    posts: Post[];
    navigateToProfile: (userId: string) => void;
}

const TractionCard: React.FC<{ value: string; label: string; growth?: number }> = ({ value, label, growth }) => (
    <div className="bg-bex-lighter dark:bg-bex-darker rounded-lg p-4 flex-1">
        <p className="text-sm text-bex-gray-text dark:text-bex-gray">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {growth && <p className={`text-sm font-semibold ${growth > 0 ? 'text-green-500' : 'text-red-500'}`}>{growth}% MoM</p>}
    </div>
);

export const EntrepreneurProfileView: React.FC<EntrepreneurProfileProps> = ({ profile, posts, navigateToProfile }) => {
    const [activeTab, setActiveTab] = useState('المنشورات');
    const TABS = ['المنشورات', 'حول', 'الإنجازات'];

    return (
        <>
            <ProfileHeader profile={profile} />
            <ProfileTabs tabs={TABS} activeTab={activeTab} setActiveTab={setActiveTab} />
            
            <div className="space-y-6">
                {activeTab === 'المنشورات' && posts.map(post => <PostCard key={post.id} post={post} navigateToProfile={navigateToProfile} />)}
                {activeTab === 'حول' && (
                    <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5 space-y-6">
                        <h3 className="text-xl font-bold">مؤشرات الأداء (Traction)</h3>
                        <div className="flex gap-4">
                            <TractionCard label="الإيرادات الشهرية" value={`$${profile.traction.mrr.toLocaleString()}`} growth={profile.traction.growthPercentage} />
                            <TractionCard label="المستخدمون النشطون" value={profile.traction.users.toLocaleString()} />
                        </div>
                         <h3 className="text-xl font-bold">التمويل</h3>
                         <div className="bg-bex-lighter dark:bg-bex-darker rounded-lg p-4">
                            <p>المبلغ المطلوب: <span className="font-bold">{profile.funding.amountSought.toLocaleString()} ريال</span></p>
                            <p>استخدام التمويل: <span className="text-bex-gray-text dark:text-bex-gray">{profile.funding.useOfFunds}</span></p>
                            <a href={profile.funding.deckUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors">
                                عرض ملف المشروع (Deck)
                            </a>
                         </div>
                    </div>
                )}
                 {activeTab === 'الإنجازات' && (
                     <div className="bg-bex-light dark:bg-bex-dark rounded-b-2xl p-5">
                        <h3 className="text-xl font-bold mb-4">أبرز الإنجازات (Milestones)</h3>
                        <div className="border-r-2 border-bex-accent/30 dark:border-bex-accent/50 pr-4 space-y-6">
                            {profile.milestones.map((item, index) => (
                                <div key={index} className="relative">
                                    <div className="absolute -right-[23px] top-1 h-4 w-4 rounded-full bg-bex-accent border-4 border-bex-light dark:border-bex-dark"></div>
                                    <p className="font-bold">{item.date}</p>
                                    <p className="text-bex-gray-text dark:text-bex-gray">{item.description}</p>
                                </div>
                            ))}
                        </div>
                     </div>
                 )}
            </div>
        </>
    );
};