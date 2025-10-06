import React, { useState, useEffect } from 'react';
import type { CompanyProfile, Deal, ViewType } from '../../types';
import { api } from '../../services/api';
import { useI18n } from '../../hooks/useI18n';

interface CompanyProfileDetailsProps {
    profile: CompanyProfile;
    activeTab: string;
    navigateTo: (view: 'deals' | 'chat', id: string) => void;
    setActiveView: (view: ViewType) => void;
}

const CompanyDealCard: React.FC<{ deal: Deal, navigateTo: (view: 'deals', id: string) => void }> = ({ deal, navigateTo }) => {
    const { t } = useI18n();
    const fundingPercentage = (deal.raisedAmount / deal.fundingGoal) * 100;
    return (
        <div className="p-4 bg-bex-lighter dark:bg-bex-darker rounded-lg flex items-center gap-4 border border-gray-200 dark:border-gray-800/50 hover:border-bex-accent/50 transition-colors">
            <img src={deal.companyLogoUrl} alt={deal.title} className="h-14 w-14 rounded-lg object-contain bg-white p-1 flex-shrink-0" />
            <div className="flex-grow">
                <h4 className="font-bold text-bex-dark-text dark:text-bex-light-gray">{deal.title}</h4>
                <p className="text-sm text-bex-gray-text dark:text-bex-gray">{deal.tagline}</p>
                <div className="mt-2">
                    <div className="flex justify-between items-center text-xs font-semibold mb-1">
                      <span className="text-bex-accent">{t('raised')} ${deal.raisedAmount.toLocaleString()}</span>
                      <span className="text-bex-gray-text dark:text-bex-gray">{t('goal')} ${deal.fundingGoal.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                      <div className="bg-bex-accent h-1.5 rounded-full" style={{ width: `${fundingPercentage}%` }}></div>
                    </div>
                </div>
            </div>
            <button 
                onClick={() => navigateTo('deals', deal.id)}
                className="self-center px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors whitespace-nowrap">
                {t('viewDetails')}
            </button>
        </div>
    );
};

export const CompanyProfileDetails: React.FC<CompanyProfileDetailsProps> = ({ profile, activeTab, navigateTo, setActiveView }) => {
    const [companyDeals, setCompanyDeals] = useState<Deal[]>([]);
    const [dealsLoading, setDealsLoading] = useState(true);
    const { t } = useI18n();

    useEffect(() => {
        if (activeTab === 'profileTabDeals') {
            setDealsLoading(true);
            api.fetchDealsByCompany(profile.user.id)
                .then(setCompanyDeals)
                .catch(console.error)
                .finally(() => setDealsLoading(false));
        }
    }, [profile.user.id, activeTab]);

    if (activeTab === 'profileTabTeam') {
        return (
            <div>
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
        );
    }

    if (activeTab === 'profileTabJobs') {
        return (
             <div className="space-y-4">
                {profile.jobs.map(job => (
                    <div key={job.title} className="flex justify-between items-center p-3 bg-bex-lighter dark:bg-bex-darker rounded-lg">
                        <div>
                            <p className="font-bold">{job.title}</p>
                            <p className="text-sm text-bex-gray-text dark:text-bex-gray">{job.type} &middot; {job.location}</p>
                        </div>
                        <button 
                            onClick={() => setActiveView('jobs')}
                            className="px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors">
                            {t('apply')}
                        </button>
                    </div>
                ))}
             </div>
        );
    }
    
    if (activeTab === 'profileTabDeals') {
        return (
           <div className="space-y-4">
               {dealsLoading ? (
                   <p className="text-center text-bex-gray-text dark:text-bex-gray">{t('loadingDeals')}</p>
               ) : companyDeals.length > 0 ? (
                   companyDeals.map(deal => <CompanyDealCard key={deal.id} deal={deal} navigateTo={navigateTo as (view: 'deals', id: string) => void} />)
               ) : (
                   <div className="text-center py-10">
                       <h3 className="text-lg font-semibold">{t('noActiveDeals')}</h3>
                       <p className="text-bex-gray-text dark:text-bex-gray mt-1">{t('noActiveDealsDesc')}</p>
                   </div>
               )}
           </div>
       );
    }

    return null;
};