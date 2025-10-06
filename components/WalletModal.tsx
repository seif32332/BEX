import React, { useState } from 'react';
import { useUpdateWalletBalance } from '../hooks/useMutations';
import { authService } from '../services/authService';
import { XMarkIcon } from './icons/Icons';

interface WalletModalProps {
    type: 'deposit' | 'withdraw';
    onClose: () => void;
}

export const WalletModal: React.FC<WalletModalProps> = ({ type, onClose }) => {
    const [amount, setAmount] = useState('');
    const [error, setError] = useState<string | null>(null);
    const { mutate: updateBalance, isPending } = useUpdateWalletBalance();
    const currentUserId = authService.getCurrentUserId();

    const title = type === 'deposit' ? 'إيداع رصيد' : 'سحب رصيد';
    const buttonText = type === 'deposit' ? 'تأكيد الإيداع' : 'تأكيد السحب';

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        const numericAmount = parseFloat(amount);
        
        if (!currentUserId || isNaN(numericAmount) || numericAmount <= 0) {
            setError("الرجاء إدخال مبلغ صحيح.");
            return;
        }

        updateBalance({
            userId: currentUserId,
            amount: numericAmount,
            type
        }, {
            onSuccess: () => {
                onClose();
            },
            onError: (err) => {
                setError(err.message || 'حدث خطأ ما.');
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-md bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">{title}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4">
                        <p className="text-sm text-bex-gray">أدخل المبلغ الذي ترغب في {type === 'deposit' ? 'إيداعه' : 'سحبه'}.</p>
                        <div>
                            <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">المبلغ (بالريال السعودي)</label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="0.00"
                                className="block w-full rounded-lg bg-bex-darker border border-gray-700 py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
                                autoFocus
                            />
                        </div>
                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                    </div>

                    <div className="flex justify-end p-4 border-t border-gray-800 space-x-2 space-x-reverse">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">
                            إلغاء
                        </button>
                        <button 
                            type="submit"
                            disabled={isPending}
                            className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50">
                            {isPending ? 'جاري المعالجة...' : buttonText}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};