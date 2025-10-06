import React, { useState, useEffect } from 'react';
import type { Interview, User } from '../types';
import { useScheduleInterview } from '../hooks/useMutations';
import { XMarkIcon } from './icons/Icons';
import { api } from '../services/api';

interface ScheduleInterviewModalProps {
    candidateId: string;
    jobId: string;
    onClose: () => void;
}

const FormInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
    <div>
      <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
      <input
        {...props}
        className="block w-full rounded-lg bg-bex-darker border border-gray-700 py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
      />
    </div>
);

const FormSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string, children: React.ReactNode }> = ({ label, children, ...props }) => (
    <div>
      <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
      <select
        {...props}
        className="block w-full rounded-lg bg-bex-darker border border-gray-700 py-2.5 px-4 text-bex-light-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
      >
        {children}
      </select>
    </div>
);


export const ScheduleInterviewModal: React.FC<ScheduleInterviewModalProps> = ({ candidateId, jobId, onClose }) => {
    const [type, setType] = useState<Interview['type']>('Phone Screen');
    const [interviewerIds, setInterviewerIds] = useState<string[]>([]);
    const [scheduledAt, setScheduledAt] = useState('');
    const [link, setLink] = useState('');
    const [possibleInterviewers, setPossibleInterviewers] = useState<User[]>([]);
    
    const { mutate: scheduleInterview, isPending } = useScheduleInterview();

    useEffect(() => {
        api.fetchTeamMembers()
            .then(setPossibleInterviewers)
            .catch(err => console.error("Could not fetch team members", err));
    }, []);

    const handleInterviewerToggle = (userId: string) => {
        setInterviewerIds(prev => 
            prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
        );
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!scheduledAt || interviewerIds.length === 0) {
            alert("يرجى تحديد المقابلين والموعد.");
            return;
        }

        scheduleInterview({
            candidateId,
            jobId,
            type,
            interviewerIds,
            scheduledAt: new Date(scheduledAt).toISOString(),
            link
        }, {
            onSuccess: () => {
                onClose();
            }
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-lg bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">جدولة مقابلة جديدة</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                        <FormSelect label="نوع المقابلة" value={type} onChange={e => setType(e.target.value as Interview['type'])}>
                            <option>Phone Screen</option>
                            <option>Technical Interview</option>
                            <option>Team Fit</option>
                            <option>Final Round</option>
                        </FormSelect>

                        <div>
                             <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-2">المحاورون</label>
                             <div className="max-h-40 overflow-y-auto space-y-2 p-2 bg-bex-darker rounded-lg border border-gray-700">
                                {possibleInterviewers.length > 0 ? possibleInterviewers.map(user => (
                                    <label key={user.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-700/50 cursor-pointer">
                                        <input 
                                            type="checkbox" 
                                            checked={interviewerIds.includes(user.id)}
                                            onChange={() => handleInterviewerToggle(user.id)}
                                            className="h-4 w-4 rounded bg-bex-darker border-gray-600 text-bex-accent focus:ring-bex-accent"
                                        />
                                        <img src={user.avatarUrl} alt={user.name} className="w-8 h-8 rounded-full" />
                                        <span>{user.name}</span>
                                    </label>
                                )) : <p className="p-2 text-sm text-center text-bex-gray">جاري تحميل قائمة الفريق...</p>}
                             </div>
                        </div>

                        <FormInput label="موعد المقابلة" type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)} required />
                        <FormInput label="رابط الاجتماع (اختياري)" type="url" placeholder="https://meet.google.com/..." value={link} onChange={e => setLink(e.target.value)} />
                    </div>

                    <div className="flex justify-end p-4 border-t border-gray-800 space-x-2 space-x-reverse">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">
                            إلغاء
                        </button>
                        <button type="submit" disabled={isPending} className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50">
                            {isPending ? 'جاري الجدولة...' : 'تأكيد الجدولة'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};