import React from 'react';
import type { InvestorProfile } from '../../types';
import { useI18n } from '../../hooks/useI18n';

interface InvestorProfileDetailsProps {
    profile: InvestorProfile;
    activeTab: string;
}

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="bg-bex-accent/10 text-bex-accent text-sm font-semibold px-3 py-1 rounded-full">{children}</span>
);

export const InvestorProfileDetails: React.FC<InvestorProfileDetailsProps> = ({ profile, activeTab }) => {
    const { t } = useI18n();
    if (activeTab === 'profileTabThesis') {
        return (
            <div className="space-y-4">
                <div className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                    <p className="text-bex-gray-text dark:text-bex-gray">{t('checkSize')}</p>
                    <p className="text-xl font-bold">{profile.thesis.checkSizeMin.toLocaleString()} - {profile.thesis.checkSizeMax.toLocaleString()} {t('sar')}</p>
                </div>
                 <div className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                    <p className="text-bex-gray-text dark:text-bex-gray mb-2">{t('sectors')}</p>
                    <div className="flex flex-wrap gap-2">
                        {profile.thesis.sectors.map(s => <Chip key={s}>{s}</Chip>)}
                    </div>
                </div>
                 <div className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                    <p className="text-bex-gray-text dark:text-bex-gray mb-2">{t('stages')}</p>
                    <div className="flex flex-wrap gap-2">
                        {profile.thesis.stageFocus.map(s => <Chip key={s}>{s.toUpperCase()}</Chip>)}
                    </div>
                </div>
                <p className="pt-2">{profile.thesis.note}</p>
            </div>
        );
    }
    
    if (activeTab === 'profileTabPortfolio') {
        return (
             <div>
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
        );
    }

    return null;
};