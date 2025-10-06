import React from 'react';
import type { EntrepreneurProfile } from '../../types';
import { useI18n } from '../../hooks/useI18n';

interface EntrepreneurProfileDetailsProps {
    profile: EntrepreneurProfile;
    activeTab: string;
}

const TractionCard: React.FC<{ value: string; label: string; growth?: number }> = ({ value, label, growth }) => (
    <div className="bg-bex-lighter dark:bg-bex-darker rounded-lg p-4 flex-1">
        <p className="text-sm text-bex-gray-text dark:text-bex-gray">{label}</p>
        <p className="text-2xl font-bold">{value}</p>
        {growth && <p className={`text-sm font-semibold ${growth > 0 ? 'text-green-500' : 'text-red-500'}`}>{growth}% MoM</p>}
    </div>
);

export const EntrepreneurProfileDetails: React.FC<EntrepreneurProfileDetailsProps> = ({ profile, activeTab }) => {
    const { t } = useI18n();
    
    if (activeTab === 'profileTabAbout') {
        return (
            <div className="space-y-6">
                <h3 className="text-xl font-bold">{t('traction')}</h3>
                <div className="flex gap-4">
                    <TractionCard label={t('monthlyRevenue')} value={`$${profile.traction.mrr.toLocaleString()}`} growth={profile.traction.growthPercentage} />
                    <TractionCard label={t('activeUsers')} value={profile.traction.users.toLocaleString()} />
                </div>
                 <h3 className="text-xl font-bold">{t('funding')}</h3>
                 <div className="bg-bex-lighter dark:bg-bex-darker rounded-lg p-4">
                    <p>{t('amountSought')}: <span className="font-bold">{profile.funding.amountSought.toLocaleString()} {t('sar')}</span></p>
                    <p>{t('useOfFunds')}: <span className="text-bex-gray-text dark:text-bex-gray">{profile.funding.useOfFunds}</span></p>
                    <a href={profile.funding.deckUrl} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors">
                        {t('viewPitchDeck')}
                    </a>
                 </div>
            </div>
        );
    }

    if (activeTab === 'profileTabMilestones') {
        return (
             <div>
                <h3 className="text-xl font-bold mb-4">{t('profileTabMilestones')}</h3>
                <div className="border-s-2 border-bex-accent/30 dark:border-bex-accent/50 ps-4 space-y-6">
                    {profile.milestones.map((item, index) => (
                        <div key={index} className="relative">
                            <div className="absolute -start-[23px] top-1 h-4 w-4 rounded-full bg-bex-accent border-4 border-bex-light dark:border-bex-dark"></div>
                            <p className="font-bold">{item.date}</p>
                            <p className="text-bex-gray-text dark:text-bex-gray">{item.description}</p>
                        </div>
                    ))}
                </div>
             </div>
        );
    }
    
    return null;
};