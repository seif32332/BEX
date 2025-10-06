import { useState, useEffect } from 'react';
import { api } from '../services/api';
// FIX: Replaced deprecated backendService with socketService to fix module import error and align with app's real-time architecture.
import { socketService } from '../services/socketService';
import { authService } from '../services/authService';
import type { Wallet, AnyProfile } from '../types';

export const useWallet = () => {
    const [wallet, setWallet] = useState<Wallet | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const currentUserId = authService.getCurrentUserId();

    useEffect(() => {
        if (!currentUserId) {
            setIsLoading(false);
            return;
        }

        let isMounted = true;
        
        api.fetchWallet(currentUserId)
            .then(data => {
                if (isMounted) setWallet(data);
            })
            .catch(err => {
                console.error("Failed to fetch wallet:", err);
                if (isMounted) setError("Could not load wallet.");
            })
            .finally(() => {
                if (isMounted) setIsLoading(false);
            });

        // The wallet balance is part of the user's profile.
        // So we listen to profile updates to keep the wallet in sync.
        const handleProfileUpdate = (updatedProfile: AnyProfile) => {
            if (isMounted && updatedProfile.user.id === currentUserId) {
                setWallet(updatedProfile.wallet);
            }
        };

        // FIX: Replaced usage of deprecated backendService with socketService.
        socketService.on('profile-updated', handleProfileUpdate);

        return () => {
            isMounted = false;
            // FIX: Replaced usage of deprecated backendService with socketService.
            socketService.off('profile-updated', handleProfileUpdate);
        };

    }, [currentUserId]);

    return { wallet, isLoading, error };
};
