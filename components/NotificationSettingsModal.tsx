import React, { useState } from 'react';
import { XMarkIcon } from './icons/Icons';

interface NotificationSettingsModalProps {
    onClose: () => void;
}

const ToggleSwitch: React.FC<{ label: string; description: string }> = ({ label, description }) => {
    const [isOn, setIsOn] = useState(true);
    return (
        <div className="flex items-center justify-between py-3">
            <div>
                <h4 className="font-semibold">{label}</h4>
                <p className="text-sm text-bex-gray">{description}</p>
            </div>
            <button 
                onClick={() => setIsOn(!isOn)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isOn ? 'bg-bex-accent' : 'bg-gray-600'}`}
            >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isOn ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
        </div>
    );
};

export const NotificationSettingsModal: React.FC<NotificationSettingsModalProps> = ({ onClose }) => {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-lg bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">إعدادات الإشعارات</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="p-6 divide-y divide-gray-800">
                    <ToggleSwitch label="الإعجابات" description="عندما يعجب شخص ما بمنشورك." />
                    <ToggleSwitch label="التعليقات" description="عندما يعلق شخص ما على منشورك." />
                    <ToggleSwitch label="المتابعون الجدد" description="عندما يبدأ شخص ما بمتابعتك." />
                    <ToggleSwitch label="الرسائل الجديدة" description="عندما تستقبل رسالة جديدة." />
                    <ToggleSwitch label="صفقات جديدة" description="إشعارات حول الصفقات الجديدة في القطاعات التي تهمك." />
                </div>
                 <div className="p-4 border-t border-gray-800 text-right">
                    <button onClick={onClose} className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors">
                        حفظ
                    </button>
                </div>
            </div>
        </div>
    );
};