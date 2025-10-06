import React, { useState } from 'react';
import { XMarkIcon, LinkIcon } from './icons/Icons';

interface ShareModalProps {
    postUrl: string;
    onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ postUrl, onClose }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(postUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-md bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">مشاركة المنشور</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-bex-gray">شارك هذا المنشور مع شبكتك.</p>
                    <div className="flex items-center gap-2 p-2 bg-bex-darker rounded-lg border border-gray-700">
                        <LinkIcon className="w-5 h-5 text-bex-gray" />
                        <input 
                            type="text" 
                            value={postUrl} 
                            readOnly 
                            className="flex-grow bg-transparent text-sm text-bex-light-gray focus:outline-none"
                        />
                        <button onClick={handleCopy} className="px-4 py-1.5 text-sm font-bold rounded-md bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors">
                            {copied ? 'تم النسخ!' : 'نسخ'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
