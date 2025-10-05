import type { ChatMessage, Conversation, User, AnyProfile } from '../types';
import { generateAgentResponse } from './geminiService';
import { getCachedConversations } from '../hooks/useChat';

type EventCallback = (...args: any[]) => void;

class SocketService {
    private eventListeners: Map<string, Set<EventCallback>> = new Map();
    private isConnected: boolean = false;
    private userId: string | null = null;
    private roomUpdateInterval: number | null = null;

    connect(userId: string) {
        if (this.isConnected) return;
        this.userId = userId;
        this.isConnected = true;
        console.log(`Socket service connected for user: ${userId}`);
        this.startRoomUpdates();
    }

    disconnect() {
        if (!this.isConnected) return;
        this.isConnected = false;
        this.userId = null;
        console.log("Socket service disconnected");
        this.stopRoomUpdates();
        this.eventListeners.clear();
    }

    on(event: string, callback: EventCallback) {
        if (!this.eventListeners.has(event)) {
            this.eventListeners.set(event, new Set());
        }
        this.eventListeners.get(event)!.add(callback);
    }

    off(event: string, callback: EventCallback) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event)!.delete(callback);
        }
    }

    emit(event: string, ...args: any[]) {
        if (!this.isConnected) {
            console.error("Socket not connected. Cannot emit event.");
            return;
        }
        // Simulate sending the event to the server
        console.log(`[Socket Emit: ${event}]`, args[0]);

        // --- Simulate Server Logic ---
        if (event === 'sendMessage') {
            this.handleSendMessage(args[0]);
        }
    }

    private emitToClient(event: string, ...args: any[]) {
        if (this.eventListeners.has(event)) {
            this.eventListeners.get(event)!.forEach(callback => {
                try {
                    callback(...args);
                } catch (error) {
                    console.error(`Error in socket event listener for ${event}:`, error);
                }
            });
        }
    }

    private async handleSendMessage(messageData: Omit<ChatMessage, 'id'> & { conversationId: string; tempId: string; }) {
        // 1. Simulate server receiving the message and broadcasting it back with a real ID.
        const finalMessage: ChatMessage & { conversationId: string } = {
            ...messageData,
            id: `msg-${Date.now()}`, // Replace tempId with a "real" ID from the server
            timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        };
        
        // Simulate broadcasting to all clients in the conversation (including the sender for confirmation)
        setTimeout(() => {
            this.emitToClient('newMessage', finalMessage);
        }, 300); // Small delay to simulate network latency

        // 2. Simulate AI Agent response if applicable
        const conversations = getCachedConversations();
        const conversation = conversations?.find(c => c.id === messageData.conversationId);
        if (!conversation) return;

        const otherParticipant = conversation.participants.find(p => p.id !== this.userId);
        
        // Check if the other participant is a company with an AI agent enabled.
        // This is a hacky way to check, a real profile object would be better.
        const profile = otherParticipant as User & { role: string, aiAgent?: { enabled: boolean, systemInstruction: string }};

        if (profile.role === 'company' && profile.aiAgent?.enabled) {
            setTimeout(async () => {
                const history = [...conversation.messages, finalMessage];
                const aiResponseContent = await generateAgentResponse(
                    profile.aiAgent!.systemInstruction,
                    history,
                    this.userId!
                );

                const aiMessage: ChatMessage & { conversationId: string } = {
                    id: `msg-ai-${Date.now()}`,
                    conversationId: messageData.conversationId,
                    author: otherParticipant!,
                    content: aiResponseContent,
                    timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
                    type: 'text',
                    readBy: []
                };
                this.emitToClient('newMessage', aiMessage);
            }, 1500 + Math.random() * 1000); // Simulate AI thinking time
        }
    }

    private startRoomUpdates() {
        if (this.roomUpdateInterval) return;
        this.roomUpdateInterval = window.setInterval(() => {
            // Simulate a random room getting a listener count update
            const roomId = `r${Math.ceil(Math.random() * 4)}`;
            const listenersCount = Math.floor(5 + Math.random() * 50);
            this.emitToClient('roomUpdate', { id: roomId, listenersCount });
        }, 3000); // Update every 3 seconds
    }

    private stopRoomUpdates() {
        if (this.roomUpdateInterval) {
            clearInterval(this.roomUpdateInterval);
            this.roomUpdateInterval = null;
        }
    }
}

export const socketService = new SocketService();
