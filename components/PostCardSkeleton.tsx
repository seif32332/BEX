import React from 'react';

export const PostCardSkeleton: React.FC = () => (
  <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50 animate-pulse">
    <div className="flex items-start space-x-4 space-x-reverse">
      <div className="h-12 w-12 rounded-full bg-gray-300 dark:bg-gray-700"></div>
      <div className="flex-1 space-y-2 pt-1">
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/3"></div>
        <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/4"></div>
      </div>
    </div>
    <div className="my-4 space-y-3">
      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full"></div>
      <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6"></div>
    </div>
    <div className="h-48 bg-gray-300 dark:bg-gray-700 rounded-xl mt-4"></div>
    <div className="mt-4 flex justify-around border-t border-gray-200 dark:border-gray-800 pt-3">
        <div className="h-6 w-16 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="h-6 w-16 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
        <div className="h-6 w-16 bg-gray-300 dark:bg-gray-700 rounded-full"></div>
    </div>
  </div>
);
