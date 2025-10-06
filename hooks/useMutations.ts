import { useState } from 'react';
import { api } from '../services/api';
import type { Post, Comment, AnyProfile, Deal, JobOpening, Candidate, Interview, InterviewFeedback, Wallet, VerificationRequest, CandidateAIAnalysis } from '../types';

// A generic hook to simulate useMutation from React Query
function useMutation<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>
) {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = (variables: TVariables, options?: { onSuccess?: (data: TData) => void, onError?: (error: Error) => void }) => {
    setIsPending(true);
    setError(null);
    
    mutationFn(variables)
      .then(data => {
        options?.onSuccess?.(data as TData);
      })
      .catch(err => {
        const error = err instanceof Error ? err : new Error('An unknown error occurred');
        setError(error);
        options?.onError?.(error);
        console.error("Mutation failed:", error);
      })
      .finally(() => {
        setIsPending(false);
      });
  };

  return { mutate, isPending, error };
}

// Specific mutation hooks are now simpler. They just call the API.
// The UI will update reactively because the backend service emits an event
// and the usePosts hook will catch it and update the state.
export const useCreatePost = () => {
  return useMutation(api.createPost);
};

export const useToggleLike = () => {
  return useMutation(api.toggleLike);
};

export const useAddComment = () => {
  return useMutation(api.addComment);
};

export const useSharePost = () => {
  return useMutation(api.sharePost);
};

export const useUpdateProfile = () => {
    return useMutation((vars: { userId: string, data: Partial<AnyProfile> }) => 
        api.updateProfile(vars.userId, vars.data)
    );
};

export const useFollowUser = () => {
    return useMutation(api.followUser);
};

export const useUnfollowUser = () => {
    return useMutation(api.unfollowUser);
};

export const useCreateDeal = () => {
    return useMutation(api.createDeal);
}

export const useInvestInDeal = () => {
    return useMutation((variables: { dealId: string, amount: number }) =>
        api.investInDeal(variables)
    );
};

export const useUpdateWalletBalance = () => {
    return useMutation((variables: { userId: string, amount: number, type: 'deposit' | 'withdraw' }) =>
        api.updateWalletBalance(variables)
    );
};

export const useSubscribeToTier = () => {
    return useMutation((tier: 'blue' | 'gold') => api.subscribeToTier(tier));
};


// --- HIRING MUTATIONS ---

export const useGenerateCandidateAnalysis = () => {
    return useMutation((candidateId: string) => api.generateCandidateAnalysis(candidateId));
};

export const useCreateJob = () => {
    return useMutation((jobData: Omit<JobOpening, 'id' | 'companyId' | 'pipeline' | 'totalCandidates' | 'newCandidates' | 'reviewStatus' | 'rejectionReason'>) =>
        api.createJob(jobData)
    );
};

export const useMoveCandidate = () => {
    return useMutation((variables: { candidateId: string, targetStageId: string, jobId: string }) =>
        api.moveCandidate(variables)
    );
};

export const useAddNoteToCandidate = () => {
    return useMutation((variables: { candidateId: string, content: string }) =>
        api.addNoteToCandidate(variables)
    );
};

export const useScheduleInterview = () => {
    return useMutation((variables: { candidateId: string, jobId: string, type: Interview['type'], link: string, scheduledAt: string, interviewerIds: string[] }) =>
        api.scheduleInterview(variables)
    );
};

export const useSubmitInterviewFeedback = () => {
    return useMutation((variables: { candidateId: string, interviewId: string, feedback: Omit<InterviewFeedback, 'id' | 'interviewer' | 'submittedAt'> }) =>
        api.submitInterviewFeedback(variables)
    );
};

export const useAddStage = () => {
    return useMutation(api.addStage);
};

export const useRenameStage = () => {
    return useMutation(api.renameStage);
};

export const useDeleteStage = () => {
    return useMutation(api.deleteStage);
};

export const useReorderStages = () => {
    return useMutation(api.reorderStages);
};

// --- ADMIN MUTATIONS ---

export const useUpdateVerificationStatus = () => {
    return useMutation((variables: { requestId: string, status: 'approved' | 'rejected', reason?: string }) =>
        api.updateVerificationStatus(variables)
    );
};

export const useUpdateDealStatus = () => {
    return useMutation((variables: { dealId: string, status: 'approved' | 'rejected', reason?: string }) =>
        api.updateDealStatus(variables)
    );
};

export const useUpdateJobStatus = () => {
    return useMutation((variables: { jobId: string, status: 'approved' | 'rejected', reason?: string }) =>
        api.updateJobStatus(variables)
    );
};