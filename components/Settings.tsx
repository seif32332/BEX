import React, { useState } from 'react';
import type { ViewType } from '../types';
import { UserIcon, BellIcon, BriefcaseIcon } from './icons/Icons';
import { authService } from '../services/authService';
import { VerificationBadge } from './VerificationBadge';
import { NotificationSettingsModal } from './NotificationSettingsModal';
import { useI18n } from '../hooks/useI18n';

interface SettingsProps {
    setActiveView: (view: ViewType) => void;
    navigateToProfile: (userId: string) => void;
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
        <div className="flex-grow text-center md:text-start">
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


export const Settings: React.FC<SettingsProps> = ({ setActiveView, navigateToProfile }) => {
    const currentUser = authService.getCurrentUser()!;
    const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
    const { t } = useI18n();

    return (
        <>
            {isNotificationModalOpen && <NotificationSettingsModal onClose={() => setIsNotificationModalOpen(false)} />}
            <div className="space-y-8">
                <h2 className="text-3xl font-bold">{t('settings')}</h2>
                <div className="space-y-6">
                    <SettingsCard
                        icon={<UserIcon className="w-8 h-8" />}
                        title={t('accountSettings')}
                        description={t('accountSettingsDesc')}
                        buttonText={t('manageAccount')}
                        onClick={() => navigateToProfile(currentUser.id)}
                    />
                    
                    <SettingsCard
                        icon={<BellIcon className="w-8 h-8" />}
                        title={t('notifications')}
                        description={t('notificationsSettingsDesc')}
                        buttonText={t('editNotifications')}
                        onClick={() => setIsNotificationModalOpen(true)}
                    />

                    <SettingsCard
                        icon={<BriefcaseIcon className="w-8 h-8" />}
                        title={t('accountVerification')}
                        description={t('accountVerificationDesc')}
                        buttonText={t('viewVerificationTiers')}
                        onClick={() => setActiveView('verification')}
                    >
                    {currentUser && currentUser.verificationTier !== 'none' && (
                            <div className="mt-2 flex items-center justify-center md:justify-start gap-2">
                            <p className="text-sm font-medium text-bex-gray-text dark:text-bex-gray">{t('yourCurrentStatus')}</p>
                            <VerificationBadge tier={currentUser.verificationTier} className="w-5 h-5" />
                            <p className="font-semibold capitalize">{currentUser.verificationTier}</p>
                            </div>
                    )}
                    </SettingsCard>

                </div>
            </div>
        </>
    );
}
