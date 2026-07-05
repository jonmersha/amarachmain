import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, onSnapshot, where } from '../../lib/db';
import { db } from '../../lib/db';
import { JobPosting } from '../../types';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Clock, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { useLanguage } from '../../App';

export const CareersPage = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const { t } = useLanguage();

  useEffect(() => {
    const q = query(
      collection(db, 'jobs'),
      where('status', '==', 'open'),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      const items: JobPosting[] = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() } as JobPosting));
      setJobs(items);
      setLoading(false);
    });

    return unsub;
  }, []);

  return (
    <div className="py-24 bg-slate-50 min-h-screen">
      <div className="max-w-4xl mx-auto px-6 space-y-12">
        <div className="flex flex-col items-center text-center gap-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-primary/10 text-brand-primary text-sm font-bold uppercase tracking-wider">
            <Briefcase size={16} />
            {t('careers')}
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight">Join Our Team</h1>
          <p className="text-xl text-slate-600 max-w-2xl leading-relaxed">
            Help us build the future of financial empowerment. We're looking for passionate individuals to join our growing team.
          </p>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500 flex flex-col items-center gap-4">
             <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin" />
             <p className="font-medium animate-pulse">Loading opportunities...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20 px-6 border border-slate-200 border-dashed rounded-3xl bg-white shadow-sm">
            <div className="mx-auto w-20 h-20 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mb-6">
              <Briefcase size={36} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No open positions right now</h3>
            <p className="text-slate-500 max-w-sm mx-auto">Please check back later or follow us on social media for future opportunities.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {jobs.map(job => (
              <Link 
                key={job.id} 
                to={`/careers/${job.id}`}
                className="group block p-6 md:p-8 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-brand-primary/30 transition-all duration-300"
              >
                <div className="flex flex-col md:flex-row justify-between gap-6">
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-slate-100 rounded-full text-xs font-semibold text-slate-600 uppercase tracking-widest border border-slate-200">
                        {job.department}
                      </span>
                      <span className="text-sm font-medium text-slate-400 flex items-center gap-1.5">
                        <Clock size={14} />
                        {(() => {
                          try {
                            if (!job.createdAt) return '';
                            if (typeof job.createdAt.toDate === 'function') return format(job.createdAt.toDate(), 'MMM d, yyyy');
                            if (job.createdAt.seconds) return format(new Date(job.createdAt.seconds * 1000), 'MMM d, yyyy');
                            return format(new Date(job.createdAt), 'MMM d, yyyy');
                          } catch (e) {
                            return '';
                          }
                        })()}
                      </span>
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 group-hover:text-brand-primary transition-colors">
                      {job.title}
                    </h2>
                    <div className="flex flex-wrap items-center gap-4 text-slate-600">
                      <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <MapPin size={16} className="text-slate-400" />
                        <span className="font-medium">{job.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                        <Briefcase size={16} className="text-slate-400" />
                        <span className="font-medium capitalize">{job.type.replace('-', ' ')}</span>
                      </div>
                    </div>
                  </div>
                  <div className="md:self-center">
                    <div className="w-12 h-12 rounded-full bg-slate-50 group-hover:bg-brand-primary flex items-center justify-center text-slate-400 group-hover:text-white transition-all shadow-sm group-hover:shadow-brand-primary/20">
                      <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
