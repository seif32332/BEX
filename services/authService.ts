import { api } from './api';
import type { User } from '../types';

// This service is now a simpler wrapper around the main API service,
// which in turn communicates with the mock backend.
// It still holds the currently logged-in user in memory for quick access.
class AuthService {
    private user: User | null = null;
    private authPromise: Promise<User | null> | null = null;

    // Check session on app start
    checkSession(): Promise<User | null> {
        if (this.user) return Promise.resolve(this.user);
        if (this.authPromise) return this.authPromise;

        // The mock backend will simulate a logged-in session
        this.authPromise = api.auth.checkSession()
            .then(user => {
                this.user = user;
                return user;
            })
            .catch(() => {
                this.user = null;
                return null;
            })
            .finally(() => {
                this.authPromise = null;
            });
        return this.authPromise;
    }

    async login(credentials: {email: string, password: string}): Promise<User> {
        const user = await api.auth.login(credentials);
        this.user = user;
        return user;
    }

    async logout(): Promise<void> {
        // No need to call API since backend is mock, but we keep the async signature
        await api.auth.logout();
        this.user = null; 
    }

    isAuthenticated(): boolean {
        return this.user !== null;
    }

    getCurrentUserId(): string | null {
        return this.user?.id || null;
    }

    getCurrentUser(): User | null {
        return this.user;
    }
}

export const authService = new AuthService();
