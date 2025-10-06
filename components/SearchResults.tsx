import React from 'react';
import type { SearchResult } from '../types';
import { DocumentTextIcon, GlobeIcon, LinkIcon } from './icons/Icons';
import { useI18n } from '../hooks/useI18n';

interface SearchResultsProps {
    results: SearchResult[];
    onNavigate: (view: 'profile' | 'deals' | 'feed', id: string) => void;
    onClose: () => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({ results, onNavigate, onClose }) => {
    const { t } = useI18n();

    if (results.length === 0) {
        return (
             <div className="absolute top-full mt-2 w-full bg-bex-light dark:bg-bex-dark border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 text-center">
                <p className="text-sm text-bex-gray">لا توجد نتائج.</p>
            </div>
        );
    }

    const handleResultClick = (view: 'profile' | 'deals' | 'feed', id: string) => {
        onNavigate(view, id);
        onClose();
    };

    return (
        <div className="absolute top-full mt-2 w-full bg-bex-light dark:bg-bex-dark border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden max-h-96 overflow-y-auto">
            <ul>
                {results.map((result, index) => {
                    switch (result.type) {
                        case 'grounded_search':
                            return (
                                <li key={`grounded-${index}`} className="p-3 border-b border-gray-200 dark:border-gray-800">
                                    <div className="flex items-start gap-3">
                                        <div className="w-10 h-10 mt-1 rounded-lg bg-bex-lighter dark:bg-bex-darker flex items-center justify-center flex-shrink-0">
                                            <GlobeIcon className="w-6 h-6 text-bex-accent" />
                                        </div>
                                        <div className="flex-grow">
                                            <p className="text-sm">{result.data.answer}</p>
                                            {result.data.sources.length > 0 && (
                                                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-800">
                                                    <h4 className="text-sm font-semibold text-bex-gray-text dark:text-bex-gray mb-2">{t('sources')}</h4>
                                                    <ul className="space-y-1">
                                                        {result.data.sources.map((source, i) => {
                                                            let hostname = 'source';
                                                            try {
                                                                hostname = new URL(source.web.uri).hostname.replace(/^www\./, '');
                                                            } catch (e) {
                                                                console.warn("Invalid source URL:", source.web.uri);
                                                            }
                                                            return (
                                                                <li key={i}>
                                                                    <a 
                                                                        href={source.web.uri} 
                                                                        target="_blank" 
                                                                        rel="noopener noreferrer"
                                                                        className="flex items-center gap-2 p-1 -m-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-colors group"
                                                                    >
                                                                        <div className="flex-shrink-0 w-5 h-5 flex items-center justify-center">
                                                                            <LinkIcon className="w-4 h-4 text-bex-gray" />
                                                                        </div>
                                                                        <div className="overflow-hidden">
                                                                            <p className="text-xs font-semibold text-blue-500 dark:text-blue-400 truncate group-hover:underline" title={source.web.title}>
                                                                                {source.web.title}
                                                                            </p>
                                                                            <p className="text-xs text-bex-gray-text dark:text-bex-gray truncate">
                                                                                {hostname}
                                                                            </p>
                                                                        </div>
                                                                    </a>
                                                                </li>
                                                            );
                                                        })}
                                                    </ul>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </li>
                            );
                        case 'user':
                            return (
                                <li key={`user-${result.data.id}-${index}`}>
                                    <button onClick={() => handleResultClick('profile', result.data.id)} className="w-full flex items-center gap-3 p-3 text-right hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                        <img src={result.data.avatarUrl} alt={result.data.name} className="w-10 h-10 rounded-full" />
                                        <div className="flex-grow">
                                            <p className="font-semibold">{result.data.name}</p>
                                            <p className="text-sm text-bex-gray">{result.data.title}</p>
                                        </div>
                                    </button>
                                </li>
                            );
                        case 'deal':
                            return (
                                <li key={`deal-${result.data.id}-${index}`}>
                                    <button onClick={() => handleResultClick('deals', result.data.id)} className="w-full flex items-center gap-3 p-3 text-right hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                        <img src={result.data.companyLogoUrl} alt={result.data.title} className="w-10 h-10 rounded-lg bg-white p-1" />
                                        <div className="flex-grow">
                                            <p className="font-semibold">{result.data.title}</p>
                                            <p className="text-sm text-bex-gray">{result.data.industry}</p>
                                        </div>
                                    </button>
                                </li>
                            );
                        case 'post':
                             return (
                                <li key={`post-${result.data.id}-${index}`}>
                                    <button onClick={() => handleResultClick('feed', result.data.id)} className="w-full flex items-center gap-3 p-3 text-right hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                                        <div className="w-10 h-10 rounded-lg bg-bex-lighter dark:bg-bex-darker flex items-center justify-center"><DocumentTextIcon className="w-5 h-5 text-bex-gray" /></div>
                                        <div className="flex-grow overflow-hidden">
                                            <p className="font-semibold truncate">{result.data.content}</p>
                                            <p className="text-sm text-bex-gray">منشور بواسطة {result.data.author.name}</p>
                                        </div>
                                    </button>
                                </li>
                            );
                        default:
                            return null;
                    }
                })}
            </ul>
        </div>
    );
};