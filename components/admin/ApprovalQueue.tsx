import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import type { VerificationRequest, Deal, JobOpening, ViewType } from '../../types';
import { useI18n } from '../../hooks/useI18n';
import { RejectModal } from './RejectModal';
import { useUpdateVerificationStatus, useUpdateDealStatus, useUpdateJobStatus } from '../../hooks/useMutations';
import { VerificationBadge } from '../VerificationBadge';
import { DocumentTextIcon } from '../icons/Icons';

type QueueType = 'verification' | 'deal' | 'job';
type QueueItem = VerificationRequest | Deal | JobOpening;

interface ApprovalQueueProps {
    type: QueueType;
    onAction: () => void;
    setActiveView: (view: ViewType) => void;
}

export const ApprovalQueue: React.FC<ApprovalQueueProps> = ({ type, onAction, setActiveView }) => {
    const [items, setItems] = useState<QueueItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [rejectingItem, setRejectingItem] = useState<QueueItem | null>(null);
    const { t } = useI18n();

    const { mutate: updateVerification } = useUpdateVerificationStatus();
    const { mutate: updateDeal } = useUpdateDealStatus();
    const { mutate: updateJob } = useUpdateJobStatus();

    useEffect(() => {
        setIsLoading(true);
        let fetchPromise: Promise<QueueItem[]>;
        switch (type) {
            case 'verification': fetchPromise = api.fetchPendingVerifications(); break;
            case 'deal': fetchPromise = api.fetchPendingDeals(); break;
            case 'job': fetchPromise = api.fetchPendingJobs(); break;
        }
        fetchPromise.then(setItems).finally(() => setIsLoading(false));
    }, [type]);
    
    const handleApprove = (item: QueueItem) => {
        if (!window.confirm(`Are you sure you want to approve this ${type}?`)) return;
        switch (type) {
            case 'verification': updateVerification({ requestId: item.id, status: 'approved' }, { onSuccess: onAction }); break;
            case 'deal': updateDeal({ dealId: item.id, status: 'approved' }, { onSuccess: onAction }); break;
            case 'job': updateJob({ jobId: item.id, status: 'approved' }, { onSuccess: onAction }); break;
        }
    };

    const handleReject = (reason: string) => {
        if (!rejectingItem) return;
        switch (type) {
            case 'verification': updateVerification({ requestId: rejectingItem.id, status: 'rejected', reason }, { onSuccess: onAction }); break;
            case 'deal': updateDeal({ dealId: rejectingItem.id, status: 'rejected', reason }, { onSuccess: onAction }); break;
            case 'job': updateJob({ jobId: rejectingItem.id, status: 'rejected', reason }, { onSuccess: onAction }); break;
        }
        setRejectingItem(null);
    };

    const renderHeaders = () => {
        const baseHeaders = [{ key: 'actions', label: t('actions') }];
        switch (type) {
            case 'verification': return [{key: 'user', label: t('user')}, {key: 'tier', label: t('requestedTier')}, {key: 'docs', label: t('documents')}, ...baseHeaders];
            case 'deal': return [{key: 'title', label: t('dealTitle')}, {key: 'company', label: t('company')}, {key: 'goal', label: t('fundingGoal')}, ...baseHeaders];
            case 'job': return [{key: 'title', label: t('jobTitle')}, {key: 'company', label: t('company')}, {key: 'location', label: t('location')}, ...baseHeaders];
        }
    };
    
    const renderRow = (item: QueueItem) => {
        const baseCells = {
            actions: (
                <div className="flex gap-2">
                    <button onClick={() => handleApprove(item)} className="px-3 py-1 text-xs font-bold rounded-full bg-green-500/10 text-green-400 hover:bg-green-500/20">
                        {t('approve')}
                    </button>
                    <button onClick={() => setRejectingItem(item)} className="px-3 py-1 text-xs font-bold rounded-full bg-red-500/10 text-red-400 hover:bg-red-500/20">
                        {t('reject')}
                    </button>
                </div>
            )
        };
        switch (type) {
            case 'verification':
                const req = item as VerificationRequest;
                return {
                    user: <button onClick={() => setActiveView('profile')} className="hover:underline font-semibold">{req.user.name}</button>,
                    tier: <VerificationBadge tier={req.tier} />,
                    docs: <div className="flex gap-2">
                            {req.documents.id_document && <a href="#" className="text-blue-400 hover:underline">ID</a>}
                            {req.documents.business_license && <a href="#" className="text-blue-400 hover:underline">License</a>}
                          </div>,
                    ...baseCells
                };
            case 'deal':
                 const deal = item as Deal;
                 return {
                    title: <button onClick={() => setActiveView('deals')} className="hover:underline font-semibold">{deal.title}</button>,
                    company: deal.companyId,
                    goal: deal.fundingGoal.toLocaleString('ar-SA', { style: 'currency', currency: 'SAR'}),
                    ...baseCells
                 };
            case 'job':
                 const job = item as JobOpening;
                 return {
                    title: <button onClick={() => setActiveView('jobs')} className="hover:underline font-semibold">{job.title}</button>,
                    company: job.companyId,
                    location: job.location,
                    ...baseCells
                 };
        }
    };

    const headers = renderHeaders();

    return (
        <div>
             {rejectingItem && <RejectModal onClose={() => setRejectingItem(null)} onSubmit={handleReject} />}
            <h1 className="text-2xl font-bold mb-6">{t(type === 'verification' ? 'pendingVerifications' : type === 'deal' ? 'pendingDeals' : 'pendingJobs')}</h1>
            
            {isLoading ? <p>{t('loading')}</p> : items.length === 0 ? <p>{t('noPendingItems')}</p> : (
                <div className="bg-bex-light dark:bg-bex-dark rounded-lg border border-gray-200 dark:border-gray-800/50 overflow-hidden">
                    <table className="w-full text-sm text-right">
                        <thead className="bg-bex-lighter dark:bg-bex-darker">
                            <tr>
                                {headers.map(h => <th key={h.key} className="p-3 font-semibold text-bex-gray-text dark:text-bex-gray">{h.label}</th>)}
                            </tr>
                        </thead>
                        <tbody>
                            {items.map(item => {
                                const cells = renderRow(item);
                                return (
                                    <tr key={item.id} className="border-b border-gray-200 dark:border-gray-800/50">
                                        {headers.map(h => <td key={`${item.id}-${h.key}`} className="p-3 align-middle">{cells[h.key as keyof typeof cells]}</td>)}
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};