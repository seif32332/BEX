import React, { useState } from 'react';
import { useI18n } from '../../hooks/useI18n';
import { XMarkIcon } from '../icons/Icons';

interface RejectModalProps {
    onClose: () => void;
    onSubmit: (reason: string) => void;
}

export const RejectModal: React.FC<RejectModalProps> = ({ onClose, onSubmit }) => {
    const [reason, setReason] = useState('');
    const { t } = useI18n();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (reason.trim()) {
            onSubmit(reason.trim());
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-md bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">{t('reject')}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4">
                        <label htmlFor="rejectionReason" className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray">
                            {t('reasonForRejection')}
                        </label>
                        <textarea
                            id="rejectionReason"
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                            rows={4}
                            className="block w-full rounded-lg bg-bex-darker border border-gray-700 py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
                            required
                            autoFocus
                        />
                    </div>

                    <div className="flex justify-end p-4 border-t border-gray-800 space-x-2 space-x-reverse">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">
                            {t('cancel')}
                        </button>
                        <button type="submit" className="px-5 py-2 text-sm font-bold rounded-full bg-red-500 hover:bg-red-600 text-white transition-colors">
                            {t('submitRejection')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};