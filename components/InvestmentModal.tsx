import React, { useState } from 'react';
import type { Deal } from '../types';
import { useWallet } from '../hooks/useWallet';
import { useInvestInDeal } from '../hooks/useMutations';
import { XMarkIcon } from './icons/Icons';

interface InvestmentModalProps {
    deal: Deal;
    onClose: () => void;
}

export const InvestmentModal: React.FC<InvestmentModalProps> = ({ deal, onClose }) => {
    const [amount, setAmount] = useState('');
    const [error, setError] = useState<string | null>(null);
    const { wallet, isLoading: isWalletLoading } = useWallet();
    const { mutate: invest, isPending } = useInvestInDeal();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const numericAmount = parseFloat(amount);

        if (isNaN(numericAmount) || numericAmount <= 0) {
            setError("الرجاء إدخال مبلغ صحيح.");
            return;
        }
        if (numericAmount < deal.minInvestment) {
            setError(`الحد الأدنى للاستثمار هو ${deal.minInvestment.toLocaleString()} ريال.`);
            return;
        }
        if (wallet && numericAmount > wallet.balance) {
            setError("رصيدك الحالي غير كافٍ لإتمام هذه العملية.");
            return;
        }

        invest({ dealId: deal.id, amount: numericAmount }, {
            onSuccess: () => {
                alert("تم استثمارك بنجاح!");
                onClose();
            },
            onError: (err) => {
                setError(err.message || 'حدث خطأ ما.');
            }
        });
    };

    const setMaxAmount = () => {
        if (wallet) {
            setAmount(String(wallet.balance));
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-md bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">الاستثمار في {deal.title}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4">
                        <div className="bg-bex-darker p-3 rounded-lg text-center">
                            <p className="text-sm text-bex-gray">رصيدك الحالي</p>
                            <p className="text-2xl font-bold">{isWalletLoading ? '...' : wallet?.balance.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-bex-gray mb-1">مبلغ الاستثمار (بالريال)</label>
                            <div className="relative">
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder={`الحد الأدنى: ${deal.minInvestment.toLocaleString()}`}
                                    className="block w-full rounded-lg bg-bex-darker border border-gray-700 py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
                                    autoFocus
                                />
                                <button type="button" onClick={setMaxAmount} className="absolute left-2 top-1/2 -translate-y-1/2 text-xs font-bold text-bex-accent hover:underline">
                                    استخدام الحد الأقصى
                                </button>
                            </div>
                        </div>

                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

                        <div className="text-xs text-bex-gray text-center pt-2">
                           بالنقر على "تأكيد الاستثمار"، فإنك توافق على الشروط والأحكام. هذا الاستثمار يحمل مخاطر عالية.
                        </div>
                    </div>

                    <div className="flex justify-end p-4 border-t border-gray-800 space-x-2 space-x-reverse">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">
                            إلغاء
                        </button>
                        <button 
                            type="submit"
                            disabled={isPending || isWalletLoading}
                            className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50">
                            {isPending ? 'جاري التنفيذ...' : 'تأكيد الاستثمار'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};