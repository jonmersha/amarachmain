import React, { useState, useEffect } from 'react';
import DOMPurify from 'dompurify';
import { db } from '../../lib/db';
import { cn, getYouTubeEmbedUrl, getYouTubeVideoId, autoEmbedMedia } from '../../lib/utils';
import { doc, onSnapshot } from '../../lib/db';
import { Bell, FileText, Settings, Megaphone, ArrowLeft } from 'lucide-react';
import { NewsUpdate } from '../../types';
import { format } from 'date-fns';
import { Card, Button } from '../../components/ui';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../App';
import 'react-quill-new/dist/quill.snow.css';

const StaticHtmlContent = React.memo(({ html }: { html: string }) => {
  return (
    <div 
      className="ql-editor prose prose-lg prose-slate max-w-none break-words text-slate-600 prose-headings:text-slate-900 prose-a:text-brand-primary [&_img]:rounded-xl [&_img]:w-full [&_img]:max-h-[500px] [&_img]:object-cover [&_img]:my-8 [&_iframe]:w-full [&_iframe]:aspect-video [&_iframe]:rounded-xl [&_iframe]:my-8"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}, (prev, next) => prev.html === next.html);

export const NewsDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isStaff, isMember, user } = useAuth();
  const [update, setUpdate] = useState<NewsUpdate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const unsub = onSnapshot(doc(db, 'news_updates', id), (snap) => {
      if (snap.exists()) {
        const item = { id: snap.id, ...snap.data() } as NewsUpdate;
        // Basic access check
        if (item.status !== 'published') {
          setUpdate(null);
        } else if (item.targetAudience === 'members' && !isMember && !isStaff) {
          setUpdate(null);
        } else if (item.targetAudience === 'staff' && !isStaff) {
          setUpdate(null);
        } else {
          setUpdate(item);
        }
      } else {
        setUpdate(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [id, isMember, isStaff]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'notification': return <Bell className="text-amber-500" size={24} />;
      case 'news': return <FileText className="text-blue-500" size={24} />;
      case 'update': return <Settings className="text-emerald-500" size={24} />;
      default: return <Megaphone className="text-brand-primary" size={24} />;
    }
  };

  const sanitizedContent = React.useMemo(() => {
    // Sanitize FIRST to remove malicious scripts
    const cleanHtml = DOMPurify.sanitize(update?.content || '');
    // Embed SECOND so our trusted facade HTML and onclick handlers survive
    return autoEmbedMedia(cleanHtml);
  }, [update?.content]);

  const [isVideoPlaying, setIsVideoPlaying] = React.useState(false);

  const coverVideoEmbed = React.useMemo(() => {
    if (!update?.imageUrl) return null;
    const embedUrl = getYouTubeEmbedUrl(update.imageUrl);
    const videoId = getYouTubeVideoId(update.imageUrl);
    
    if (!embedUrl || !videoId) return null;
    
    if (isVideoPlaying) {
      const uniqueUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&origin=${window.location.origin}&rel=0`;
      return (
        <iframe 
          className="w-full h-full object-cover"
          src={uniqueUrl}
          title={update.title}
          frameBorder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
          allowFullScreen 
        />
      );
    }

    return (
      <div 
        className="w-full h-full relative cursor-pointer bg-slate-900 group"
        onClick={() => setIsVideoPlaying(true)}
      >
        <img 
          src={`https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`}
          className="absolute inset-0 w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" 
          alt={update.title} 
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-20 h-20 bg-red-600 rounded-full flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <svg className="w-10 h-10 text-white ml-2" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
      </div>
    );
  }, [update?.imageUrl, update?.title, isVideoPlaying]);

  if (loading) {
    return (
      <div className="py-24 bg-slate-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-6 space-y-6">
          <div className="py-16 text-center text-slate-500 flex items-center justify-center gap-3">
             <div className="w-6 h-6 border-4 md:border-2 border-brand-primary border-t-transparent rounded-full animate-spin" />
             Loading article...
          </div>
        </div>
      </div>
    );
  }

  if (!update) {
    return (
      <div className="py-24 bg-slate-50 min-h-screen">
        <div className="max-w-4xl mx-auto px-6 space-y-6 text-center">
          <Card className="p-12 shadow-sm rounded-3xl">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">Article Not Found</h2>
            <p className="text-slate-500 mb-8">This update might have been removed or you don't have permission to view it.</p>
            <Button onClick={() => navigate('/news')} className="bg-brand-primary">Back to News</Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="py-24 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-4 md:px-8 space-y-6">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/news')}
          className="mb-6 -ml-4 text-slate-500 hover:text-brand-primary gap-2"
        >
          <ArrowLeft size={16} /> Back to News
        </Button>

        <div className="relative">
          <div className="mb-8 space-y-4">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-slate-50 rounded-xl shadow-sm border border-slate-100">
                {getIcon(update.type)}
              </div>
              <div>
                <div className="inline-block px-3 py-1 bg-slate-100 rounded-lg text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1">
                  {update.type}
                </div>
                <div className="text-sm font-medium text-slate-500">
                  {(() => {
                    try {
                      if (!update.createdAt) return 'Just now';
                      if (typeof update.createdAt.toDate === 'function') return format(update.createdAt.toDate(), 'MMMM d, yyyy');
                      if (update.createdAt.seconds) return format(new Date(update.createdAt.seconds * 1000), 'MMMM d, yyyy');
                      return format(new Date(update.createdAt), 'MMMM d, yyyy');
                    } catch (e) {
                      return 'Just now';
                    }
                  })()}
                </div>
              </div>
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-slate-900 leading-tight">{update.title}</h1>
          </div>

          {update.imageUrl && (
            <div className="w-full h-64 md:h-96 rounded-2xl overflow-hidden mb-10 shadow-sm">
              {coverVideoEmbed ? (
                coverVideoEmbed
              ) : (
                <img src={update.imageUrl} alt={update.title} className="w-full h-full object-cover" />
              )}
            </div>
          )}

          <StaticHtmlContent html={sanitizedContent} />
        </div>
      </div>
    </div>
  );
};
