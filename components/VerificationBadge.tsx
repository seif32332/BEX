import React from 'react';
import { CheckBadgeIcon } from './icons/Icons';
import type { VerificationTier } from '../types';

interface VerificationBadgeProps {
    tier: VerificationTier;
    className?: string;
}

export const VerificationBadge: React.FC<VerificationBadgeProps> = ({ tier, className = 'h-5 w-5' }) => {
    if (tier === 'none') {
        return null;
    }

    const tierClasses = {
        blue: 'text-blue-500',
        gold: 'text-bex-accent',
        black: 'text-gray-800 dark:text-white',
    };

    const classes = `${tierClasses[tier]} ${className}`;

    return <CheckBadgeIcon className={classes} />;
};