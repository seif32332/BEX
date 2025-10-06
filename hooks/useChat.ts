import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Conversation, ChatMessage, Attachment, User, AnyProfile } from '../types';
import { authService } from '../services/authService';
import { socketService } from '../services/socketService';
import { generateAgentResponse } from '../services/geminiService';


// --- Query Hook ---
export const useConversations = () => {
    const [data, setData] = useState<Conversation[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        
        api.fetchConversations()
            .then(convos => {
                if(isMounted) setData(convos);
            })
            .catch(err => {
                if(isMounted) setError("Failed to fetch conversations");
                console.error(err);
            })
            .finally(() => {
                if(isMounted) setIsLoading(false);
            });

        // Subscribe to real-time updates from the socket service
        const onConversationsUpdate = (updatedConversations: Conversation[]) => {
            if (isMounted) {
                setData(updatedConversations);
            }
        };
        socketService.on('conversations-updated', onConversationsUpdate);

        return () => { 
            isMounted = false;
            socketService.off('conversations-updated', onConversationsUpdate);
        };
    }, []);

    return { data, isLoading, error };
};

// --- Mutation Hook ---
const useMutation = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
) => {
  const [isPending, setIsPending] = useState(false);

  const mutate = (variables: TVariables, execOptions?: { onSuccess?: (data: TData) => void }) => {
    setIsPending(true);
    mutationFn(variables)
        .then(data => {
            execOptions?.onSuccess?.(data);
        })
        .catch(console.error)
        .finally(() => {
            setIsPending(false);
        });
  };

  return { mutate, isPending };
};


export const useSendMessage = () => {
    return useMutation(
      (variables: { conversationId: string; content: string; attachment: File | null }) => {
        return api.sendMessage(variables);
      }
    );
};