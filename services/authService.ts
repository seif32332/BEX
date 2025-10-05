import { api } from './api';
import type { User } from '../types';

class AuthService {
    private user: User | null = null;
    private authPromise: Promise<User | null> | null = null;

    // Check session on app start
    checkSession(): Promise<User | null> {
        // If user object exists, we're authenticated
        if (this.user) return Promise.resolve(this.user);

        // If a check is already in progress, return the existing promise
        if (this.authPromise) return this.authPromise;

        // Start a new session check
        this.authPromise = api.auth.checkSession()
            .then(user => {
                this.user = user;
                this.authPromise = null;
                return user;
            })
            .catch(() => {
                // API call failed (e.g., 401 Unauthorized), so we're not logged in
                this.user = null;
                this.authPromise = null;
                return null;
            });
        return this.authPromise;
    }

    async login(credentials: {email: string, password: string}): Promise<User> {
        const user = await api.auth.login(credentials);
        this.user = user;
        return user;
    }

    async logout(): Promise<void> {
        await api.auth.logout();
        this.user = null; // Clear user state on the client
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