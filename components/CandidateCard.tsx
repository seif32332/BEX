import React from 'react';
import type { Candidate } from '../types';
import { SparklesIcon } from './icons/Icons';

interface CandidateCardProps {
    candidate: Candidate;
    onClick: () => void;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({ candidate, onClick }) => {
    
    const getScoreColor = (score: number) => {
        if (score >= 4.5) return 'border-green-500';
        if (score >= 4.0) return 'border-yellow-500';
        return 'border-red-500';
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
        e.dataTransfer.setData("candidateId", candidate.id);
        e.currentTarget.classList.add('opacity-50', 'scale-95');
    };
    
    const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
        e.currentTarget.classList.remove('opacity-50', 'scale-95');
    };

    return (
        <div
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onClick={onClick}
            className="bg-bex-light dark:bg-bex-dark rounded-lg p-3 border-2 border-transparent hover:border-bex-accent cursor-pointer shadow-sm hover:shadow-md transition-all duration-200"
        >
            <div className="flex items-start gap-3">
                <img src={candidate.avatarUrl} alt={candidate.name} className={`w-12 h-12 rounded-full border-2 ${getScoreColor(candidate.score)}`} />
                <div className="flex-grow">
                    <h4 className="font-bold text-bex-dark-text dark:text-bex-light-gray">{candidate.name}</h4>
                    <p className="text-xs text-bex-gray-text dark:text-bex-gray">{candidate.university}</p>
                    <p className="text-xs text-bex-gray-text dark:text-bex-gray">{candidate.degree}</p>
                </div>
                <div className="flex items-center gap-1 text-bex-accent font-bold text-sm">
                    <SparklesIcon className="w-4 h-4" />
                    <span>{candidate.score}</span>
                </div>
            </div>
        </div>
    );
};