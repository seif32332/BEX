import type { ChatMessage, Conversation, User, AnyProfile } from '../types';

type EventCallback = (...args: any[]) => void;

class SocketService {
    private eventListeners: Map<string, Set<EventCallback>> = new Map();
    private isConnected: boolean = false;
    private userId: string | null = null;

    connect(userId: string) {
        if (this.isConnected) return;
        this.userId = userId;
        this.isConnected = true;
        console.log(`[Socket service connected for user: ${userId}]`);
    }

    disconnect() {
        if (!this.isConnected) return;
        this.isConnected = false;
        this.userId = null;
        console.log("Socket service disconnected");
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

    // Emit is now a generic event broadcaster.
    // It simulates a server push with a short delay.
    emit(event: string, ...args: any[]) {
        if (!this.isConnected) {
            console.error("Socket not connected. Cannot emit event.");
            return;
        }
        
        console.log(`[Socket Emit: ${event}]`, args[0]);

        // Simulate network latency before the client "receives" the update.
        setTimeout(() => {
            this.emitToClient(event, ...args);
        }, 150);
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
}

export const socketService = new SocketService();