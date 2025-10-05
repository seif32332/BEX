import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Conversation, ChatMessage, Attachment } from '../types';
import { authService } from '../services/authService';

// --- Simple global cache for conversations ---
let cachedConversations: Conversation[] | null = null;
let conversationsPromise: Promise<Conversation[]> | null = null;
const listeners = new Set<(convos: Conversation[]) => void>();

const broadcastUpdate = (newData: Conversation[]) => {
  cachedConversations = newData;
  listeners.forEach(listener => listener(newData));
};

export const getCachedConversations = () => cachedConversations;

export const addOptimisticMessageToCache = (conversationId: string, message: ChatMessage) => {
    if (!cachedConversations) return;
    const newCache = cachedConversations.map(c => {
        if (c.id === conversationId) {
            return { ...c, messages: [...c.messages, message] };
        }
        return c;
    });
    broadcastUpdate(newCache);
};

export const updateMessageInCache = (conversationId: string, tempId: string, finalMessage: ChatMessage) => {
    if (!cachedConversations) return;
    const newCache = cachedConversations.map(c => {
        if (c.id === conversationId) {
            const updatedMessages = c.messages.map(m => m.id === tempId ? finalMessage : m);
            return { ...c, messages: updatedMessages };
        }
        return c;
    });
    broadcastUpdate(newCache);
};


// --- Query Hook ---
export const useConversations = () => {
    const [data, setData] = useState<Conversation[] | null>(cachedConversations);
    const [isLoading, setIsLoading] = useState(!cachedConversations);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const onUpdate = (newData: Conversation[]) => setData(newData);
        listeners.add(onUpdate);
        return () => { listeners.delete(onUpdate); };
    }, []);

    useEffect(() => {
        if (!cachedConversations && !conversationsPromise) {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) {
                setIsLoading(false);
                return; // Don't fetch if not logged in
            }
            setIsLoading(true);
            conversationsPromise = api.fetchConversations()
                .then(convos => {
                    broadcastUpdate(convos);
                    setData(convos);
                    return convos;
                })
                .catch(err => {
                    setError("Failed to fetch conversations");
                    console.error(err);
                    throw err;
                })
                .finally(() => {
                    setIsLoading(false);
                    conversationsPromise = null;
                });
        }
    }, []);

    return { data, isLoading, error };
};

// --- Mutation Hook ---
const useMutation = <TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  options?: { 
    onMutate?: (variables: TVariables) => any;
    onSuccess?: (data: TData, variables: TVariables, context: any) => void; 
}) => {
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const mutate = (variables: TVariables, execOptions?: { onSuccess?: (data: TData) => void }) => {
    setIsPending(true);
    setError(null);
    const context = options?.onMutate?.(variables);

    mutationFn(variables)
      .then(data => {
        options?.onSuccess?.(data, variables, context);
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
};


export const useSendMessage = () => {
    return useMutation(api.sendMessage, {
        onMutate: ({ conversationId, content, attachment }) => {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) return; // Guard clause

            const tempId = `temp-${Date.now()}`;
            let optimisticAttachment: Attachment | undefined;

            if (attachment) {
                optimisticAttachment = {
                    url: URL.createObjectURL(attachment),
                    type: 'image',
                    name: attachment.name
                };
            }

            const optimisticMessage: ChatMessage = {
                id: tempId,
                author: currentUser,
                content,
                timestamp: 'الآن',
                type: attachment ? 'image' : 'text',
                attachment: optimisticAttachment,
                readBy: [currentUser.id]
            };
            addOptimisticMessageToCache(conversationId, optimisticMessage);
            return { tempId };
        },
        onSuccess: (newMessage, variables, context) => {
            // Replace the optimistic message with the real one
            updateMessageInCache(variables.conversationId, context.tempId, newMessage);
        }
    });
};