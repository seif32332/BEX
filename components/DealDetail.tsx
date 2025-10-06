import React, { useState } from 'react';
import type { Deal } from '../types';
import { DocumentTextIcon, ShieldCheckIcon, CalendarDaysIcon, UserGroupIcon } from './icons/Icons';
import { InvestmentModal } from './InvestmentModal';
import { authService } from '../services/authService';
import { useI18n } from '../hooks/useI18n';

const MetricCard: React.FC<{ label: string; value: string | React.ReactNode }> = ({ label, value }) => (
    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 flex-1">
        <p className="text-sm text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{value}</p>
    </div>
);

const DealStatusBadge: React.FC<{ status: Deal['status'], className?: string }> = ({ status, className = '' }) => {
    const { t } = useI18n();
    const statusMap = {
        live: { text: t('dealStatusLive'), color: 'bg-green-500/10 text-green-500 border-green-500/20' },
        closing_soon: { text: t('dealStatusClosingSoon'), color: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' },
        fully_funded: { text: t('dealStatusFullyFunded'), color: 'bg-gray-500/10 text-gray-500 border-gray-500/20' },
    };
    const { text, color } = statusMap[status];
    return (
      <div className={`px-3 py-1 text-xs font-bold rounded-full border ${color} ${className}`}>
        {text}
      </div>
    );
};


const DealDetailSkeleton: React.FC = () => (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 animate-pulse overflow-hidden">
        <div className="h-48 bg-gray-200 dark:bg-gray-800"></div>
        <div className="p-6 space-y-6">
            <div className="flex items-center gap-4">
                <div className="h-20 w-20 rounded-xl bg-gray-200 dark:bg-gray-800"></div>
                <div className="flex-1 space-y-2">
                    <div className="h-7 bg-gray-200 dark:bg-gray-800 rounded w-3/4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-1/2"></div>
                </div>
            </div>
            <div className="space-y-2">
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-full"></div>
                <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded w-5/6"></div>
            </div>
            <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded-lg w-1/3"></div>
            <div className="h-40 bg-gray-200 dark:bg-gray-800 rounded-lg"></div>
        </div>
    </div>
);

export const DealDetail: React.FC<{ deal: Deal | null; isLoading: boolean }> = ({ deal, isLoading }) => {
    const [isInvestmentModalOpen, setIsInvestmentModalOpen] = useState(false);
    const currentUser = authService.getCurrentUser();
    const canInvest = currentUser?.role === 'investor';
    const { t } = useI18n();
    
    if (isLoading) {
        return <DealDetailSkeleton />;
    }
    
    if (!deal) {
        return (
            <div className="h-full flex flex-col items-center justify-center bg-white dark:bg-gray-900 rounded-2xl p-6 border border-gray-200 dark:border-gray-800">
                <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{t('selectDealToView')}</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">{t('browseDealsInList')}</p>
            </div>
        );
    }
    
    const fundingPercentage = (deal.raisedAmount / deal.fundingGoal) * 100;
    const isInvestButtonDisabled = deal.status === 'fully_funded' || deal.status === 'closing_soon' || !canInvest;
    const investButtonTooltip = !canInvest ? 'الاستثمار متاح للمستثمرين فقط' : deal.status === 'fully_funded' ? 'اكتمل تمويل هذه الفرصة' : '';

    return (
        <>
        {isInvestmentModalOpen && (
            <InvestmentModal
                deal={deal}
                onClose={() => setIsInvestmentModalOpen(false)}
            />
        )}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            {/* Cover Image */}
            <div className="h-48 bg-gray-700 relative">
                <img src={deal.coverImageUrl} alt={`${deal.title} cover`} className="w-full h-full object-cover" />
                <div className="absolute top-4 right-4 flex items-center gap-2">
                   {deal.isVerified && <div className="flex items-center gap-1.5 bg-black/50 text-white text-xs font-semibold px-2 py-1 rounded-full backdrop-blur-sm"><ShieldCheckIcon className="w-4 h-4 text-green-400"/> {t('verified')}</div>}
                   <DealStatusBadge status={deal.status} />
                </div>
            </div>
            
            <div className="p-6 space-y-6">
                {/* Header */}
                <div className="flex items-start gap-4">
                    <img src={deal.companyLogoUrl} alt={deal.title} className="h-20 w-20 rounded-xl bg-white p-1 object-contain flex-shrink-0 -mt-16 border-4 border-white dark:border-gray-900"/>
                    <div className="flex-grow pt-6">
                        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{deal.title}</h2>
                        <p className="text-gray-500 dark:text-gray-400">{deal.tagline}</p>
                    </div>
                </div>

                {/* Funding Progress */}
                <div>
                     <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                        <div className="bg-green-400 h-3 rounded-full transition-all duration-500" style={{ width: `${fundingPercentage}%` }}></div>
                    </div>
                     <p className="text-center mt-2 text-sm font-semibold">
                        <span className="text-green-500">${deal.raisedAmount.toLocaleString()}</span>
                        <span className="text-gray-500 dark:text-gray-400"> / ${deal.fundingGoal.toLocaleString()}</span>
                    </p>
                </div>

                {/* Key Metrics */}
                <div className="flex flex-col md:flex-row gap-4">
                    <MetricCard label={t('valuation')} value={`$${(deal.valuation / 1_000_000).toFixed(1)}M`} />
                    <MetricCard label={t('minimum')} value={`$${deal.minInvestment.toLocaleString()}`} />
                    <MetricCard label={t('securityType')} value={deal.securityType} />
                </div>

                 {/* Meta Info */}
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-gray-500 dark:text-gray-400 p-2 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <div className="flex items-center gap-1.5"><CalendarDaysIcon className="w-4 h-4" /><span>{t('closesOn')} <strong>{new Date(deal.closingDate).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' })}</strong></span></div>
                    <div className="flex items-center gap-1.5"><UserGroupIcon className="w-4 h-4" /><span><strong>{deal.interestedCount}</strong> {t('interestedInvestors')}</span></div>
                </div>

                {/* Lead Investor */}
                {deal.leadInvestor && (
                    <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-4 flex items-center gap-3">
                        <img src={deal.leadInvestor.avatarUrl} alt={deal.leadInvestor.name} className="h-12 w-12 rounded-full"/>
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{t('leadInvestor')}</p>
                            <p className="font-bold text-gray-900 dark:text-gray-100">{deal.leadInvestor.name}</p>
                        </div>
                    </div>
                )}

                {/* Summary & Highlights */}
                <div>
                    <h4 className="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100">{t('investmentSummary')}</h4>
                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">{deal.summary}</p>
                </div>
                 <div>
                    <h4 className="text-lg font-bold mb-2 text-gray-900 dark:text-gray-100">{t('highlights')}</h4>
                    <ul className="space-y-2 list-inside text-sm text-gray-700 dark:text-gray-300">
                        {deal.highlights.map((h, i) => <li key={i} className="flex items-start gap-2"><span className="text-green-400 mt-1">✓</span><span>{h}</span></li>)}
                    </ul>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <a href={deal.deckUrl} target="_blank" rel="noopener noreferrer" className="flex-1 text-center px-6 py-3 text-sm font-bold rounded-full border-2 border-gray-300 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200 flex items-center justify-center gap-2">
                        <DocumentTextIcon className="w-5 h-5"/>
                        <span>{t('viewPitchDeck')}</span>
                    </a>
                    <button 
                        onClick={() => setIsInvestmentModalOpen(true)}
                        disabled={isInvestButtonDisabled}
                        title={investButtonTooltip}
                        className="flex-1 px-6 py-3 text-sm font-bold rounded-full bg-green-400 text-gray-950 hover:bg-green-500 transition-colors transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed">
                        {t('investNow')}
                    </button>
                </div>
            </div>
        </div>
        </>
    );
};