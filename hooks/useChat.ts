import { useState, useEffect } from 'react';
import { api } from '../services/api';
import type { Conversation, ChatMessage, Attachment, User, AnyProfile } from '../types';
import { authService } from '../services/authService';
import { socketService } from '../services/socketService';
import { generateAgentResponse } from '../services/geminiService';

// --- Simple global cache for conversations ---
let cachedConversations: Conversation[] | null = null;
let conversationsPromise: Promise<Conversation[]> | null = null;
const listeners = new Set<(convos: Conversation[]) => void>();

const broadcastUpdate = (newData: Conversation[]) => {
  cachedConversations = newData;
  listeners.forEach(listener => listener(newData));
};

export const getCachedConversations = () => cachedConversations;

const addMessageToCache = (conversationId: string, message: ChatMessage) => {
    if (!cachedConversations) return;
    const newCache = cachedConversations.map(c => {
        if (c.id === conversationId) {
            // Avoid adding duplicate messages
            if (c.messages.some(m => m.id === message.id)) return c;
            return { ...c, messages: [...c.messages, message] };
        }
        return c;
    });
    broadcastUpdate(newCache);
};

export const addOptimisticMessageToCache = (conversationId: string, message: ChatMessage) => {
   addMessageToCache(conversationId, message);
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
        
        const onNewMessage = (message: ChatMessage & { conversationId: string }) => {
            addMessageToCache(message.conversationId, message);
        };
        socketService.on('newMessage', onNewMessage);

        return () => { 
            listeners.delete(onUpdate); 
            socketService.off('newMessage', onNewMessage);
        };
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
  mutationFn: (variables: TVariables) => void,
  options?: { 
    onMutate?: (variables: TVariables) => any;
    onSuccess?: (data: TData, variables: TVariables, context: any) => void; 
}) => {
  const [isPending, setIsPending] = useState(false);

  const mutate = (variables: TVariables, execOptions?: { onSuccess?: (data: TData) => void }) => {
    setIsPending(true);
    const context = options?.onMutate?.(variables);

    // With WebSockets, the "mutation" is just emitting an event.
    // The server will broadcast the new message, and our listener will handle the success case.
    try {
        mutationFn(variables);
        // We can consider the emit successful from the client's perspective immediately.
        // The `onSuccess` from the listener will provide the true server confirmation.
         if (execOptions?.onSuccess) {
            // This is a bit of a hack to make the calling component's onSuccess work
            // without a direct response from the mutation function.
            setTimeout(() => execOptions.onSuccess?.(null as TData), 0);
        }
    } catch (err) {
        console.error("Socket emit failed:", err);
    } finally {
        setIsPending(false);
    }
  };

  return { mutate, isPending };
};


export const useSendMessage = () => {
    return useMutation(
      (variables: { conversationId: string; content: string; attachment: File | null }) => {
        // The actual mutation is now emitting a socket event.
        // We get the optimistic message from the onMutate context to send it.
        const currentUser = authService.getCurrentUser();
        if (!currentUser) return;

        const tempId = `temp-${Date.now()}`;
        let optimisticAttachment: Attachment | undefined;
        let fileDataUrl: string | undefined;

        const handleSend = (dataUrl?: string) => {
             if (attachment) {
                optimisticAttachment = {
                    url: dataUrl || '',
                    type: 'image',
                    name: attachment.name
                };
            }

            const message: Omit<ChatMessage, 'id'> & { conversationId: string; tempId: string; } = {
                conversationId: variables.conversationId,
                tempId,
                author: currentUser,
                content: variables.content,
                timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
                type: attachment ? 'image' : 'text',
                attachment: optimisticAttachment,
                readBy: [currentUser.id]
            };
            socketService.emit('sendMessage', message);
        };
        
        const { attachment } = variables;
        if (attachment) {
            const reader = new FileReader();
            reader.onload = (e) => {
                handleSend(e.target?.result as string);
            };
            reader.readAsDataURL(attachment);
        } else {
            handleSend();
        }
      }, {
        onMutate: ({ conversationId, content, attachment }) => {
            const currentUser = authService.getCurrentUser();
            if (!currentUser) return;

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
        }
    });
};