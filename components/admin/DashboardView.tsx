import React, { useState, useEffect } from 'react';
import type { AdminDashboardStats } from '../../types';
import { api } from '../../services/api';
import { BriefcaseIcon, BuildingOfficeIcon, UserGroupIcon, ShieldCheckIcon } from '../icons/Icons';
import { useI18n } from '../../hooks/useI18n';

interface StatCardProps {
    title: string;
    count: number;
    icon: React.ReactNode;
}

const StatCard: React.FC<StatCardProps> = ({ title, count, icon }) => (
    <div className="bg-bex-light dark:bg-bex-dark rounded-xl p-6 border border-gray-200 dark:border-gray-800/50">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-bex-accent/10 rounded-lg text-bex-accent">
                {icon}
            </div>
            <div>
                <p className="text-sm text-bex-gray-text dark:text-bex-gray">{title}</p>
                <p className="text-3xl font-bold">{count}</p>
            </div>
        </div>
    </div>
);


export const DashboardView: React.FC = () => {
    const { t } = useI18n();
    const [stats, setStats] = useState<AdminDashboardStats | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        setIsLoading(true);
        api.fetchAdminDashboardStats()
            .then(setStats)
            .catch(console.error)
            .finally(() => setIsLoading(false));
    }, []);
    
    if (isLoading || !stats) {
        return <div>{t('loading')}</div>;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">{t('dashboard')}</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard 
                    title={t('totalUsers')}
                    count={stats.totalUsers}
                    icon={<UserGroupIcon className="w-7 h-7" />}
                />
                <StatCard 
                    title={t('totalDeals')}
                    count={stats.totalDeals}
                    icon={<BriefcaseIcon className="w-7 h-7" />}
                />
                <StatCard 
                    title={t('totalJobs')}
                    count={stats.totalJobs}
                    icon={<BuildingOfficeIcon className="w-7 h-7" />}
                />
            </div>

            <h2 className="text-2xl font-bold mb-4 mt-10">{t('pendingApprovals')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                 <StatCard 
                    title={t('pendingVerifications')}
                    count={stats.pendingVerifications}
                    icon={<ShieldCheckIcon className="w-7 h-7" />}
                />
                <StatCard 
                    title={t('pendingDeals')}
                    count={stats.pendingDeals}
                    icon={<BriefcaseIcon className="w-7 h-7" />}
                />
                <StatCard 
                    title={t('pendingJobs')}
                    count={stats.pendingJobs}
                    icon={<BuildingOfficeIcon className="w-7 h-7" />}
                />
            </div>
        </div>
    );
};