import React, { useState, useEffect } from 'react';
import type { ViewType, AdminDashboardStats } from '../types';
import { api } from '../services/api';
import { useI18n } from '../hooks/useI18n';
import { BriefcaseIcon, BuildingOfficeIcon, HomeIcon, ShieldCheckIcon } from './icons/Icons';
import { DashboardView } from './admin/DashboardView';
import { ApprovalQueue } from './admin/ApprovalQueue';

type AdminView = 'dashboard' | 'verifications' | 'deals' | 'jobs';

interface AdminSidebarProps {
    activeView: AdminView;
    setActiveView: (view: AdminView) => void;
    stats: AdminDashboardStats | null;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ activeView, setActiveView, stats }) => {
    const { t } = useI18n();
    const navItems = [
        { id: 'dashboard', label: t('dashboard'), icon: <HomeIcon className="w-5 h-5" />, count: 0 },
        { id: 'verifications', label: t('pendingVerifications'), icon: <ShieldCheckIcon className="w-5 h-5" />, count: stats?.pendingVerifications ?? 0 },
        { id: 'deals', label: t('pendingDeals'), icon: <BriefcaseIcon className="w-5 h-5" />, count: stats?.pendingDeals ?? 0 },
        { id: 'jobs', label: t('pendingJobs'), icon: <BuildingOfficeIcon className="w-5 h-5" />, count: stats?.pendingJobs ?? 0 },
    ];

    return (
        <aside className="w-64 flex-shrink-0 bg-bex-light dark:bg-bex-dark border-r border-gray-200 dark:border-gray-800/50 h-screen sticky top-16">
            <div className="p-4">
                <h2 className="text-xl font-bold mb-4">{t('adminPanel')}</h2>
                <nav className="space-y-2">
                    {navItems.map(item => (
                        <button 
                            key={item.id} 
                            onClick={() => setActiveView(item.id as AdminView)}
                            className={`w-full flex justify-between items-center px-3 py-2.5 text-sm font-semibold rounded-lg text-right transition-colors ${activeView === item.id ? 'bg-bex-accent/10 text-bex-accent' : 'hover:bg-gray-100 dark:hover:bg-gray-800/50'}`}
                        >
                            <div className="flex items-center gap-3">
                                {item.icon}
                                <span>{item.label}</span>
                            </div>
                            {item.count > 0 && <span className="px-2 py-0.5 text-xs rounded-full bg-bex-accent text-bex-darker">{item.count}</span>}
                        </button>
                    ))}
                </nav>
            </div>
        </aside>
    );
};

interface AdminProps {
    setActiveView: (view: ViewType) => void;
}


export const Admin: React.FC<AdminProps> = ({ setActiveView }) => {
    const [adminView, setAdminView] = useState<AdminView>('dashboard');
    const [stats, setStats] = useState<AdminDashboardStats | null>(null);
    const [key, setKey] = useState(0); // Used to force re-fetch in queues

    useEffect(() => {
        api.fetchAdminDashboardStats().then(setStats);
    }, [key]);

    const handleItemAction = () => {
        // When an item is approved/rejected, refresh stats and the current queue
        setKey(prev => prev + 1);
    };

    const renderView = () => {
        switch (adminView) {
            case 'verifications':
                return <ApprovalQueue key={`v-${key}`} type="verification" onAction={handleItemAction} setActiveView={setActiveView} />;
            case 'deals':
                return <ApprovalQueue key={`d-${key}`} type="deal" onAction={handleItemAction} setActiveView={setActiveView} />;
            case 'jobs':
                return <ApprovalQueue key={`j-${key}`} type="job" onAction={handleItemAction} setActiveView={setActiveView} />;
            case 'dashboard':
            default:
                return <DashboardView />;
        }
    };

    return (
        <div className="flex -mx-4 -my-4">
            <AdminSidebar activeView={adminView} setActiveView={setAdminView} stats={stats} />
            <main className="flex-grow p-6 bg-bex-lighter dark:bg-bex-darker min-h-screen">
                {renderView()}
            </main>
        </div>
    );
};