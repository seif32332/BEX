import React, { useState } from 'react';
import type { ViewType } from '../types';
import { useVerificationStatus } from '../hooks/useVerification';
import { VerificationBadge } from './VerificationBadge';
import { CheckBadgeIcon } from './icons/Icons';
import { authService } from '../services/authService';
import { SubscriptionModal } from './SubscriptionModal';
import { VerificationFormModal } from './VerificationFormModal';
import { useI18n } from '../hooks/useI18n';

interface VerificationProps {
    setActiveView: (view: ViewType) => void;
}

const TierCard: React.FC<{
    tier: 'blue' | 'gold' | 'black';
    titleKey: 'tierBlue' | 'tierGold' | 'tierBlack';
    description: string;
    features: string[];
    onApply?: () => void;
    onSubscribe?: () => void;
    isAppliedFor?: boolean;
    isCurrentUserTier?: boolean;
    isApproved?: boolean;
    isRejected?: boolean;
}> = ({ tier, titleKey, description, features, onApply, onSubscribe, isAppliedFor, isCurrentUserTier, isApproved, isRejected }) => {
    const { t } = useI18n();
    const title = t(titleKey);

    const tierClasses = {
        blue: {
            bg: 'bg-blue-500/10 dark:bg-blue-500/20',
            border: 'border-blue-500',
            text: 'text-blue-500',
            button: 'bg-blue-500 hover:bg-blue-600 text-white',
        },
        gold: {
            bg: 'bg-bex-accent/10 dark:bg-bex-accent/20',
            border: 'border-bex-accent',
            text: 'text-bex-accent',
            button: 'bg-bex-accent hover:bg-bex-accent-hover text-bex-darker',
        },
        black: {
            bg: 'bg-gray-800/10 dark:bg-gray-500/20',
            border: 'border-gray-500',
            text: 'text-gray-800 dark:text-gray-300',
            button: 'bg-gray-800 dark:bg-gray-600 cursor-not-allowed text-white/80',
        }
    };

    const styles = tierClasses[tier];

    const getButton = () => {
        if (isCurrentUserTier) {
             return <p className="text-center font-bold py-2 rounded-lg bg-green-500/20 text-green-500">{t('yourCurrentTier')}</p>;
        }
        if (isApproved) {
            return <button onClick={onSubscribe} className={`w-full py-2.5 font-bold rounded-lg transition-colors ${styles.button}`}>{t('payToActivate')}</button>
        }
         if (isRejected) {
            return <p className="text-center font-bold py-2 rounded-lg bg-red-500/20 text-red-500">{t('requestRejected')}</p>
        }
        if (isAppliedFor) {
            return <button disabled className={`w-full py-2.5 font-bold rounded-lg transition-colors ${styles.button} opacity-50 cursor-wait`}>{t('applicationPending')}</button>
        }
        if (onApply) {
            return <button onClick={onApply} className={`w-full py-2.5 font-bold rounded-lg transition-colors ${styles.button}`}>{t('applyForTier', { tier: title })}</button>
        }
        return <button disabled className={`w-full py-2.5 font-bold rounded-lg ${styles.button}`}>{t('invitationOnly')}</button>
    };

    return (
        <div className={`rounded-2xl p-6 border-2 transition-all duration-300 flex flex-col ${isCurrentUserTier ? styles.border : 'border-gray-200 dark:border-gray-800/50'} ${styles.bg}`}>
            <div className="flex items-center gap-3">
                <VerificationBadge tier={tier} className="w-8 h-8"/>
                <h3 className={`text-2xl font-bold ${styles.text}`}>{title}</h3>
            </div>
            <p className="text-bex-gray-text dark:text-bex-gray mt-2 flex-grow">{description}</p>
            <ul className="my-4 space-y-2 text-sm">
                {features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2">
                        <CheckBadgeIcon className={`w-5 h-5 flex-shrink-0 ${styles.text}`} />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-auto pt-4">
                {getButton()}
            </div>
        </div>
    );
};

export const Verification: React.FC<VerificationProps> = ({ setActiveView }) => {
    const { data: request, isLoading, error, refetch } = useVerificationStatus();
    const [subscriptionTier, setSubscriptionTier] = useState<'blue' | 'gold' | null>(null);
    const [formTier, setFormTier] = useState<'blue' | 'gold' | null>(null);
    const currentUser = authService.getCurrentUser();
    const { t } = useI18n();
    
    if (isLoading) {
        return <div className="text-center p-10">{t('loadingVerificationStatus')}</div>
    }

    if (error) {
        return <div className="text-center p-10 text-red-500">{error}</div>
    }
    
    const isPendingOnBlue = request?.tier === 'blue' && request.status === 'pending';
    const isPendingOnGold = request?.tier === 'gold' && request.status === 'pending';
    const isApprovedForBlue = request?.tier === 'blue' && request.status === 'approved';
    const isApprovedForGold = request?.tier === 'gold' && request.status === 'approved';
    const isRejectedForBlue = request?.tier === 'blue' && request.status === 'rejected';
    const isRejectedForGold = request?.tier === 'gold' && request.status === 'rejected';

    return (
        <>
            {subscriptionTier && (
                <SubscriptionModal
                    tier={subscriptionTier}
                    onClose={() => setSubscriptionTier(null)}
                />
            )}
            {formTier && (
                <VerificationFormModal
                    tier={formTier}
                    onClose={() => setFormTier(null)}
                    onSuccess={() => {
                        refetch();
                        setFormTier(null);
                    }}
                />
            )}
            <div className="space-y-8">
                <h2 className="text-3xl font-bold">{t('accountVerification')}</h2>
                <p className="text-bex-gray-text dark:text-bex-gray">{t('verificationChooseTier')}</p>

                {request && request.status === 'pending' && (
                    <div className="text-center bg-bex-light dark:bg-bex-dark rounded-2xl p-6 border border-yellow-500/20">
                        <h2 className="text-2xl font-bold text-yellow-500">{t('requestUnderReview')}</h2>
                        <p className="text-bex-gray-text dark:text-bex-gray mt-2">{t('requestUnderReviewDesc', { tier: t(request.tier === 'blue' ? 'tierBlue' : 'tierGold') })}</p>
                    </div>
                )}


                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                    <TierCard 
                        tier="blue"
                        titleKey="tierBlue"
                        description="للأفراد المحترفين والمبدعين."
                        features={['شارة تحقق زرقاء', 'أولوية في الظهور', 'أدوات تحليل أساسية']}
                        onApply={() => setFormTier('blue')}
                        onSubscribe={() => setSubscriptionTier('blue')}
                        isCurrentUserTier={currentUser?.verificationTier === 'blue'}
                        isAppliedFor={isPendingOnBlue}
                        isApproved={isApprovedForBlue}
                        isRejected={isRejectedForBlue}
                    />
                    <TierCard 
                        tier="gold"
                        titleKey="tierGold"
                        description="للشركات والمؤسسات الرسمية."
                        features={['شارة تحقق ذهبية', 'صفحات شركة موسعة', 'أولوية بحث وترتيب أعلى']}
                        onApply={() => setFormTier('gold')}
                        onSubscribe={() => setSubscriptionTier('gold')}
                        isCurrentUserTier={currentUser?.verificationTier === 'gold'}
                        isAppliedFor={isPendingOnGold}
                        isApproved={isApprovedForGold}
                        isRejected={isRejectedForGold}
                    />
                    <TierCard 
                        tier="black"
                        titleKey="tierBlack"
                        description="للنخبة والمؤثرين وكبار المستثمرين."
                        features={['شارة تحقق سوداء فاخرة', 'ظهور معزز (Boost)', 'دعوات حصرية للفعاليات']}
                        isCurrentUserTier={currentUser?.verificationTier === 'black'}
                    />
                </div>
            </div>
        </>
    );
};