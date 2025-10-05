import React from 'react';

export const StatItem: React.FC<{ value: string | number; label: string }> = ({ value, label }) => (
    <div className="text-center">
        <p className="text-xl font-bold text-bex-dark-text dark:text-bex-light-gray">{value}</p>
        <p className="text-sm text-bex-gray-text dark:text-bex-gray">{label}</p>
    </div>
);