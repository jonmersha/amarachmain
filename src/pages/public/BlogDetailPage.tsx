import React, { useEffect, useState, useMemo } from 'react';
import { ArrowLeft, Calendar, Tag, Facebook, Linkedin, Share2, Link as LinkIcon, Twitter, Send, MessageCircle, Eye } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Button, Card } from '../../components/ui';
import { BlogCommentSection } from '../../components/BlogCommentSection';
import { useLanguage, useAuth } from '../../App';
import { doc, getDoc, setDoc, onSnapshot } from '../../lib/db';
import { db } from '../../lib/db';
import { BlogPost, SystemConfig } from '../../types';
import { useNavigate } from 'react-router-dom';
import { LanguageSwitcher } from '../../components/LanguageSwitcher';

interface LiveReader {
  name: string;
  photo: string | null;
  lastSeen: number;
}

export const BlogDetailPage = ({ id, onBack }: { id: string, onBack: () => void }) => {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeReaders, setActiveReaders] = useState<Record<string, LiveReader>>({});
  
  const { t, tEn, language } = useLanguage();
  const { profile, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const sessionId = useMemo(() => Math.random().toString(36).substring(2, 10), []);

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const docRef = doc(db, 'blogs', id);
        const snap = await getDoc(docRef);
        
        if (snap.exists()) {
          setPost({ ...snap.data(), id: snap.id } as BlogPost);
        }
      } catch (err) {
        console.error("Failed to load blog", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  useEffect(() => {
    if (authLoading) return;
    // Presence tracking disabled to save Firestore quota limits
    // on the free tier.
    
    // Listen to presence (if other implementations write it)
    const unsub = onSnapshot(doc(db, 'blog_presence', id), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && data.users) {
          setActiveReaders(data.users);
        }
      }
    }, (error) => {});

    return () => {
      unsub();
    };
  }, [id, sessionId, profile, authLoading]);

  useEffect(() => {
    if (post) {
      const isAm = language === 'am';
      const title = `Amarach SACCO`;
      const description = isAm ? (post.excerptAm || t(post.excerpt)) : tEn(post.excerpt);
      document.title = title;

      // Update meta tags for social sharing
      const updateMeta = (name: string, content: string, property = false) => {
        let el = document.querySelector(property ? `meta[property="${name}"]` : `meta[name="${name}"]`);
        if (!el) {
          el = document.createElement('meta');
          if (property) el.setAttribute('property', name);
          else el.setAttribute('name', name);
          document.head.appendChild(el);
        }
        el.setAttribute('content', content);
      };

      updateMeta('description', description);
      updateMeta('og:title', title, true);
      updateMeta('og:description', description, true);
      updateMeta('og:image', post.image, true);
      updateMeta('og:url', window.location.href, true);
      updateMeta('og:type', 'article', true);
    }
  }, [post, tEn]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">{t('post_not_found')}</h1>
          <Button onClick={onBack} className="mt-4">{t('go_back')}</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white pt-24 pb-20 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            {t('back_to_blog')}
          </button>
          <LanguageSwitcher />
        </div>

        <div className="relative rounded-3xl mb-12 p-1 bg-gradient-to-br from-green-500 via-yellow-400 to-red-500 shadow-2xl">
          <div className="absolute -inset-4 bg-gradient-to-r from-green-500/20 via-yellow-400/20 to-red-500/20 blur-3xl rounded-full" />
          <img 
            src={post.image} 
            alt={post.title} 
            className="w-full h-auto max-h-[500px] object-contain rounded-[20px] relative z-10 bg-white"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 rounded-[23px] bg-gradient-to-br from-green-500/10 via-yellow-400/5 to-red-500/10 mix-blend-overlay pointer-events-none z-20" />
        </div>

        <div className="space-y-6">
          <div className="flex flex-wrap gap-4 items-center text-sm text-slate-500">
            <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1 rounded-full">
              <Tag size={14} />
              {language === 'am' ? (post.categoryAm || t(post.category)) : tEn(post.category)}
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar size={14} />
              {post.date}
            </div>
            <div className="flex items-center gap-2 ml-auto">
              {post.authorImage ? (
                <img src={post.authorImage} alt={post.authorName} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-500 text-[10px] font-bold">
                  {post.authorName?.charAt(0) || 'A'}
                </div>
              )}
              <div className="flex flex-col items-end">
                <span className="font-bold text-slate-900 leading-none">{post.authorName || 'Amarach Team'}</span>
                {post.authorEmail && <span className="text-[10px] text-slate-500 font-medium mt-1 uppercase tracking-wider">{post.authorEmail}</span>}
              </div>
            </div>
            {Object.values(activeReaders).length > 0 && (
              <div className="flex items-center gap-1.5 text-blue-600 bg-blue-50 px-3 py-1 rounded-full animate-pulse font-medium">
                <Eye size={14} />
                {Object.values(activeReaders).filter(r => Date.now() - r.lastSeen < 60000).length} {t('reading_now')}
              </div>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-slate-950 leading-tight">
            {language === 'am' ? (post.titleAm || t(post.title)) : t(post.title)}
          </h1>

          {/* Share Buttons */}
          <div className="flex flex-wrap items-center gap-4 py-6 border-y border-slate-100">
            <span className="text-sm font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Share2 size={16} />
              {t('share_article')}
            </span>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full gap-2 hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] transition-all"
                onClick={() => {
                  const url = window.location.href;
                  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <Facebook size={16} />
                Facebook
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full gap-2 hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2] transition-all"
                onClick={() => {
                  const url = window.location.href;
                  window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                }}
              >
                <Linkedin size={16} />
                LinkedIn
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full gap-2 hover:bg-[#1DA1F2] hover:text-white hover:border-[#1DA1F2] transition-all"
                onClick={() => {
                  const url = window.location.href;
                  const isAm = language === 'am';
                  const pTitle = isAm ? (post.titleAm || t(post.title)) : t(post.title);
                  const pExcerpt = isAm ? (post.excerptAm || t(post.excerpt)) : tEn(post.excerpt);
                  const text = `${pTitle} - ${pExcerpt}`;
                  window.open(`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
                }}
              >
                <Twitter size={16} />
                Twitter
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full gap-2 hover:bg-[#25D366] hover:text-white hover:border-[#25D366] transition-all"
                onClick={() => {
                  const url = window.location.href;
                  const isAm = language === 'am';
                  const pTitle = isAm ? (post.titleAm || t(post.title)) : t(post.title);
                  const pExcerpt = isAm ? (post.excerptAm || t(post.excerpt)) : tEn(post.excerpt);
                  const text = `${pTitle}\n${pExcerpt}`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}`, '_blank');
                }}
              >
                <MessageCircle size={16} />
                WhatsApp
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full gap-2 hover:bg-[#0088cc] hover:text-white hover:border-[#0088cc] transition-all"
                onClick={() => {
                  const url = window.location.href;
                  const isAm = language === 'am';
                  const pTitle = isAm ? (post.titleAm || t(post.title)) : t(post.title);
                  const pExcerpt = isAm ? (post.excerptAm || t(post.excerpt)) : tEn(post.excerpt);
                  const text = `${pTitle}\n${pExcerpt}`;
                  window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
                }}
              >
                <Send size={16} />
                Telegram
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                className="rounded-full gap-2 hover:bg-slate-900 hover:text-white transition-all"
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                }}
              >
                <LinkIcon size={16} />
                {t('copy_link')}
              </Button>
              {navigator.share && (
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full gap-2 bg-blue-600 text-white border-blue-600 hover:bg-blue-700 transition-all"
                  onClick={() => {
                    const isAm = language === 'am';
                    navigator.share({
                      title: isAm ? (post.titleAm || t(post.title)) : t(post.title),
                      text: isAm ? (post.excerptAm || t(post.excerpt)) : tEn(post.excerpt),
                      url: window.location.href,
                    }).catch(() => {});
                  }}
                >
                  <Share2 size={16} />
                  {t('share')}
                </Button>
              )}
            </div>
          </div>

          <div className="prose prose-slate max-w-none prose-headings:text-slate-950 prose-p:text-slate-600 prose-strong:text-slate-900 prose-li:text-slate-600 mb-12 font-medium">
            <ReactMarkdown>
              {language === 'am' ? (post.contentAm || post.content) : post.content}
            </ReactMarkdown>
          </div>

          {post.media && post.media.length > 0 && (
            <div className="space-y-8 mb-12">
              <h3 className="text-2xl font-bold text-slate-950 border-b pb-4">{t('gallery_media')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {post.media.map((item, idx) => {
                  let videoId = null;
                  if (item.type === 'video') {
                    // Standard YouTube URL extraction
                    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
                    const match = item.url.match(regExp);
                    if (match && match[2].length === 11) {
                      videoId = match[2];
                    } else if (item.url.includes('youtu.be/')) {
                      videoId = item.url.split('/').pop()?.split('?')[0];
                    }
                  }
                  
                  return (
                    <div key={idx} className="overflow-hidden rounded-2xl bg-slate-100 relative group aspect-video shadow-md">
                      {item.type === 'image' ? (
                        <img src={item.url} alt={item.caption || "Blog media"} className="w-full h-full object-contain bg-slate-900/5" />
                      ) : videoId ? (
                        <iframe 
                          className="relative z-10 w-full h-full" 
                          src={`https://www.youtube.com/embed/${videoId}`} 
                          title="YouTube video player" 
                          frameBorder="0" 
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                          allowFullScreen 
                        />
                      ) : (
                        <video src={item.url} controls className="w-full h-full object-contain bg-black" />
                      )}
                      {item.caption && (
                        <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/80 to-transparent text-white text-sm pointer-events-none">
                          {item.caption}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {post.references && post.references.length > 0 && (
            <div className="mt-12 pt-8 border-t border-slate-200">
              <h3 className="text-lg font-bold text-slate-500 uppercase tracking-widest mb-4">{t('references_links')}</h3>
              <ul className="space-y-3">
                {post.references.map((ref, idx) => (
                  <li key={idx} className="flex gap-2 items-start">
                    <span className="text-blue-500 font-mono mt-0.5">[{idx + 1}]</span>
                    <div className="flex flex-col">
                      {ref.title && <span className="text-slate-900 font-medium">{ref.title}</span>}
                      {ref.url && (
                        <a href={ref.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 transition-colors text-sm break-all underline decoration-blue-300 underline-offset-4 mt-0.5">
                          {ref.url}
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {post.id && <BlogCommentSection blogId={post.id} />}

        <Card className="mt-16 p-8 bg-blue-50 border-blue-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-slate-950">{t('ready_to_start')}</h3>
            <p className="text-slate-600 mt-1">{t('ready_to_start_desc')}</p>
          </div>
          <Button 
            size="lg" 
            className="shrink-0"
            onClick={() => navigate('/dashboard')}
          >
            {t('get_started_now')}
          </Button>
        </Card>
      </div>
    </div>
  );
};
