import React, { useState, useEffect } from 'react';
import type { JobOpening, User } from '../types';
import { api } from '../services/api';
import { useI18n } from '../hooks/useI18n';
import { ChevronLeftIcon, BanknotesIcon, BuildingOfficeIcon, CalendarDaysIcon, CheckBadgeIcon, ShareIcon, TagIcon, UserIcon } from './icons/Icons';

interface JobDetailPageProps {
    jobId: string;
    onBack: () => void;
    navigateToProfile: (userId: string) => void;
}

const HighlightCard: React.FC<{ icon: React.ReactNode; label: string; value: string | undefined }> = ({ icon, label, value }) => {
    if (!value) return null;
    return (
        <div className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg flex items-center gap-3">
            <div className="text-bex-accent">{icon}</div>
            <div>
                <p className="text-xs text-bex-gray-text dark:text-bex-gray">{label}</p>
                <p className="font-semibold">{value}</p>
            </div>
        </div>
    );
};

const CompanySidebarCard: React.FC<{ company: User, navigateToProfile: (userId: string) => void }> = ({ company, navigateToProfile }) => {
    const { t } = useI18n();
    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-4 border border-gray-200 dark:border-gray-800/50 sticky top-20">
            <div className="flex items-center gap-3">
                 <img src={company.avatarUrl} alt={company.name} className="h-12 w-12 rounded-lg object-contain bg-white p-1" />
                 <div>
                    <h3 className="font-bold">{company.name}</h3>
                    <p className="text-sm text-bex-gray-text dark:text-bex-gray">{company.title}</p>
                 </div>
            </div>
             <button 
                onClick={() => navigateToProfile(company.id)}
                className="w-full mt-4 py-2 text-sm font-bold rounded-full bg-bex-accent/10 text-bex-accent hover:bg-bex-accent/20 transition-colors">
                {t('viewProfile')}
            </button>
        </div>
    );
};

const JobDetailSkeleton: React.FC = () => (
    <div className="animate-pulse">
        <div className="h-8 w-24 bg-gray-300 dark:bg-gray-700 rounded-full mb-6"></div>
        <div className="h-10 w-3/4 bg-gray-300 dark:bg-gray-700 rounded-lg mb-4"></div>
        <div className="flex items-center gap-3 mb-6">
            <div className="h-12 w-12 rounded-lg bg-gray-300 dark:bg-gray-700"></div>
            <div className="space-y-2">
                <div className="h-4 w-48 bg-gray-300 dark:bg-gray-700 rounded"></div>
                <div className="h-3 w-32 bg-gray-300 dark:bg-gray-700 rounded"></div>
            </div>
        </div>
        <div className="space-y-3">
            <div className="h-4 w-full bg-gray-300 dark:bg-gray-700 rounded"></div>
            <div className="h-4 w-full bg-gray-300 dark:bg-gray-700 rounded"></div>
            <div className="h-4 w-5/6 bg-gray-300 dark:bg-gray-700 rounded"></div>
        </div>
    </div>
);


export const JobDetailPage: React.FC<JobDetailPageProps> = ({ jobId, onBack, navigateToProfile }) => {
    const [job, setJob] = useState<JobOpening | null>(null);
    const [company, setCompany] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const { t } = useI18n();

    useEffect(() => {
        setIsLoading(true);
        api.fetchJobOpeningById(jobId)
            .then(jobData => {
                setJob(jobData);
                return api.fetchProfile(jobData.companyId);
            })
            .then(profileData => {
                setCompany(profileData.user);
            })
            .catch(console.error)
            .finally(() => setIsLoading(false));
    }, [jobId]);

    if (isLoading || !job || !company) {
        return <JobDetailSkeleton />;
    }

    return (
        <div>
            <button onClick={onBack} className="flex items-center gap-2 text-sm font-semibold text-bex-gray-text dark:text-bex-gray mb-6 hover:text-bex-accent transition-colors">
                <ChevronLeftIcon className="w-5 h-5 transform rtl:scale-x-[-1]" />
                <span>العودة إلى قائمة الوظائف</span>
            </button>

            <div className="grid grid-cols-12 gap-8">
                <div className="col-span-12 lg:col-span-8">
                    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-6 border border-gray-200 dark:border-gray-800/50">
                        {/* Hero */}
                        <div className="pb-6 border-b border-gray-200 dark:border-gray-800/50">
                            <div className="flex justify-between items-start">
                                <h1 className="text-3xl font-bold">{job.title}</h1>
                                <div className="flex items-center gap-2">
                                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800/50"><TagIcon className="w-5 h-5 text-bex-gray" title="حفظ الوظيفة" /></button>
                                    <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800/50"><ShareIcon className="w-5 h-5 text-bex-gray" title="مشاركة" /></button>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 mt-3">
                                <img src={company.avatarUrl} alt={company.name} className="h-12 w-12 rounded-lg object-contain bg-white p-1" />
                                <div>
                                    <p className="font-semibold">{company.name}</p>
                                    <p className="text-sm text-bex-gray-text dark:text-bex-gray">{job.location} &middot; {job.type}</p>
                                </div>
                            </div>
                             <button className="w-full sm:w-auto mt-6 px-8 py-3 text-lg font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors">
                                {t('apply')}
                            </button>
                        </div>
                        
                        {/* Highlights */}
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 my-6">
                            <HighlightCard icon={<BanknotesIcon className="w-6 h-6"/>} label="الراتب" value={job.salaryMax > 0 ? `${job.salaryMin/1000}k - ${job.salaryMax/1000}k ${t('sar')}` : 'يحدد لاحقاً'} />
                            <HighlightCard icon={<UserIcon className="w-6 h-6"/>} label="المستوى" value={job.seniorityLevel} />
                            <HighlightCard icon={<BuildingOfficeIcon className="w-6 h-6"/>} label="يتبع لـ" value={job.reportingTo} />
                            <HighlightCard icon={<CalendarDaysIcon className="w-6 h-6"/>} label="تغلق في" value={job.closingDate ? new Date(job.closingDate).toLocaleDateString('ar-EG') : undefined} />
                        </div>

                        {/* Description */}
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-xl font-bold mb-3">عن الدور</h2>
                                <p className="text-bex-gray-text dark:text-bex-gray leading-relaxed whitespace-pre-line">{job.description}</p>
                            </div>
                             <div>
                                <h2 className="text-xl font-bold mb-3">المسؤوليات</h2>
                                <ul className="space-y-2 list-disc list-inside text-bex-gray-text dark:text-bex-gray">
                                    {job.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                                </ul>
                            </div>
                             <div>
                                <h2 className="text-xl font-bold mb-3">المتطلبات الأساسية</h2>
                                <ul className="space-y-2 list-disc list-inside text-bex-gray-text dark:text-bex-gray">
                                    {job.requirements.mustHave.map((r, i) => <li key={i}>{r}</li>)}
                                </ul>
                            </div>
                             {job.requirements.niceToHave.length > 0 && <div>
                                <h2 className="text-xl font-bold mb-3">يفضل وجود</h2>
                                <ul className="space-y-2 list-disc list-inside text-bex-gray-text dark:text-bex-gray">
                                    {job.requirements.niceToHave.map((r, i) => <li key={i}>{r}</li>)}
                                </ul>
                            </div>}
                            {job.benefits.length > 0 && <div>
                                <h2 className="text-xl font-bold mb-3">المزايا</h2>
                                <ul className="space-y-2 list-disc list-inside text-bex-gray-text dark:text-bex-gray">
                                    {job.benefits.map((b, i) => <li key={i}>{b}</li>)}
                                </ul>
                            </div>}
                        </div>
                    </div>
                </div>
                <div className="hidden lg:block lg:col-span-4">
                    <CompanySidebarCard company={company} navigateToProfile={navigateToProfile} />
                </div>
            </div>
        </div>
    );
};
