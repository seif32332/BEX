import React, { useState } from 'react';
import type { VerificationTier } from '../types';
import { useWallet } from '../hooks/useWallet';
import { useSubscribeToTier } from '../hooks/useMutations';
import { XMarkIcon } from './icons/Icons';
import { VerificationBadge } from './VerificationBadge';
import { VERIFICATION_PRICES } from '../constants';

interface SubscriptionModalProps {
    tier: 'blue' | 'gold';
    onClose: () => void;
}

export const SubscriptionModal: React.FC<SubscriptionModalProps> = ({ tier, onClose }) => {
    const [error, setError] = useState<string | null>(null);
    const { wallet, isLoading: isWalletLoading } = useWallet();
    const { mutate: subscribe, isPending } = useSubscribeToTier();

    const price = VERIFICATION_PRICES[tier];
    const tierName = tier === 'blue' ? 'الزرقاء' : 'الذهبية';

    const handleConfirm = () => {
        setError(null);
        if (wallet && wallet.balance < price) {
            setError("رصيدك الحالي غير كافٍ لإتمام هذه العملية.");
            return;
        }

        subscribe(tier, {
            onSuccess: () => {
                alert(`تهانينا! لقد اشتركت في الشارة ${tierName} بنجاح.`);
                onClose();
            },
            onError: (err) => {
                setError(err.message || 'حدث خطأ ما أثناء محاولة الاشتراك.');
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-md bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">تأكيد الاشتراك</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="p-6 text-center space-y-4">
                    <p>أنت على وشك الاشتراك في باقة التوثيق:</p>
                    <div className="inline-flex items-center gap-2 bg-bex-darker p-3 rounded-lg">
                        <VerificationBadge tier={tier} className="w-8 h-8"/>
                        <span className="text-2xl font-bold">الشارة {tierName}</span>
                    </div>

                    <div className="bg-bex-darker p-3 rounded-lg">
                        <p className="text-sm text-bex-gray">المبلغ المطلوب</p>
                        <p className="text-2xl font-bold text-bex-accent">{price.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}</p>
                    </div>

                    <div className="bg-bex-darker p-3 rounded-lg">
                        <p className="text-sm text-bex-gray">رصيدك الحالي</p>
                        <p className={`text-2xl font-bold ${wallet && wallet.balance < price ? 'text-red-500' : 'text-white'}`}>
                            {isWalletLoading ? '...' : wallet?.balance.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}
                        </p>
                    </div>

                    {error && <p className="text-sm text-red-500">{error}</p>}
                </div>

                <div className="p-4 border-t border-gray-800">
                    <button 
                        onClick={handleConfirm}
                        disabled={isPending || isWalletLoading || (wallet?.balance ?? 0) < price}
                        className="w-full py-3 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                        {isPending ? 'جاري التنفيذ...' : 'تأكيد ودفع'}
                    </button>
                </div>
            </div>
        </div>
    );
};