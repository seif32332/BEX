import React, { useState, useEffect } from 'react';
import type { User, Deal } from '../types';
import { api } from '../services/api';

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

export const RightSidebar: React.FC = () => {
    const [suggestedUsers, setSuggestedUsers] = useState<User[]>([]);
    const [featuredDeals, setFeaturedDeals] = useState<Deal[]>([]);
    const [isLoading, setIsLoading] = useState(true);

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
                // In a real app, you might want to show an error state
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
                         <div key={i} className="flex items-center space-x-3 space-x-reverse">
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
      <RecommendationCard title="مقترح لك">
        {suggestedUsers.map(user => (
            <div key={user.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3 space-x-reverse">
                    <img src={user.avatarUrl} alt={user.name} className="h-12 w-12 rounded-full object-cover" />
                    <div>
                        <p className="font-semibold text-bex-dark-text dark:text-bex-light-gray">{user.name}</p>
                        <p className="text-sm text-bex-gray-text dark:text-bex-gray">{user.title}</p>
                    </div>
                </div>
                <button className="px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-all duration-200 transform hover:scale-105">
                    متابعة
                </button>
            </div>
        ))}
      </RecommendationCard>
      
      <RecommendationCard title="أبرز الصفقات">
         {featuredDeals.map(deal => (
            <div key={deal.id} className="flex items-center space-x-3 space-x-reverse p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors duration-200">
                <img src={deal.companyLogoUrl} alt={deal.title} className="h-12 w-12 rounded-lg object-cover bg-white p-1" />
                <div>
                    <p className="font-semibold text-bex-dark-text dark:text-bex-light-gray">{deal.title}</p>
                    <p className="text-sm text-bex-gray-text dark:text-bex-gray">{deal.industry}</p>
                </div>
            </div>
        ))}
      </RecommendationCard>
    </div>
  );
};