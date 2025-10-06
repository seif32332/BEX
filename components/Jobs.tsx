import React, { useState, useEffect } from 'react';
import type { JobListing } from '../types';
import { api } from '../services/api';
import { useI18n } from '../hooks/useI18n';
import { JobDetailPage } from './JobDetailPage';

interface JobCardProps {
    job: JobListing;
    onClick: () => void;
    navigateToProfile: (userId: string) => void;
}

const JobCard: React.FC<JobCardProps> = ({ job, onClick, navigateToProfile }) => {
    const { t } = useI18n();
    return (
        <div 
            onClick={onClick}
            className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 flex items-start gap-4 transition-all duration-300 hover:shadow-lg hover:border-gray-300 dark:hover:border-gray-700 cursor-pointer"
        >
            <button 
                onClick={(e) => { e.stopPropagation(); navigateToProfile(job.company.id); }} 
                className="flex-shrink-0"
            >
              <img src={job.company.avatarUrl} alt={job.company.name} className="h-14 w-14 rounded-lg object-contain bg-white p-1" />
            </button>
            <div className="flex-grow">
                <h3 className="font-bold text-lg text-bex-dark-text dark:text-bex-light-gray">{job.title}</h3>
                <button 
                    onClick={(e) => { e.stopPropagation(); navigateToProfile(job.company.id); }}
                    className="text-sm font-semibold text-bex-gray-text dark:text-bex-gray hover:text-bex-accent hover:underline"
                >
                    {job.company.name}
                </button>
                <p className="text-sm text-bex-gray-text dark:text-bex-gray mt-1">{job.location} &middot; {job.type}</p>
            </div>
            <button 
                className="self-center px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors transform hover:scale-105">
                {t('apply')}
            </button>
        </div>
    );
};

const JobCardSkeleton: React.FC = () => (
    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 flex items-start gap-4 animate-pulse">
        <div className="h-14 w-14 rounded-lg bg-gray-300 dark:bg-gray-700 flex-shrink-0"></div>
        <div className="flex-grow space-y-2">
            <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4"></div>
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
            <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3"></div>
        </div>
        <div className="self-center h-10 w-24 rounded-full bg-gray-300 dark:bg-gray-700"></div>
    </div>
);


interface JobsProps {
    navigateToProfile: (userId: string) => void;
}

export const Jobs: React.FC<JobsProps> = ({ navigateToProfile }) => {
    const [jobs, setJobs] = useState<JobListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const { t } = useI18n();

    useEffect(() => {
        api.fetchJobs()
            .then(setJobs)
            .catch(err => {
                console.error("Failed to fetch jobs", err);
                setError(t('errorLoadJobs'));
            })
            .finally(() => setIsLoading(false));
    }, [t]);

    if (selectedJobId) {
        return (
            <JobDetailPage 
                jobId={selectedJobId} 
                onBack={() => setSelectedJobId(null)}
                navigateToProfile={navigateToProfile}
            />
        );
    }
    
    const renderContent = () => {
        if (isLoading) {
            return (
                <div className="space-y-4">
                    <JobCardSkeleton />
                    <JobCardSkeleton />
                    <JobCardSkeleton />
                </div>
            );
        }
    
        if (error) {
            return <div className="text-center p-10 text-red-500">{error}</div>;
        }

        if (jobs.length > 0) {
            return (
                <div className="space-y-4">
                    {jobs.map((job) => (
                        <JobCard 
                            key={job.id} 
                            job={job} 
                            onClick={() => setSelectedJobId(job.id)}
                            navigateToProfile={navigateToProfile} 
                        />
                    ))}
                </div>
            ) 
        }

        return (
            <div className="text-center py-10 bg-bex-light dark:bg-bex-dark rounded-2xl p-6 border border-gray-200 dark:border-gray-800/50">
                <h3 className="text-xl font-semibold">{t('noJobsAvailable')}</h3>
                <p className="text-bex-gray-text dark:text-bex-gray mt-2">{t('checkBackSoon')}</p>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-bex-dark-text dark:text-bex-light-gray">{t('availableJobs')}</h2>
            {renderContent()}
        </div>
    );
};