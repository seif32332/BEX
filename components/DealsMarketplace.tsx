import React, { useState, useEffect } from 'react';
import type { Deal } from '../types';
import { api } from '../services/api';

const DealCard: React.FC<{ deal: Deal }> = ({ deal }) => {
    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 flex flex-col items-start space-y-4 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <div className="flex items-center w-full space-x-4 space-x-reverse">
                <img src={deal.companyLogoUrl} alt={deal.title} className="h-16 w-16 rounded-xl bg-white p-1 object-contain"/>
                <div>
                    <h3 className="text-lg font-bold text-bex-dark-text dark:text-bex-light-gray">{deal.title}</h3>
                    <p className="text-sm font-semibold text-bex-accent">{deal.industry}</p>
                </div>
            </div>
            <p className="text-bex-gray-text dark:text-bex-gray flex-grow">{deal.description}</p>
            <div className="w-full text-left ltr:text-right">
                <p className="text-sm text-bex-gray-text dark:text-bex-gray">الهدف التمويلي</p>
                <p className="text-xl font-bold text-bex-dark-text dark:text-bex-light-gray">{deal.fundingGoal}</p>
            </div>
            <button className="w-full mt-2 rounded-full bg-bex-accent/10 py-2 font-bold text-bex-accent transition-all duration-300 hover:bg-bex-accent/20 focus:outline-none focus:ring-2 focus:ring-bex-accent focus:ring-offset-2 focus:ring-offset-bex-light dark:focus:ring-offset-bex-dark transform hover:scale-105">
                عرض التفاصيل
            </button>
        </div>
    );
};

const DealCardSkeleton: React.FC = () => (
    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 flex flex-col items-start space-y-4 animate-pulse">
        <div className="flex items-center w-full space-x-4 space-x-reverse">
            <div className="h-16 w-16 rounded-xl bg-gray-300 dark:bg-gray-700"></div>
            <div className="flex-1 space-y-2">
                <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
            </div>
        </div>
        <div className="w-full space-y-2 flex-grow">
            <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
            <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-5/6"></div>
        </div>
        <div className="w-full h-10 mt-2 rounded-full bg-gray-300 dark:bg-gray-700"></div>
    </div>
);


export const DealsMarketplace: React.FC = () => {
  const [deals, setDeals] = useState<Deal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.fetchDeals()
      .then(setDeals)
      .catch(err => {
        console.error("Failed to fetch deals", err);
        setError("لا يمكن تحميل الصفقات حاليًا.");
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
        <div className="space-y-6">
          <h2 className="text-2xl font-bold text-bex-dark-text dark:text-bex-light-gray">سوق الصفقات</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <DealCardSkeleton />
            <DealCardSkeleton />
            <DealCardSkeleton />
            <DealCardSkeleton />
          </div>
        </div>
    );
  }

  if (error) {
    return <div className="text-center p-10 text-red-500">{error}</div>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-bex-dark-text dark:text-bex-light-gray">سوق الصفقات</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {deals.map(deal => (
          <DealCard key={deal.id} deal={deal} />
        ))}
      </div>
    </div>
  );
};