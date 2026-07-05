import React from 'react';
import { useLanguage } from '../../App';

export const LegalPage = ({ title }: { title: string }) => {
  const { t } = useLanguage();
  return (
    <div className="py-24 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-6 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold mb-6 text-slate-900">{title}</h1>
        <div className="prose prose-slate max-w-none text-slate-600">
          <p>This is a placeholder page for the {title}. This content should be replaced with the actual legal text.</p>
        </div>
      </div>
    </div>
  );
};
