
import React from 'react';

export const Home: React.FC = () => {
  return (
    <section className="py-10 bg-bex-light dark:bg-bex-dark rounded-2xl p-6 border border-gray-200 dark:border-gray-800/50">
      <h1 className="text-2xl font-bold mb-2">أهلًا بك في Bex</h1>
      <p className="text-bex-gray-text dark:text-bex-gray">شبكة تواصل اجتماعي لروّاد الأعمال والمستثمرين.</p>
      <p className="mt-4">استخدم شريط التنقل أعلاه لاستكشاف المنشورات والصفقات والغرف والمزيد.</p>
    </section>
  );
}