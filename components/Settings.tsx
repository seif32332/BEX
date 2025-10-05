import React from 'react';
import type { ViewType } from '../types';
import { UserIcon, BellIcon, BriefcaseIcon } from './icons/Icons';
import { authService } from '../services/authService';
import { VerificationBadge } from './VerificationBadge';

interface SettingsProps {
    setActiveView: (view: ViewType) => void;
}

const SettingsCard: React.FC<{
    title: string;
    description: string;
    icon: React.ReactNode;
    buttonText: string;
    onClick: () => void;
    children?: React.ReactNode;
}> = ({ title, description, icon, buttonText, onClick, children }) => (
    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-6 border border-gray-200 dark:border-gray-800/50 flex flex-col md:flex-row items-center gap-6">
        <div className="flex-shrink-0 w-16 h-16 flex items-center justify-center bg-bex-accent/10 text-bex-accent rounded-full">
            {icon}
        </div>
        <div className="flex-grow text-center md:text-right">
            <h3 className="text-xl font-bold">{title}</h3>
            <p className="text-bex-gray-text dark:text-bex-gray mt-1">{description}</p>
            {children}
        </div>
        <button 
            onClick={onClick}
            className="mt-4 md:mt-0 px-5 py-2 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-all duration-200 transform hover:scale-105 whitespace-nowrap"
        >
            {buttonText}
        </button>
    </div>
);


export const Settings: React.FC<SettingsProps> = ({ setActiveView }) => {
    const currentUser = authService.getCurrentUser();

    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold">الإعدادات</h2>
            <div className="space-y-6">
                <SettingsCard
                    icon={<UserIcon className="w-8 h-8" />}
                    title="إعدادات الحساب"
                    description="تعديل معلوماتك الشخصية، كلمة المرور، والبريد الإلكتروني."
                    buttonText="إدارة الحساب"
                    onClick={() => { /* Navigate to account settings */ }}
                />
                
                <SettingsCard
                    icon={<BellIcon className="w-8 h-8" />}
                    title="الإشعارات"
                    description="التحكم في الإشعارات التي تصلك عبر البريد الإلكتروني والمنصة."
                    buttonText="تعديل الإشعارات"
                    onClick={() => { /* Navigate to notifications */ }}
                />

                <SettingsCard
                    icon={<BriefcaseIcon className="w-8 h-8" />}
                    title="توثيق الحساب"
                    description="عزز مصداقيتك واحصل على شارة التحقق لزيادة ظهورك وفرصك."
                    buttonText="عرض مستويات التوثيق"
                    onClick={() => setActiveView('verification')}
                >
                   {currentUser && currentUser.verificationTier !== 'none' && (
                        <div className="mt-2 flex items-center justify-center md:justify-start gap-2">
                           <p className="text-sm font-medium text-bex-gray-text dark:text-bex-gray">حالتك الحالية:</p>
                           <VerificationBadge tier={currentUser.verificationTier} className="w-5 h-5" />
                           <p className="font-semibold capitalize">{currentUser.verificationTier}</p>
                        </div>
                   )}
                </SettingsCard>

            </div>
        </div>
    );
}