import React from 'react';
import { useI18n } from '../../hooks/useI18n';

interface ProfileTabProps {
    label: string;
    isActive: boolean;
    onClick: () => void;
}

const Tab: React.FC<ProfileTabProps> = ({label, isActive, onClick}) => (
    <button onClick={onClick} className={`flex-grow py-3 text-center font-semibold border-b-2 transition-colors ${isActive ? 'text-bex-accent border-bex-accent' : 'text-bex-gray-text dark:text-bex-gray border-transparent hover:border-gray-300 dark:hover:border-bex-gray'}`}>
        {label}
    </button>
);


interface ProfileTabsProps {
    tabs: string[]; // now tab keys
    activeTab: string;
    setActiveTab: (tab: string) => void;
}

export const ProfileTabs: React.FC<ProfileTabsProps> = ({ tabs, activeTab, setActiveTab }) => {
    const { t } = useI18n();
    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-t-2xl border-b border-gray-200 dark:border-gray-800 flex mt-6">
            {tabs.map(tabKey => (
                 <Tab 
                    key={tabKey} 
                    label={t(tabKey as any)} 
                    isActive={activeTab === tabKey} 
                    onClick={() => setActiveTab(tabKey)} 
                 />
            ))}
        </div>
    )
}
