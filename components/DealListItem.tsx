import React from 'react';
import type { Deal } from '../types';
import { ShieldCheckIcon } from './icons/Icons';
import { useI18n } from '../hooks/useI18n';

interface DealListItemProps {
  deal: Deal;
  isSelected: boolean;
  onClick: () => void;
}

export const DealListItem: React.FC<DealListItemProps> = ({ deal, isSelected, onClick }) => {
  const fundingPercentage = (deal.raisedAmount / deal.fundingGoal) * 100;
  const { t } = useI18n();
  const formatCurrency = (value: number) => new Intl.NumberFormat('ar-SA', { style: 'currency', currency: 'SAR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(value);

  return (
    <button
      onClick={onClick}
      className={`w-full text-start p-4 rounded-xl border transition-all duration-200 ${isSelected ? 'border-green-400 bg-white dark:bg-gray-900 shadow-lg' : 'border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900/50 hover:bg-gray-50 dark:hover:bg-gray-800/60'}`}
    >
      <div className="flex items-center gap-4">
        <img src={deal.companyLogoUrl} alt={deal.title} className="h-14 w-14 rounded-lg bg-white p-1 object-contain flex-shrink-0" />
        <div className="flex-grow overflow-hidden">
          <div className="flex items-center gap-2">
            <h3 className="font-bold text-gray-900 dark:text-gray-100 truncate">{deal.title}</h3>
            {deal.isVerified && <span title={t('verifiedDeal')}><ShieldCheckIcon className="w-4 h-4 text-green-400 flex-shrink-0"/></span>}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{deal.tagline}</p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        <div className="grid grid-cols-3 gap-2 text-center">
            <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t('valuation')}</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(deal.valuation)}</p>
            </div>
            <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t('minimum')}</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(deal.minInvestment)}</p>
            </div>
            <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">{t('fundingStage')}</p>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">{deal.stage}</p>
            </div>
        </div>
        <div>
          <div className="flex justify-between items-center text-xs font-semibold mb-1">
            <span className="text-green-500">{t('raised')} {formatCurrency(deal.raisedAmount)}</span>
            <span className="text-gray-500 dark:text-gray-400">{fundingPercentage.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
            <div className="bg-green-400 h-2 rounded-full" style={{ width: `${fundingPercentage}%` }}></div>
          </div>
        </div>
      </div>
    </button>
  );
};