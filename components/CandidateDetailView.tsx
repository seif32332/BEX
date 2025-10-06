import React, { useState, useEffect, useMemo } from 'react';
import type { Candidate, Interview, InterviewFeedback, User, JobOpening } from '../types';
import { api } from '../services/api';
import { useAddNoteToCandidate, useMoveCandidate } from '../hooks/useMutations';
import { XMarkIcon, DocumentTextIcon, ClockIcon, PlusIcon, VideoCameraIcon, UserCircleIcon, SparklesIcon } from './icons/Icons';
import { authService } from '../services/authService';
// FIX: Import socketService to handle real-time updates.
import { socketService } from '../services/socketService';
import { ScheduleInterviewModal } from './ScheduleInterviewModal';
import { InterviewFeedbackModal } from './InterviewFeedbackModal';
import { CandidateAIAnalysis } from './CandidateAIAnalysis';

interface CandidateDetailViewProps {
    candidateId: string;
    job: JobOpening;
    onClose: () => void;
}

const TimelineItem: React.FC<{ icon: React.ReactNode; children: React.ReactNode; timestamp: string }> = ({ icon, children, timestamp }) => (
    <div className="flex gap-4">
        <div className="flex flex-col items-center pt-1">
            <div className="w-8 h-8 rounded-full bg-bex-darker flex-shrink-0 flex items-center justify-center text-bex-gray">{icon}</div>
            <div className="flex-grow w-px bg-gray-700"></div>
        </div>
        <div className="pb-8 flex-grow">
            {children}
            <p className="text-xs text-bex-gray-text dark:text-bex-gray mt-1">{new Date(timestamp).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' })}</p>
        </div>
    </div>
);

const FeedbackCard: React.FC<{ feedback: InterviewFeedback }> = ({ feedback }) => {
    const recommendationClasses = {
        strong_hire: 'bg-green-500/10 text-green-400',
        hire: 'bg-blue-500/10 text-blue-400',
        no_hire: 'bg-red-500/10 text-red-400',
    };
    return (
        <div className="bg-bex-darker p-3 rounded-lg mt-2 border border-gray-700/50">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                    <img src={feedback.interviewer.avatarUrl} alt={feedback.interviewer.name} className="w-6 h-6 rounded-full" />
                    <span className="text-sm font-semibold">{feedback.interviewer.name}</span>
                </div>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${recommendationClasses[feedback.recommendation]}`}>
                    {feedback.recommendation.replace('_', ' ')}
                </span>
            </div>
            <div className="mt-2 text-sm space-y-1">
                <p><strong>الإيجابيات:</strong> {feedback.pros}</p>
                <p><strong>السلبيات:</strong> {feedback.cons}</p>
            </div>
        </div>
    );
};

const TabButton: React.FC<{ label: string, icon: React.ReactNode, isActive: boolean, onClick: () => void }> = ({ label, icon, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex-1 flex flex-col items-center justify-center gap-1 p-2 border-b-2 transition-colors ${isActive ? 'text-bex-accent border-bex-accent' : 'text-bex-gray border-transparent hover:text-bex-light-gray hover:bg-gray-800/50'}`}
    >
        {icon}
        <span className="text-xs font-semibold">{label}</span>
    </button>
);

export const CandidateDetailView: React.FC<CandidateDetailViewProps> = ({ candidateId, job, onClose }) => {
    const [candidate, setCandidate] = useState<Candidate | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [newNote, setNewNote] = useState('');
    const [isScheduling, setIsScheduling] = useState(false);
    const [feedbackInterview, setFeedbackInterview] = useState<Interview | null>(null);
    const [activeTab, setActiveTab] = useState<'activity' | 'details' | 'ai'>('activity');

    const { mutate: addNote, isPending: isAddingNote } = useAddNoteToCandidate();
    const { mutate: moveCandidate } = useMoveCandidate();
    const currentUser = authService.getCurrentUser();

    useEffect(() => {
        let isMounted = true;
        setIsLoading(true);
        api.fetchCandidateById(candidateId)
            .then(data => {
                if (isMounted) setCandidate(data);
            })
            .catch(console.error)
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });
        
        const handleHiringUpdate = (updatedData: { jobs: JobOpening[] }) => {
            const updatedJob = updatedData.jobs.find(j => j.id === job.id);
            if(updatedJob && isMounted) {
                const updatedCandidate = updatedJob.pipeline
                    .flatMap(s => s.candidates || [])
                    .find(c => c.id === candidateId);
                if (updatedCandidate) {
                    setCandidate(updatedCandidate);
                }
            }
        };

        socketService.on('hiring-updated', handleHiringUpdate);

        return () => {
            isMounted = false;
            socketService.off('hiring-updated', handleHiringUpdate);
        };
    }, [candidateId, job.id]);
    
    const handleAddNote = () => {
        if (newNote.trim()) {
            addNote({ candidateId, content: newNote.trim() }, {
                onSuccess: (updatedCandidate) => {
                    setCandidate(updatedCandidate);
                    setNewNote('');
                }
            });
        }
    };

    const timelineEvents = useMemo(() => {
        if (!candidate) return [];
        const events: ({ type: 'note' | 'interview' | 'applied', timestamp: string, data: any })[] = [];
        events.push({ type: 'applied', timestamp: candidate.appliedDate, data: candidate });
        candidate.notes.forEach(note => events.push({ type: 'note', timestamp: note.createdAt, data: note }));
        candidate.interviews.forEach(interview => events.push({ type: 'interview', timestamp: interview.scheduledAt, data: interview }));
        return events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    }, [candidate]);
    
    const { nextStage } = useMemo(() => {
        if (!candidate || !job) return { nextStage: null };
        const currentStageIndex = job.pipeline.findIndex(stage => stage.id === candidate.stageId);
        const next = currentStageIndex !== -1 && currentStageIndex < job.pipeline.length - 1 
            ? job.pipeline[currentStageIndex + 1] 
            : null;
        return { nextStage: next };
    }, [candidate, job]);

    const handleMoveToNextStage = () => {
        if (!nextStage || !candidate) return;
        moveCandidate({
            candidateId: candidate.id,
            targetStageId: nextStage.id,
            jobId: job.id
        }, {
            onSuccess: () => {
                onClose();
            }
        });
    };

    const renderTabContent = () => {
        if (!candidate) return null;
        switch (activeTab) {
            case 'activity':
                return (
                    <div>
                        {/* Add Note Form */}
                        <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                                <div className="w-8 h-8 rounded-full bg-bex-accent flex-shrink-0 flex items-center justify-center text-bex-darker"><PlusIcon className="w-5 h-5"/></div>
                                <div className="flex-grow w-px bg-gray-700"></div>
                            </div>
                            <div className="pb-8 flex-grow">
                                <textarea 
                                    value={newNote}
                                    onChange={(e) => setNewNote(e.target.value)}
                                    placeholder="أضف ملاحظة جديدة..."
                                    rows={2}
                                    className="w-full bg-bex-darker rounded-lg p-2 border border-gray-700 focus:ring-bex-accent focus:border-bex-accent"
                                />
                                <button onClick={handleAddNote} disabled={isAddingNote || !newNote.trim()} className="mt-2 px-3 py-1 text-xs font-bold rounded-full bg-bex-accent text-bex-darker disabled:opacity-50 hover:bg-bex-accent-hover">
                                    {isAddingNote ? 'جاري الإضافة...' : 'إضافة'}
                                </button>
                            </div>
                        </div>
                        {timelineEvents.map((event) => {
                            if (event.type === 'note') {
                                return ( <TimelineItem key={`note-${event.data.id}`} timestamp={event.timestamp} icon={<img src={event.data.author.avatarUrl} className="w-full h-full rounded-full object-cover" alt={event.data.author.name} />}> <p className="text-sm">{event.data.content}</p> <span className="text-bex-gray text-xs block"> - {event.data.author.name}</span> </TimelineItem> );
                            }
                            if (event.type === 'interview') {
                                const interview = event.data as Interview;
                                const userIsInterviewer = interview.interviewers.some(i => i.id === currentUser?.id);
                                const userHasSubmittedFeedback = interview.feedback.some(f => f.interviewer.id === currentUser?.id);
                                return ( <TimelineItem key={`int-${interview.id}`} timestamp={event.timestamp} icon={<VideoCameraIcon className="w-5 h-5" />}> <p className="font-semibold">{interview.type} مع</p> <div className="flex items-center gap-1 my-1"> {interview.interviewers.map(interviewer => ( <img key={interviewer.id} src={interviewer.avatarUrl} alt={interviewer.name} title={interviewer.name} className="w-6 h-6 rounded-full" /> ))} </div> {interview.status === 'pending_feedback' && userIsInterviewer && !userHasSubmittedFeedback && ( <button onClick={() => setFeedbackInterview(interview)} className="mt-2 text-sm font-semibold text-bex-accent hover:underline">تقديم التقييم &rarr;</button> )} {interview.feedback.length > 0 && (!userIsInterviewer || userHasSubmittedFeedback) && ( <div className="mt-2 space-y-2"> {interview.feedback.map(fb => <FeedbackCard key={fb.id} feedback={fb} />)} </div> )} </TimelineItem> )
                            }
                            if (event.type === 'applied') {
                                return ( <TimelineItem key={`applied-${candidate.id}`} timestamp={event.timestamp} icon={<ClockIcon className="w-5 h-5"/>}> <p><strong>{candidate.name}</strong> تقدم لهذه الوظيفة.</p> </TimelineItem> );
                            }
                            return null;
                        })}
                    </div>
                );
            case 'details':
                return (
                     <div className="space-y-4">
                        <div className="bg-bex-darker p-3 rounded-lg">
                            <p className="text-xs text-bex-gray">البريد الإلكتروني</p>
                            <a href={`mailto:${candidate.email}`} className="text-sm break-all">{candidate.email}</a>
                        </div>
                         <div className="bg-bex-darker p-3 rounded-lg">
                            <p className="text-xs text-bex-gray">رقم الجوال</p>
                            <a href={`tel:${candidate.phone}`} className="text-sm">{candidate.phone}</a>
                        </div>
                         <a href={candidate.resumeUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 w-full py-2.5 text-sm font-semibold rounded-lg border-2 border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors">
                            <DocumentTextIcon className="w-5 h-5" />
                            عرض السيرة الذاتية
                        </a>
                    </div>
                );
            case 'ai':
                return <CandidateAIAnalysis candidate={candidate} job={job} />;
            default: return null;
        }
    };

    if (isLoading || !candidate) {
        return <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-10 flex items-center justify-center text-white">جاري التحميل...</div>;
    }

    return (
        <>
            {isScheduling && <ScheduleInterviewModal candidateId={candidateId} jobId={job.id} onClose={() => setIsScheduling(false)} />}
            {feedbackInterview && <InterviewFeedbackModal interview={feedbackInterview} candidateId={candidateId} onClose={() => setFeedbackInterview(null)} />}

            <div className="fixed inset-0 z-20" onClick={onClose}>
                <div 
                    onClick={e => e.stopPropagation()}
                    className="absolute inset-0 md:inset-auto md:top-0 md:right-0 md:h-full w-full md:max-w-lg bg-bex-dark border-l border-gray-800 shadow-2xl flex flex-col"
                >
                     <header className="p-4 flex-shrink-0 border-b border-gray-800 flex justify-between items-center">
                        <div className="flex items-center gap-4">
                             <img src={candidate.avatarUrl} alt={candidate.name} className="w-12 h-12 rounded-full" />
                             <div>
                                 <h2 className="text-xl font-bold">{candidate.name}</h2>
                                 <p className="text-sm text-bex-gray">{candidate.university}</p>
                             </div>
                        </div>
                        <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                            <XMarkIcon className="w-6 h-6" />
                        </button>
                    </header>

                    <div className="flex-shrink-0 border-b border-gray-800 flex">
                        <TabButton label="النشاط" icon={<ClockIcon className="w-5 h-5"/>} isActive={activeTab === 'activity'} onClick={() => setActiveTab('activity')} />
                        <TabButton label="التفاصيل" icon={<UserCircleIcon className="w-5 h-5"/>} isActive={activeTab === 'details'} onClick={() => setActiveTab('details')} />
                        <TabButton label="تحليل AI" icon={<SparklesIcon className="w-5 h-5"/>} isActive={activeTab === 'ai'} onClick={() => setActiveTab('ai')} />
                    </div>
                    
                    <main className="flex-grow p-6 overflow-y-auto">
                        {renderTabContent()}
                    </main>
                    
                    <footer className="p-4 flex-shrink-0 border-t border-gray-800 flex gap-3">
                         <button onClick={() => setIsScheduling(true)} className="flex-1 py-2.5 text-sm font-semibold rounded-lg border border-gray-600 hover:bg-gray-800 transition-colors">
                            جدولة مقابلة
                        </button>
                        <button 
                            onClick={handleMoveToNextStage}
                            disabled={!nextStage}
                            className="flex-1 py-2.5 text-sm font-bold rounded-lg bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                            {nextStage ? `نقل إلى ${nextStage.title}` : 'المرحلة الأخيرة'}
                        </button>
                    </footer>
                </div>
            </div>
        </>
    );
};