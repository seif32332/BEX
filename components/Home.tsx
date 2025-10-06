import React from 'react';
import { useI18n } from '../hooks/useI18n';

export const Home: React.FC = () => {
  const { t } = useI18n();
  return (
    <section className="py-10 bg-bex-light dark:bg-bex-dark rounded-2xl p-6 border border-gray-200 dark:border-gray-800/50">
      <h1 className="text-2xl font-bold mb-2">Welcome to Bex</h1>
      <p className="text-bex-gray-text dark:text-bex-gray">A social network for entrepreneurs and investors.</p>
      <p className="mt-4">Use the navigation bar above to explore posts, deals, rooms, and more.</p>
    </section>
  );
}
