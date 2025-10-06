import React, { useState } from 'react';
import { useWallet } from '../hooks/useWallet';
import { WalletIcon } from './icons/Icons';
import { WalletModal } from './WalletModal';

export const WalletCard: React.FC = () => {
    const { wallet, isLoading } = useWallet();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalType, setModalType] = useState<'deposit' | 'withdraw'>('deposit');

    const handleOpenModal = (type: 'deposit' | 'withdraw') => {
        setModalType(type);
        setIsModalOpen(true);
    };

    if (isLoading) {
        return (
            <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-4 border border-gray-200 dark:border-gray-800/50 animate-pulse">
                <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-1/3 mb-3"></div>
                <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
            </div>
        )
    }

    return (
        <>
            {isModalOpen && (
                <WalletModal
                    type={modalType}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
            <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-4 border border-gray-200 dark:border-gray-800/50">
                <div className="flex items-center gap-2 mb-2">
                    <WalletIcon className="w-5 h-5 text-bex-gray" />
                    <h3 className="font-semibold text-bex-gray-text dark:text-bex-gray">رصيدك الحالي</h3>
                </div>
                <p className="text-3xl font-bold text-bex-dark-text dark:text-bex-light-gray">
                    {wallet?.balance.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR' })}
                </p>
                <div className="flex gap-2 mt-4">
                    <button 
                        onClick={() => handleOpenModal('deposit')}
                        className="flex-1 py-2 text-sm font-semibold rounded-lg bg-bex-accent/10 text-bex-accent hover:bg-bex-accent/20 transition-colors">
                        إيداع
                    </button>
                    <button 
                        onClick={() => handleOpenModal('withdraw')}
                        className="flex-1 py-2 text-sm font-semibold rounded-lg bg-gray-500/10 text-bex-gray hover:bg-gray-500/20 transition-colors">
                        سحب
                    </button>
                </div>
            </div>
        </>
    );
};