import React, { useState, useEffect } from 'react';
import type { JobOpening } from '../types';
import { api } from '../services/api';
import { socketService } from '../services/socketService';
import { JobPipelineView } from './JobPipelineView';
import { CreateJobForm } from './CreateJobForm';
import { PlusIcon, UserGroupIcon } from './icons/Icons';

const JobListItem: React.FC<{
    job: JobOpening;
    isSelected: boolean;
    onClick: () => void;
}> = ({ job, isSelected, onClick }) => (
    <button
        onClick={onClick}
        className={`w-full text-right p-4 rounded-2xl border-2 transition-all duration-200 ${isSelected ? 'border-bex-accent bg-bex-light dark:bg-bex-dark shadow-lg' : 'border-transparent hover:bg-bex-light/50 dark:hover:bg-bex-dark/50'}`}
    >
        <h3 className="font-bold text-bex-dark-text dark:text-bex-light-gray">{job.title}</h3>
        <p className="text-sm text-bex-gray-text dark:text-bex-gray">{job.location}</p>
        <div className="flex items-center gap-4 mt-2 text-xs text-bex-gray-text dark:text-bex-gray">
            <div className="flex items-center gap-1.5">
                <UserGroupIcon className="w-4 h-4" />
                <span>{job.totalCandidates} مرشح</span>
            </div>
            {job.newCandidates > 0 && (
                <div className="font-bold text-bex-accent">
                    {job.newCandidates} متقدم جديد
                </div>
            )}
        </div>
    </button>
);

const JobListSkeleton: React.FC = () => (
    <div className="space-y-2">
        {[...Array(4)].map((_, i) => (
            <div key={i} className="w-full p-4 rounded-2xl bg-bex-light dark:bg-bex-dark animate-pulse">
                <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2 mb-3"></div>
                <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/3"></div>
            </div>
        ))}
    </div>
);

export const HiringDashboard: React.FC = () => {
    const [jobs, setJobs] = useState<JobOpening[]>([]);
    const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    useEffect(() => {
        let isMounted = true;
        
        const fetchData = () => {
            api.fetchJobsDashboardData()
                .then(data => {
                    if (!isMounted) return;
                    setJobs(data.jobs);
                    if (data.jobs.length > 0 && !selectedJobId) {
                        setSelectedJobId(data.jobs[0].id);
                    }
                })
                .catch(err => {
                    console.error("Failed to fetch hiring data", err);
                    if (isMounted) setError("لا يمكن تحميل بيانات التوظيف.");
                })
                .finally(() => {
                    if (isMounted) setIsLoading(false);
                });
        };
        
        fetchData();

        const handleHiringUpdate = (updatedData: { jobs: JobOpening[] }) => {
            if (isMounted) {
                setJobs(updatedData.jobs);
            }
        };

        socketService.on('hiring-updated', handleHiringUpdate);

        return () => {
            isMounted = false;
            socketService.off('hiring-updated', handleHiringUpdate);
        };
    }, [selectedJobId]);
    
    const handleJobCreated = (newJob: JobOpening) => {
        setJobs(prev => [newJob, ...prev]);
        setSelectedJobId(newJob.id);
        setIsCreateModalOpen(false);
    };

    if (error) {
        return <div className="text-center p-10 text-red-500">{error}</div>;
    }
    
    return (
        <div>
            {isCreateModalOpen && (
                <CreateJobForm 
                    onClose={() => setIsCreateModalOpen(false)} 
                    onSuccess={handleJobCreated}
                />
            )}
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Jobs List (Left Pane) */}
                <div className="w-full lg:w-4/12">
                     <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold">الوظائف المفتوحة</h2>
                        <button 
                            onClick={() => setIsCreateModalOpen(true)}
                            className="p-2 rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-transform transform hover:scale-110"
                            title="إنشاء وظيفة جديدة"
                        >
                            <PlusIcon className="w-5 h-5" />
                        </button>
                    </div>
                    <div className="bg-bex-lighter dark:bg-bex-darker rounded-2xl p-2 h-96 lg:h-[calc(100vh-12rem)] overflow-y-auto">
                        {isLoading ? (
                            <JobListSkeleton />
                        ) : (
                            <div className="space-y-2">
                                {jobs.map(job => (
                                    <JobListItem
                                        key={job.id}
                                        job={job}
                                        isSelected={job.id === selectedJobId}
                                        onClick={() => setSelectedJobId(job.id)}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Job Pipeline (Right Pane) */}
                <div className="w-full lg:w-8/12">
                    {selectedJobId ? (
                         <JobPipelineView key={selectedJobId} jobId={selectedJobId} />
                    ) : !isLoading && (
                        <div className="h-full flex flex-col items-center justify-center bg-bex-light dark:bg-bex-dark rounded-2xl p-6">
                            <h3 className="text-xl font-bold">لم يتم تحديد وظيفة</h3>
                            <p className="text-bex-gray-text dark:text-bex-gray mt-2">اختر وظيفة من القائمة لعرض المرشحين.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};