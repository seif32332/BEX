import React, { useState } from 'react';
import type { Interview, InterviewFeedback } from '../types';
import { useSubmitInterviewFeedback } from '../hooks/useMutations';
import { XMarkIcon } from './icons/Icons';

interface InterviewFeedbackModalProps {
    interview: Interview;
    candidateId: string;
    onClose: () => void;
}

const FormTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }> = ({ label, ...props }) => (
    <div>
      <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
      <textarea
        {...props}
        className="block w-full rounded-lg bg-bex-darker border border-gray-700 py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
        rows={3}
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


export const InterviewFeedbackModal: React.FC<InterviewFeedbackModalProps> = ({ interview, candidateId, onClose }) => {
    const [rating, setRating] = useState(3);
    const [pros, setPros] = useState('');
    const [cons, setCons] = useState('');
    const [recommendation, setRecommendation] = useState<InterviewFeedback['recommendation']>('hire');

    const { mutate: submitFeedback, isPending } = useSubmitInterviewFeedback();
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const feedback: Omit<InterviewFeedback, 'id' | 'interviewer' | 'submittedAt'> = {
            rating,
            pros,
            cons,
            recommendation,
        };
        submitFeedback({
            candidateId,
            interviewId: interview.id,
            feedback,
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
                    <h2 className="text-xl font-bold">تقديم تقييم المقابلة</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                        <div>
                             <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-2">التقييم العام</label>
                             <div className="flex justify-between items-center text-sm">
                                 <span>ضعيف</span>
                                 <div className="flex gap-2">
                                     {[1, 2, 3, 4, 5].map(val => (
                                         <label key={val} className="cursor-pointer">
                                             <input type="radio" name="rating" value={val} checked={rating === val} onChange={() => setRating(val)} className="sr-only" />
                                             <span className={`w-8 h-8 flex items-center justify-center rounded-full border-2 transition-colors ${rating === val ? 'bg-bex-accent border-bex-accent text-bex-darker font-bold' : 'border-gray-700 hover:border-bex-accent'}`}>
                                                 {val}
                                             </span>
                                         </label>
                                     ))}
                                 </div>
                                 <span>ممتاز</span>
                             </div>
                        </div>
                        <FormTextarea label="الإيجابيات" value={pros} onChange={e => setPros(e.target.value)} required />
                        <FormTextarea label="السلبيات / مجالات التحسين" value={cons} onChange={e => setCons(e.target.value)} required />
                        <FormSelect label="التوصية النهائية" value={recommendation} onChange={e => setRecommendation(e.target.value as any)}>
                            <option value="strong_hire">توظيف فوري (Strong Hire)</option>
                            <option value="hire">توظيف (Hire)</option>
                            <option value="no_hire">عدم توظيف (No Hire)</option>
                        </FormSelect>
                    </div>

                    <div className="flex justify-end p-4 border-t border-gray-800 space-x-2 space-x-reverse">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">
                            إلغاء
                        </button>
                        <button type="submit" disabled={isPending} className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50">
                            {isPending ? 'جاري الإرسال...' : 'إرسال التقييم'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};