import React, { useState, useEffect, useMemo } from 'react';
import type { Deal, ViewType } from '../types';
import { api } from '../services/api';
import { authService } from '../services/authService';
import { socketService } from '../services/socketService';
import { DealListItem } from './DealListItem';
import { DealDetail } from './DealDetail';
import { MagnifyingGlassIcon } from './icons/Icons';
import { useI18n } from '../hooks/useI18n';

const DealListSkeleton: React.FC = () => (
    <div className="space-y-2">
        {[...Array(5)].map((_, i) => (
            <div key={i} className="w-full p-4 rounded-xl bg-white dark:bg-gray-900 animate-pulse">
                <div className="flex items-start gap-4">
                    <div className="h-14 w-14 rounded-lg bg-gray-200 dark:bg-gray-800 flex-shrink-0"></div>
                    <div className="flex-grow space-y-2">
                        <div className="h-5 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
                    </div>
                </div>
                <div className="mt-4 h-2 bg-gray-200 dark:bg-gray-800 rounded-full"></div>
            </div>
        ))}
    </div>
);

interface DealsMarketplaceProps {
    setActiveView: (view: ViewType) => void;
    initialDealId?: string | null;
}

export const DealsMarketplace: React.FC<DealsMarketplaceProps> = ({ setActiveView, initialDealId }) => {
  const [allDeals, setAllDeals] = useState<Deal[]>([]);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(initialDealId);
  const [selectedDeal, setSelectedDeal] = useState<Deal | null>(null);
  
  const [isListLoading, setIsListLoading] = useState(true);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('all');
  const [filterStage, setFilterStage] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  
  const { t } = useI18n();
  const currentUser = authService.getCurrentUser();
  const canCreateDeal = currentUser?.role === 'entrepreneur' || currentUser?.role === 'company';

  useEffect(() => {
    let isMounted = true;

    const fetchData = () => {
        api.fetchDeals()
          .then(deals => {
            if (!isMounted) return;
            setAllDeals(deals);
            if (deals.length > 0 && !selectedDealId) {
              setSelectedDealId(deals[0].id);
            }
          })
          .catch(err => {
            if (!isMounted) return;
            console.error("Failed to fetch deals list", err);
            setError(t('errorLoadDeals'));
          })
          .finally(() => {
            if (isMounted) setIsListLoading(false);
          });
    };
    
    fetchData();

    const handleDealsUpdate = (updatedDeals: Deal[]) => {
        if(isMounted) {
            setAllDeals(updatedDeals);
        }
    };
    socketService.on('deals-updated', handleDealsUpdate);

    return () => { 
        isMounted = false;
        socketService.off('deals-updated', handleDealsUpdate);
    };
  }, [selectedDealId, t]);

  useEffect(() => {
    if (!selectedDealId) {
      setSelectedDeal(null);
      return;
    }

    // Also update the detailed view if the deals list changes and the selected deal is in it
    const updatedSelectedDeal = allDeals.find(d => d.id === selectedDealId);
    if(updatedSelectedDeal && JSON.stringify(updatedSelectedDeal) !== JSON.stringify(selectedDeal)) {
      setSelectedDeal(updatedSelectedDeal);
    }

  }, [allDeals, selectedDealId, selectedDeal]);


  useEffect(() => {
    if (!selectedDealId) {
      setSelectedDeal(null);
      return;
    }

    setIsDetailLoading(true);
    setSelectedDeal(null);

    api.fetchDealById(selectedDealId)
      .then(deal => {
        setSelectedDeal(deal);
      })
      .catch(err => {
        console.error(`Failed to fetch deal ${selectedDealId}`, err);
        setError(t('errorLoadDealDetails'));
      })
      .finally(() => setIsDetailLoading(false));

  }, [selectedDealId]);

  const industries = useMemo(() => [...new Set(allDeals.map(d => d.industry))], [allDeals]);
  const stages = useMemo(() => [...new Set(allDeals.map(d => d.stage))], [allDeals]);

  const filteredAndSortedDeals = useMemo(() => {
    return allDeals
      .filter(deal => {
        const matchesQuery = deal.title.toLowerCase().includes(searchQuery.toLowerCase()) || deal.tagline.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesIndustry = filterIndustry === 'all' || deal.industry === filterIndustry;
        const matchesStage = filterStage === 'all' || deal.stage === filterStage;
        return matchesQuery && matchesIndustry && matchesStage;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'newest':
            return new Date(b.closingDate).getTime() - new Date(a.closingDate).getTime();
          case 'closing_soon':
            return new Date(a.closingDate).getTime() - new Date(b.closingDate).getTime();
          case 'highest_valuation':
            return b.valuation - a.valuation;
          case 'most_funded':
              return b.raisedAmount - a.raisedAmount;
          default:
            return 0;
        }
      });
  }, [allDeals, searchQuery, filterIndustry, filterStage, sortBy]);

  if (error) {
    return <div className="text-center p-10 text-red-500">{error}</div>;
  }

  return (
    <div>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('dealsMarketplace')}</h2>
            {canCreateDeal && (
                <button
                    onClick={() => setActiveView('createDeal')}
                    className="px-4 py-2 text-sm font-bold rounded-full bg-green-400 text-gray-950 hover:bg-green-500 transition-colors transform hover:scale-105"
                >
                    {t('createNewDeal')}
                </button>
            )}
        </div>
        <div className="flex flex-col lg:flex-row-reverse gap-8">
            <div className="w-full lg:w-7/12">
                <DealDetail deal={selectedDeal} isLoading={isDetailLoading} />
            </div>

            <div className="w-full lg:w-5/12">
                <div className="bg-gray-50 dark:bg-gray-900/50 rounded-2xl p-2 space-y-2">
                    <div className="p-2 space-y-2">
                         <div className="relative">
                            <MagnifyingGlassIcon className="absolute top-1/2 start-3 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="text"
                                placeholder={t('searchByName')}
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full py-2 ps-10 pe-4 text-sm focus:ring-green-400 focus:border-green-400"
                            />
                         </div>
                         <div className="grid grid-cols-2 gap-2">
                            <select value={filterIndustry} onChange={e => setFilterIndustry(e.target.value)} className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full py-2 px-3 text-sm focus:ring-green-400 focus:border-green-400">
                                <option value="all">{t('allIndustries')}</option>
                                {industries.map(i => <option key={i} value={i}>{i}</option>)}
                            </select>
                            <select value={filterStage} onChange={e => setFilterStage(e.target.value)} className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full py-2 px-3 text-sm focus:ring-green-400 focus:border-green-400">
                                <option value="all">{t('allStages')}</option>
                                {stages.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                         </div>
                         <div>
                             <label htmlFor="sort_by" className="text-xs font-semibold text-gray-500 dark:text-gray-400 px-2">{t('sortBy')}</label>
                             <select id="sort_by" value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full bg-transparent border-none text-sm font-bold focus:ring-0">
                                <option value="newest">{t('sortNewest')}</option>
                                <option value="closing_soon">{t('sortClosingSoon')}</option>
                                <option value="highest_valuation">{t('sortHighestValuation')}</option>
                                <option value="most_funded">{t('sortMostFunded')}</option>
                             </select>
                         </div>
                    </div>
                    <div className="h-96 lg:h-[calc(100vh-22rem)] overflow-y-auto">
                        {isListLoading ? (
                            <DealListSkeleton />
                        ) : (
                            <div className="space-y-2">
                            {filteredAndSortedDeals.map(deal => (
                                <DealListItem 
                                    key={deal.id} 
                                    deal={deal} 
                                    isSelected={deal.id === selectedDealId}
                                    onClick={() => setSelectedDealId(deal.id)}
                                />
                            ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};