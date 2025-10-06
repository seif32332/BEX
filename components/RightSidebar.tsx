import React, { useState, useEffect } from 'react';
import type { User, Deal } from '../types';
import { api } from '../services/api';
import { FollowButton } from './FollowButton';
import { WalletCard } from './WalletCard';
import { useI18n } from '../hooks/useI18n';

const RecommendationCard: React.FC<{title: string; children: React.ReactNode}> = ({ title, children }) => {
    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-4 border border-gray-200 dark:border-gray-800/50 transition-all duration-300 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-700">
            <h3 className="text-lg font-bold mb-4 text-bex-dark-text dark:text-bex-light-gray">{title}</h3>
            <div className="space-y-4">
                {children}
            </div>
        </div>
    );
};

interface RightSidebarProps {
    navigateTo: (view: 'deals' | 'chat', id: string) => void;
    navigateToProfile: (userId: string) => void;
}

export const RightSidebar: React.FC<RightSidebarProps> = ({ navigateTo, navigateToProfile }) => {
    const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
    const [featuredDeals, setFeaturedDeals] = useState<Deal[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { t } = useI18n();

    useEffect(() => {
        const fetchData = async () => {
            setIsLoading(true);
            try {
                const [users, deals] = await Promise.all([
                    api.fetchSuggestedUsers(),
                    api.fetchFeaturedDeals(),
                ]);
                setSuggestedUsers(users);
                setFeaturedDeals(deals);
            } catch (error) {
                console.error("Failed to load sidebar data:", error);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

  if (isLoading) {
    return (
        <div className="sticky top-20 space-y-6">
            <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-4 border border-gray-200 dark:border-gray-800/50 animate-pulse">
                <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mb-4"></div>
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                         <div key={i} className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-full bg-gray-300 dark:bg-gray-700"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
  }

  return (
    <div className="sticky top-20 space-y-6">
      <WalletCard />

      <RecommendationCard title={t('recommendedForYou')}>
        {suggestedUsers.map(user => (
            <div key={user.id} className="flex items-center justify-between">
                <button 
                    onClick={() => navigateToProfile(user.id)} 
                    className="flex items-center gap-3 text-start p-1 -m-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors"
                >
                    <img src={user.avatarUrl} alt={user.name} className="h-12 w-12 rounded-full object-cover" />
                    <div>
                        <p className="font-semibold text-bex-dark-text dark:text-bex-light-gray">{user.name}</p>
                        <p className="text-sm text-bex-gray-text dark:text-bex-gray">{user.title}</p>
                    </div>
                </button>
                <FollowButton userId={user.id} initialIsFollowing={user.isFollowedByCurrentUser ?? false} />
            </div>
        ))}
      </RecommendationCard>
      
      <RecommendationCard title={t('featuredDeals')}>
         {featuredDeals.map(deal => (
            <button 
                key={deal.id} 
                onClick={() => navigateTo('deals', deal.id)}
                className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors duration-200 text-start"
            >
                <img src={deal.companyLogoUrl} alt={deal.title} className="h-12 w-12 rounded-lg object-cover bg-white p-1" />
                <div>
                    <p className="font-semibold text-bex-dark-text dark:text-bex-light-gray">{deal.title}</p>
                    <p className="text-sm text-bex-gray-text dark:text-bex-gray">{deal.industry}</p>
                </div>
            </button>
        ))}
      </RecommendationCard>
    </div>
  );
};
