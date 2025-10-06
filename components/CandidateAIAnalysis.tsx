import React from 'react';
import type { Candidate, JobOpening } from '../types';
import { useGenerateCandidateAnalysis } from '../hooks/useMutations';
import { useI18n } from '../hooks/useI18n';
import { SparklesIcon } from './icons/Icons';

interface CandidateAIAnalysisProps {
    candidate: Candidate;
    job: JobOpening;
}

const AnalysisSection: React.FC<{ title: string, items: string[] }> = ({ title, items }) => (
    <div>
        <h4 className="text-lg font-bold text-bex-accent mb-2">{title}</h4>
        <ul className="space-y-2 list-disc list-inside text-bex-light-gray">
            {items.map((item, index) => (
                <li key={index} className="text-sm">{item}</li>
            ))}
        </ul>
    </div>
);

const LoadingState: React.FC = () => {
    const { t } = useI18n();
    return (
        <div className="text-center p-8 space-y-4">
            <SparklesIcon className="w-12 h-12 text-bex-accent mx-auto animate-pulse" />
            <h3 className="text-xl font-bold">{t('generatingAnalysis')}</h3>
            <p className="text-bex-gray">يقوم الذكاء الاصطناعي بتحليل السيرة الذاتية ومقارنتها بالوظيفة... قد يستغرق هذا بضع ثوانٍ.</p>
        </div>
    );
};

export const CandidateAIAnalysis: React.FC<CandidateAIAnalysisProps> = ({ candidate, job }) => {
    const { t } = useI18n();
    const { mutate: generateAnalysis, isPending } = useGenerateCandidateAnalysis();
    
    const handleGenerate = () => {
        generateAnalysis(candidate.id);
    };

    if (isPending) {
        return <LoadingState />;
    }

    if (candidate.aiAnalysis) {
        return (
            <div className="space-y-6">
                <AnalysisSection title={t('strengths')} items={candidate.aiAnalysis.strengths} />
                <AnalysisSection title={t('discussionPoints')} items={candidate.aiAnalysis.discussionPoints} />
                <AnalysisSection title={t('suggestedQuestions')} items={candidate.aiAnalysis.interviewQuestions} />
                <p className="text-xs text-bex-gray text-center pt-4 border-t border-gray-800">{t('analysisDisclaimer')}</p>
            </div>
        );
    }

    return (
        <div className="text-center p-8 space-y-4">
            <SparklesIcon className="w-12 h-12 text-bex-gray mx-auto" />
            <h3 className="text-xl font-bold">تحليل المرشح بالذكاء الاصطناعي</h3>
            <p className="text-bex-gray max-w-sm mx-auto">
                وفّر وقتك واحصل على ملخص فوري لنقاط قوة المرشح، وأهم النقاط التي تحتاج للنقاش، بالإضافة إلى أسئلة مقترحة للمقابلة.
            </p>
            <button
                onClick={handleGenerate}
                className="mt-4 px-6 py-3 font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors transform hover:scale-105 flex items-center gap-2 mx-auto"
            >
                <SparklesIcon className="w-5 h-5" />
                <span>{t('generateAiAnalysis')}</span>
            </button>
        </div>
    );
};