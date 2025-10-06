import React, { useState } from 'react';
import type { VerificationTier } from '../types';
import { useSubmitVerification } from '../hooks/useVerification';
import { XMarkIcon, DocumentTextIcon } from './icons/Icons';
import { useI18n } from '../hooks/useI18n';

interface VerificationFormModalProps {
    tier: 'blue' | 'gold';
    onClose: () => void;
    onSuccess: () => void;
}

const FileInput: React.FC<{ label: string, required?: boolean, onChange: (file: File | null) => void }> = ({ label, required, onChange }) => {
    const [fileName, setFileName] = useState('');

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFileName(e.target.files[0].name);
            onChange(e.target.files[0]);
        } else {
            setFileName('');
            onChange(null);
        }
    };

    return (
        <div>
            <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <label className="w-full flex items-center gap-3 px-3 py-2 bg-bex-darker border border-gray-700 rounded-lg cursor-pointer hover:border-bex-accent">
                <DocumentTextIcon className="w-6 h-6 text-bex-gray" />
                <span className="text-sm text-bex-light-gray truncate">{fileName || 'اختر ملف...'}</span>
                <input type="file" className="hidden" onChange={handleFileChange} accept="image/*,.pdf" />
            </label>
        </div>
    );
};


export const VerificationFormModal: React.FC<VerificationFormModalProps> = ({ tier, onClose, onSuccess }) => {
    const [idDocument, setIdDocument] = useState<File | null>(null);
    const [businessLicense, setBusinessLicense] = useState<File | null>(null);
    const { mutate: submit, isPending } = useSubmitVerification();
    const { t } = useI18n();
    const tierName = t(tier === 'blue' ? 'tierBlue' : 'tierGold');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!idDocument || (tier === 'gold' && !businessLicense)) {
            alert("يرجى إرفاق جميع المستندات المطلوبة.");
            return;
        }

        submit({
            tier,
            documents: {
                id_document: idDocument,
                business_license: businessLicense,
            },
        }, {
            onSuccess: () => {
                onSuccess();
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-lg bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">{t('verificationFormTitle', { tier: tierName })}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                       <p className="text-bex-gray text-sm">{t('verificationFormDesc')}</p>
                       
                       <FileInput label={t('idDocument')} required onChange={setIdDocument} />

                       {tier === 'gold' && (
                           <FileInput label={t('businessLicense')} required onChange={setBusinessLicense} />
                       )}
                    </div>

                    <div className="flex justify-end p-4 border-t border-gray-800 space-x-2 space-x-reverse">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">
                            {t('cancel')}
                        </button>
                        <button type="submit" disabled={isPending} className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50">
                            {isPending ? t('submitting') : t('submitApplication')}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};