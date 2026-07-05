import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { db } from '../../lib/db';
import { cn, getYouTubeEmbedUrl } from '../../lib/utils';
import { collection, query, orderBy, onSnapshot, where } from '../../lib/db';
import { Bell, FileText, Settings, Megaphone, ArrowRight } from 'lucide-react';
import { useAuth } from '../../App';
import { NewsUpdate } from '../../types';
import { format } from 'date-fns';
import { Card } from '../../components/ui';
import { useNavigate } from 'react-router-dom';

export const NewsPage = () => {
  const { profile, isStaff, isMember, user } = useAuth();
  const [updates, setUpdates] = useState<NewsUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const q = query(
      collection(db, 'news_updates'),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snap) => {
      const items: NewsUpdate[] = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() } as NewsUpdate));
      
      const filtered = items.filter(item => {
        if (item.status !== 'published') return false;
        if (item.targetAudience === 'all') return true;
        if (user && item.targetAudience === 'members' && isMember) return true;
        if (user && item.targetAudience === 'staff' && isStaff) return true;
        return false;
      });
      
      setUpdates(filtered);
      setLoading(false);
    });
    return unsub;
  }, [isStaff, isMember, user]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'notification': return <Bell className="text-amber-500" size={24} />;
      case 'news': return <FileText className="text-blue-500" size={24} />;
      case 'update': return <Settings className="text-emerald-500" size={24} />;
      default: return <Megaphone className="text-brand-primary" size={24} />;
    }
  };

  const getSnippet = (html: string) => {
    if (!html) return '';
    const text = DOMPurify.sanitize(html, { ALLOWED_TAGS: [] });
    return text.length > 120 ? text.substring(0, 120) + '...' : text;
  };

  return (
    <div className="py-24 bg-slate-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-6 space-y-6">
        <div className="flex flex-col items-center text-center gap-4 mb-16">
          <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary shadow-sm">
            <Megaphone size={32} />
          </div>
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-4">News & Updates</h1>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">Stay informed about the latest platform news, community updates, and important announcements.</p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-slate-500 flex items-center justify-center gap-3">
             <div className="w-6 h-6 border-4 md:border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
             Loading news...
          </div>
        ) : updates.length === 0 ? (
          <Card className="text-center py-20 px-6 border border-slate-100 shadow-sm rounded-3xl bg-white max-w-2xl mx-auto">
            <div className="mx-auto w-20 h-20 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 mb-6 shadow-sm">
              <Bell size={36} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No news right now</h3>
            <p className="text-slate-500 max-w-sm mx-auto">Check back later! We'll post updates when there's news to share.</p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {updates.map(update => (
              <Card 
                key={update.id} 
                className="flex flex-col h-full hover:shadow-xl transition-all duration-300 relative overflow-hidden group border border-slate-100 bg-white shadow-sm cursor-pointer hover:-translate-y-1"
                onClick={() => navigate(`/news/${update.id}`)}
              >
                <div className="absolute top-0 left-0 w-full h-1 bg-slate-200 group-hover:bg-brand-primary transition-colors duration-300 z-10" />
                
                <div className="aspect-video relative overflow-hidden bg-slate-100 flex items-center justify-center">
                  {update.imageUrl ? (
                    getYouTubeEmbedUrl(update.imageUrl) ? (
                      <iframe 
                        className="w-full h-full object-cover pointer-events-none"
                        src={`${getYouTubeEmbedUrl(update.imageUrl)}?controls=0&mute=1`} 
                        title={update.title}
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                      />
                    ) : (
                      <img src={update.imageUrl} alt={update.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    )
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-50 opacity-50 group-hover:scale-110 transition-transform duration-700">
                      <div className="transform scale-150 text-slate-200">
                        {getIcon(update.type)}
                      </div>
                    </div>
                  )}
                  
                  <div className="absolute top-4 left-4 z-10">
                    <div className="bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider text-slate-800 shadow-sm flex items-center gap-1">
                      {update.type}
                    </div>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1 relative z-10 bg-white">
                  <div className="text-xs font-semibold text-slate-400 mb-3 flex items-center gap-2">
                    {(() => {
                      try {
                        if (!update.createdAt) return 'Just now';
                        if (typeof update.createdAt.toDate === 'function') return format(update.createdAt.toDate(), 'MMM d, yyyy');
                        if (update.createdAt.seconds) return format(new Date(update.createdAt.seconds * 1000), 'MMM d, yyyy');
                        return format(new Date(update.createdAt), 'MMM d, yyyy');
                      } catch (e) {
                        return 'Just now';
                      }
                    })()}
                  </div>
                  
                  <h3 className="text-xl font-bold text-slate-900 leading-snug mb-3 group-hover:text-brand-primary transition-colors line-clamp-2">
                    {update.title}
                  </h3>
                  
                  <p className="text-slate-500 text-sm leading-relaxed mb-6 flex-1 line-clamp-3">
                    {getSnippet(update.content || '')}
                  </p>
                  
                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-brand-primary font-bold text-sm">
                    Read Full Article
                    <ArrowRight size={16} className="transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
