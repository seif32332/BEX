import React, { useState, useEffect, useRef } from 'react';
import type { JobOpening, PipelineStage, Candidate } from '../types';
import { api } from '../services/api';
import { useMoveCandidate, useAddStage, useRenameStage, useDeleteStage, useReorderStages } from '../hooks/useMutations';
import { CandidateCard } from './CandidateCard';
import { CandidateDetailView } from './CandidateDetailView';
import { EllipsisVerticalIcon, PencilIcon, TrashIcon, CheckIcon, PlusIcon } from './icons/Icons';

const PipelineColumnHeader: React.FC<{
    stage: PipelineStage;
    jobId: string;
    isEditing: boolean;
    onStartEdit: (stageId: string, currentTitle: string) => void;
    onCancelEdit: () => void;
}> = ({ stage, jobId, isEditing, onStartEdit, onCancelEdit }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [newTitle, setNewTitle] = useState(stage.title);
    const menuRef = useRef<HTMLDivElement>(null);
    const { mutate: renameStage } = useRenameStage();
    const { mutate: deleteStage } = useDeleteStage();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);
    
    const handleRename = () => {
        if (newTitle.trim() && newTitle.trim() !== stage.title) {
            renameStage({ jobId, stageId: stage.id, newTitle: newTitle.trim() });
        }
        onCancelEdit();
    };
    
    const handleDelete = () => {
        if(window.confirm(`هل أنت متأكد من حذف مرحلة "${stage.title}"؟ سيتم نقل المرشحين للمرحلة السابقة.`)) {
            deleteStage({ jobId, stageId: stage.id });
        }
        setIsMenuOpen(false);
    };

    return (
        <div className="p-4 border-b-2 border-gray-300 dark:border-gray-800/50 flex justify-between items-center cursor-grab active:cursor-grabbing">
            {isEditing ? (
                <div className="flex-grow flex gap-2">
                    <input 
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                        onBlur={handleRename}
                        className="w-full bg-bex-dark border border-gray-600 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-bex-accent"
                        autoFocus
                    />
                    <button onClick={handleRename} className="p-1 rounded text-green-400 hover:bg-gray-700"><CheckIcon className="w-4 h-4" /></button>
                </div>
            ) : (
                <>
                    <div>
                        <h3 className="font-bold text-bex-dark-text dark:text-bex-light-gray">{stage.title}</h3>
                        <p className="text-sm text-bex-gray-text dark:text-bex-gray">{stage.candidates?.length ?? 0} مرشحين</p>
                    </div>
                     <div className="relative" ref={menuRef}>
                        <button onClick={() => setIsMenuOpen(p => !p)} className="p-1 rounded-full text-gray-400 hover:bg-gray-700">
                            <EllipsisVerticalIcon className="w-5 h-5"/>
                        </button>
                        {isMenuOpen && (
                            <div className="absolute left-0 mt-2 w-36 bg-bex-dark rounded-md shadow-lg border border-gray-700 z-10">
                                <button onClick={() => { onStartEdit(stage.id, stage.title); setIsMenuOpen(false); }} className="w-full text-right flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-700">
                                    <PencilIcon className="w-4 h-4"/> إعادة تسمية
                                </button>
                                <button onClick={handleDelete} className="w-full text-right flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-red-500/10">
                                    <TrashIcon className="w-4 h-4"/> حذف
                                </button>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

const PipelineColumn: React.FC<{
    stage: PipelineStage;
    jobId: string;
    onCardClick: (candidateId: string) => void;
    onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
    onDrop: (e: React.DragEvent<HTMLDivElement>, stageId: string) => void;
    isDragOver: boolean;
    onColumnDragStart: (e: React.DragEvent<HTMLDivElement>, stageId: string) => void;
    onDragEnd: () => void;
}> = ({ stage, jobId, onCardClick, onDragOver, onDrop, isDragOver, onColumnDragStart, onDragEnd }) => {
    const [editingStageId, setEditingStageId] = useState<string | null>(null);
    const [editingTitle, setEditingTitle] = useState('');

    return (
        <div 
            draggable
            onDragStart={(e) => onColumnDragStart(e, stage.id)}
            onDragEnd={onDragEnd}
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, stage.id)}
            data-stageid={stage.id}
            className={`flex-shrink-0 w-72 bg-bex-lighter dark:bg-bex-darker rounded-xl transition-all duration-300 flex flex-col ${isDragOver ? 'ring-2 ring-bex-accent' : ''}`}
        >
            <PipelineColumnHeader 
                stage={stage} 
                jobId={jobId}
                isEditing={editingStageId === stage.id}
                onStartEdit={(id, title) => { setEditingStageId(id); setEditingTitle(title); }}
                onCancelEdit={() => setEditingStageId(null)}
            />
            <div className="p-2 space-y-2 flex-grow h-0 overflow-y-auto">
                {(stage.candidates ?? []).map(candidate => (
                    <CandidateCard 
                        key={candidate.id} 
                        candidate={candidate}
                        onClick={() => onCardClick(candidate.id)}
                    />
                ))}
            </div>
        </div>
    );
};

const AddStageColumn: React.FC<{ jobId: string }> = ({ jobId }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [title, setTitle] = useState('');
    const { mutate: addStage, isPending } = useAddStage();

    const handleAdd = () => {
        if (title.trim()) {
            addStage({ jobId, title: title.trim() }, {
                onSuccess: () => {
                    setTitle('');
                    setIsAdding(false);
                }
            });
        }
    };

    return (
        <div className="flex-shrink-0 w-72">
            {isAdding ? (
                 <div className="bg-bex-darker rounded-xl p-3 space-y-2">
                    <input 
                        type="text"
                        placeholder="اسم المرحلة الجديدة..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleAdd()}
                        className="w-full bg-bex-dark border border-gray-600 rounded-md px-2 py-1 text-sm focus:outline-none focus:ring-1 focus:ring-bex-accent"
                        autoFocus
                    />
                    <div className="flex gap-2">
                        <button onClick={handleAdd} disabled={isPending} className="flex-grow bg-bex-accent text-bex-darker text-sm font-bold py-1 rounded-md disabled:opacity-50">إضافة</button>
                        <button onClick={() => setIsAdding(false)} className="bg-gray-600 text-sm py-1 px-3 rounded-md">إلغاء</button>
                    </div>
                 </div>
            ) : (
                <button onClick={() => setIsAdding(true)} className="w-full h-12 flex items-center justify-center gap-2 text-bex-gray hover:text-bex-light-gray bg-white/5 dark:bg-black/10 hover:bg-white/10 dark:hover:bg-black/20 rounded-xl transition-colors">
                    <PlusIcon className="w-5 h-5" />
                    <span className="font-semibold">إضافة مرحلة</span>
                </button>
            )}
        </div>
    );
};


const PipelineSkeleton: React.FC = () => (
    <div className="flex gap-4 animate-pulse">
        {[...Array(4)].map((_, i) => (
            <div key={i} className="flex-shrink-0 w-72 bg-bex-lighter dark:bg-bex-darker rounded-xl">
                <div className="p-4 border-b-2 border-gray-300 dark:border-gray-800/50">
                    <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-2"></div>
                    <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2"></div>
                </div>
                <div className="p-2 space-y-2">
                    <div className="h-24 bg-bex-light dark:bg-bex-dark rounded-lg"></div>
                    <div className="h-24 bg-bex-light dark:bg-bex-dark rounded-lg"></div>
                </div>
            </div>
        ))}
    </div>
);

export const JobPipelineView: React.FC<{ jobId: string }> = ({ jobId }) => {
    const [job, setJob] = useState<JobOpening | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dragOverStageId, setDragOverStageId] = useState<string | null>(null);
    const [draggedStageId, setDraggedStageId] = useState<string | null>(null);
    const [selectedCandidateId, setSelectedCandidateId] = useState<string | null>(null);

    const { mutate: moveCandidate } = useMoveCandidate();
    const { mutate: reorderStages } = useReorderStages();

    useEffect(() => {
        let isMounted = true;
        
        const fetchAndSetJob = () => {
            setIsLoading(true);
            api.fetchJobPipeline(jobId)
                .then(data => {
                    if (isMounted) setJob(data);
                })
                .catch(err => {
                    console.error("Failed to fetch pipeline", err);
                    if (isMounted) setError("Could not load job pipeline.");
                })
                .finally(() => {
                    if (isMounted) setIsLoading(false);
                });
        };
        
        fetchAndSetJob();

        // The mutations will optimistically update or invalidate, prompting a refetch.
        // No need for a WebSocket listener unless we want other users' changes in real-time.

        return () => {
            isMounted = false;
        };
    }, [jobId]);

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        const target = e.currentTarget as HTMLDivElement;
        const stageId = target.dataset.stageid;
        if (stageId) {
            setDragOverStageId(stageId);
        }
    };
    
    const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStageId: string) => {
        e.preventDefault();
        setDragOverStageId(null);
        if (e.dataTransfer.types.includes("candidateid")) {
             handleCandidateDrop(e, targetStageId);
        } else if (e.dataTransfer.types.includes("stageid")) {
             handleColumnDrop(e, targetStageId);
        }
    };

    const handleCandidateDrop = (e: React.DragEvent<HTMLDivElement>, targetStageId: string) => {
        const candidateId = e.dataTransfer.getData("candidateId");
        if (candidateId && job) {
            const allCandidates = job.pipeline.flatMap(s => s.candidates || []);
            const candidate = allCandidates.find(c => c.id === candidateId);
            if (candidate && candidate.stageId !== targetStageId) {
                // Optimistic update
                setJob(prevJob => {
                    if (!prevJob) return null;
                    const newPipeline = prevJob.pipeline.map(stage => {
                        let newCandidates = [...(stage.candidates || [])];
                        // Remove from old stage
                        if (stage.id === candidate.stageId) {
                            newCandidates = newCandidates.filter(c => c.id !== candidateId);
                        }
                        // Add to new stage
                        if (stage.id === targetStageId) {
                            newCandidates.push({ ...candidate, stageId: targetStageId });
                        }
                        return { ...stage, candidates: newCandidates };
                    });
                    return { ...prevJob, pipeline: newPipeline };
                });
                moveCandidate({ candidateId, targetStageId, jobId });
            }
        }
    };
    
    const handleColumnDragStart = (e: React.DragEvent<HTMLDivElement>, stageId: string) => {
        e.dataTransfer.setData("stageId", stageId);
        e.dataTransfer.effectAllowed = "move";
        setTimeout(() => {
            setDraggedStageId(stageId);
        }, 0);
    };

    const handleDragEnd = () => {
        setDraggedStageId(null);
        setDragOverStageId(null);
    };

    const handleColumnDrop = (e: React.DragEvent<HTMLDivElement>, targetStageId: string) => {
        const droppedStageId = e.dataTransfer.getData("stageId");
        if (droppedStageId && droppedStageId !== targetStageId && job) {
            const currentStageIds = job.pipeline.map(s => s.id);
            const draggedIndex = currentStageIds.indexOf(droppedStageId);
            const targetIndex = currentStageIds.indexOf(targetStageId);

            const newOrderedIds = [...currentStageIds];
            const [removed] = newOrderedIds.splice(draggedIndex, 1);
            newOrderedIds.splice(targetIndex, 0, removed);
            
            const reorderedPipeline = newOrderedIds.map(id => job.pipeline.find(s => s.id)!);
            setJob(prev => prev ? {...prev, pipeline: reorderedPipeline} : null);

            reorderStages({ jobId, orderedStageIds: newOrderedIds });
        }
    };
    
    if (isLoading) {
        return <PipelineSkeleton />;
    }

    if (error || !job) {
        return <div className="text-center p-10 text-red-500">{error || "Job not found."}</div>;
    }

    return (
        <div className="relative h-[calc(100vh-8rem)]">
            <div className="flex gap-4 h-full overflow-x-auto pb-4">
                {job.pipeline.map(stage => (
                    draggedStageId === stage.id ? (
                        <div key={`${stage.id}-placeholder`} className="flex-shrink-0 w-72 rounded-xl bg-bex-darker border-2 border-dashed border-gray-700" />
                    ) : (
                        <PipelineColumn 
                            key={stage.id} 
                            stage={stage}
                            jobId={jobId}
                            onCardClick={setSelectedCandidateId}
                            onDragOver={handleDragOver}
                            onDrop={handleDrop}
                            isDragOver={dragOverStageId === stage.id && draggedStageId !== null && draggedStageId !== stage.id}
                            onColumnDragStart={handleColumnDragStart}
                            onDragEnd={handleDragEnd}
                        />
                    )
                ))}
                <AddStageColumn jobId={jobId} />
            </div>
            {selectedCandidateId && job && (
                <CandidateDetailView 
                    candidateId={selectedCandidateId}
                    job={job}
                    onClose={() => setSelectedCandidateId(null)}
                />
            )}
        </div>
    );
};