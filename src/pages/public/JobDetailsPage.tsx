import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { doc, getDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { JobPosting } from '../../types';
import { Briefcase, MapPin, Clock, ArrowLeft, Share2, Facebook, Twitter, Linkedin, MessageCircle } from 'lucide-react';
import { format } from 'date-fns';
import ReactMarkdown from 'react-markdown';

export const JobDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [job, setJob] = useState<JobPosting | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchJob = async () => {
      try {
        const docRef = doc(db, 'jobs', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().status === 'open') {
          setJob({ id: docSnap.id, ...docSnap.data() } as JobPosting);
        } else {
          navigate('/careers');
        }
      } catch (e) {
        console.error("Error fetching job:", e);
      }
      setLoading(false);
    };
    fetchJob();
  }, [id, navigate]);

  if (loading) {
    return (
      <div className="py-32 bg-slate-50 min-h-screen text-center">
        <div className="w-8 h-8 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-slate-500 font-medium">Loading details...</p>
      </div>
    );
  }

  if (!job) return null;

  const currentUrl = window.location.href;
  const shareText = `Check out this job opportunity: ${job.title} at Amarach SACCO`;

  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(shareText)}`,
    linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(currentUrl)}&title=${encodeURIComponent(job.title)}`,
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' ' + currentUrl)}`
  };

  return (
    <div className="py-24 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-6">
        <Link to="/careers" className="inline-flex items-center gap-2 text-slate-500 hover:text-brand-primary font-medium transition-colors mb-8 group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Careers
        </Link>
        
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-8 md:p-12 border-b border-slate-100 bg-slate-900 text-white">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-6">
              <span className="px-4 py-1.5 bg-brand-primary/20 text-brand-primary rounded-full text-sm font-bold uppercase tracking-widest border border-brand-primary/30 w-fit">
                {job.department}
              </span>
              <span className="text-sm font-medium text-slate-400 flex items-center gap-2">
                <Clock size={16} /> Posted on {(() => {
                  try {
                    if (!job.createdAt) return '';
                    if (typeof job.createdAt.toDate === 'function') return format(job.createdAt.toDate(), 'MMMM d, yyyy');
                    if (job.createdAt.seconds) return format(new Date(job.createdAt.seconds * 1000), 'MMMM d, yyyy');
                    return format(new Date(job.createdAt), 'MMMM d, yyyy');
                  } catch (e) {
                    return '';
                  }
                })()}
              </span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-extrabold mb-8 leading-tight">{job.title}</h1>
            
            <div className="flex flex-wrap items-center gap-6 text-slate-300">
              <div className="flex items-center gap-2">
                <MapPin size={20} className="text-slate-500" />
                <span className="text-lg">{job.location}</span>
              </div>
              <div className="w-1.5 h-1.5 rounded-full bg-slate-700 hidden md:block"></div>
              <div className="flex items-center gap-2">
                <Briefcase size={20} className="text-slate-500" />
                <span className="text-lg capitalize">{job.type.replace('-', ' ')}</span>
              </div>
            </div>
          </div>
          
          <div className="p-8 md:p-12">
            <div className="prose prose-slate max-w-none prose-headings:text-slate-900 prose-a:text-brand-primary hover:prose-a:text-brand-secondary">
              <ReactMarkdown>{job.description}</ReactMarkdown>
            </div>
            
            <div className="mt-16 pt-8 border-t border-slate-200">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2 mb-6">
                <Share2 size={20} className="text-slate-400" />
                Share this opportunity
              </h3>
              <div className="flex items-center gap-4">
                <a href={shareLinks.linkedin} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-[#0077b5]/10 text-[#0077b5] flex items-center justify-center hover:bg-[#0077b5] hover:text-white transition-all hover:-translate-y-1">
                  <Linkedin size={22} />
                </a>
                <a href={shareLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center hover:bg-black hover:text-white transition-all hover:-translate-y-1">
                  <Twitter size={22} />
                </a>
                <a href={shareLinks.facebook} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-[#1877f2]/10 text-[#1877f2] flex items-center justify-center hover:bg-[#1877f2] hover:text-white transition-all hover:-translate-y-1">
                  <Facebook size={22} />
                </a>
                <a href={shareLinks.whatsapp} target="_blank" rel="noopener noreferrer" className="w-12 h-12 rounded-full bg-[#25d366]/10 text-[#25d366] flex items-center justify-center hover:bg-[#25d366] hover:text-white transition-all hover:-translate-y-1">
                  <MessageCircle size={22} />
                </a>
              </div>
            </div>
            
            <div className="mt-12 bg-slate-50 p-8 rounded-2xl border border-slate-200 text-center">
              <h3 className="text-xl font-bold text-slate-900 mb-3">Ready to join us?</h3>
              <p className="text-slate-600 mb-6">Send your resume and cover letter to <a href="mailto:careers@amarachsacco.com" className="text-brand-primary font-bold hover:underline">careers@amarachsacco.com</a> with the job title as the subject line.</p>
              <a href="mailto:careers@amarachsacco.com" className="inline-block px-8 py-4 bg-brand-primary hover:bg-brand-secondary text-white font-bold rounded-xl shadow-sm hover:shadow-md transition-all hover:-translate-y-0.5">
                Apply Now via Email
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
