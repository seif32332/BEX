import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { VerificationRequest } from '../types';

// --- Query Hook ---
export const useVerificationStatus = () => {
    const [status, setStatus] = useState<VerificationRequest | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refetch = () => {
        setIsLoading(true);
        api.fetchVerificationStatus()
            .then(data => {
                setStatus(data);
            })
            .catch(err => {
                console.error("Failed to fetch verification status:", err);
                setError("Could not load verification status.");
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    useEffect(() => {
        refetch();
        
        // Poll for updates to simulate real-time status changes
        const intervalId = setInterval(refetch, 5000); // Check every 5 seconds
        return () => clearInterval(intervalId);
    }, []);

    return { data: status, isLoading, error, refetch };
};


// --- Mutation Hook ---
const useMutation = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: { onSuccess?: (data: TData, variables: TVariables) => void; }
) => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = (variables: TVariables, execOptions?: { onSuccess?: (data: TData) => void }) => {
    setIsPending(true);
    setError(null);

    mutationFn(variables)
      .then(data => {
        options?.onSuccess?.(data, variables);
        execOptions?.onSuccess?.(data);
      })
      .catch(err => {
        setError(err);
        console.error("Mutation failed:", err);
      })
      .finally(() => {
        setIsPending(false);
      });
  };

  return { mutate, isPending, error };
}

export const useSubmitVerification = () => {
  return useMutation(api.submitVerification);
};