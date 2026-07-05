import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowRight, LayoutGrid, List, LayoutPanelLeft } from 'lucide-react';
import { Button } from '../../components/ui';
import { useLanguage } from '../../App';
import { useOutletContext, Link } from 'react-router-dom';
import { SystemConfig, BlogPost } from '../../types';
import { db, collection, onSnapshot } from '../../lib/db';

export const BlogIndex = () => {
  const { t, language } = useLanguage();
  const { config } = useOutletContext<{ config: SystemConfig | null }>();
  const visibility = config?.publicSectionsVisibility || {} as any;

  const [posts, setPosts] = useState<BlogPost[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'blogs'), (snap) => {
      const fetchedBlogs = snap.docs.map(d => ({ ...d.data(), id: d.id } as BlogPost));
      setPosts(fetchedBlogs);
    }, (error) => {
      console.error(error);
      setPosts([]);
    });
    return () => unsub();
  }, []);

  const [viewMode, setViewMode] = useState<'grid' | 'vertical' | 'horizontal'>(() => {
    return (localStorage.getItem('blogViewMode') as any) || 'grid';
  });

  const handleViewChange = (mode: 'grid' | 'vertical' | 'horizontal') => {
    setViewMode(mode);
    localStorage.setItem('blogViewMode', mode);
  };

  const containerClass = viewMode === 'grid' 
    ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10'
    : viewMode === 'vertical'
    ? 'flex flex-col gap-10'
    : 'flex overflow-x-auto gap-8 pb-8 snap-x snap-mandatory hide-scrollbar';

  const itemClass = viewMode === 'grid'
    ? 'group cursor-pointer bg-white rounded-[40px] border border-slate-100 overflow-hidden hover:shadow-2xl transition-all duration-700 flex flex-col h-full'
    : viewMode === 'vertical'
    ? 'group cursor-pointer bg-white rounded-[40px] border border-slate-100 overflow-hidden hover:shadow-2xl transition-all duration-700 flex flex-col md:flex-row w-full'
    : 'group cursor-pointer bg-white rounded-[40px] border border-slate-100 overflow-hidden hover:shadow-2xl transition-all duration-700 flex flex-col min-w-[85vw] md:min-w-[400px] snap-start h-full';

  const imgContainerClass = viewMode === 'vertical'
    ? 'relative h-64 md:h-auto md:w-2/5 overflow-hidden shrink-0'
    : 'relative h-64 overflow-hidden shrink-0';

  const contentClass = viewMode === 'vertical'
    ? 'p-8 md:p-10 space-y-4 text-left flex-1 flex flex-col justify-center'
    : 'p-8 md:p-10 space-y-4 text-left flex-1 flex flex-col';

  return (
    <section className="py-32 px-6 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {visibility.blogHero !== false && (
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-20">
          <div className="max-w-2xl text-left space-y-4">
            <div className="text-brand-primary font-bold text-[11px] uppercase tracking-[0.2em]">{t('blog')}</div>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-slate-950 leading-[1] tracking-tight">{t('financial_literacy')}</h2>
            <p className="text-lg text-slate-500 leading-relaxed max-w-lg">{t('financial_literacy_desc')}</p>
          </div>
          
          <div className="flex items-center gap-2 bg-white p-2 rounded-2xl shadow-sm border border-slate-100 shrink-0">
            <button 
              onClick={() => handleViewChange('vertical')} 
              className={`p-3 rounded-xl transition-all ${viewMode === 'vertical' ? 'bg-brand-primary text-white shadow-md' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'}`}
              title="Vertical List View"
            >
              <List size={20} />
            </button>
            <button 
              onClick={() => handleViewChange('horizontal')} 
              className={`p-3 rounded-xl transition-all ${viewMode === 'horizontal' ? 'bg-brand-primary text-white shadow-md' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'}`}
              title="Horizontal Scroll View"
            >
              <LayoutPanelLeft size={20} />
            </button>
            <button 
              onClick={() => handleViewChange('grid')} 
              className={`p-3 rounded-xl transition-all ${viewMode === 'grid' ? 'bg-brand-primary text-white shadow-md' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-50'}`}
              title="Grid View"
            >
              <LayoutGrid size={20} />
            </button>
          </div>
        </div>
        )}
        
        {visibility.blogList !== false && (
        <div className={containerClass}>
          {posts.map((post, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.5 }}
              className={itemClass}
            >
              <Link to={`/blog/${post.id}`} className={viewMode === 'vertical' ? 'flex flex-col md:flex-row w-full' : 'flex flex-col h-full'}>
                <div className={imgContainerClass}>
                  {post.image ? (
                    <img 
                      src={post.image} 
                      alt={language === 'am' ? (post.titleAm || t(post.title)) : t(post.title)} 
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="absolute inset-0 w-full h-full bg-slate-100 flex items-center justify-center">
                      <Sparkles className="text-slate-300" size={48} />
                    </div>
                  )}
                  <div className="absolute top-6 left-6">
                    <div className="px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-brand-primary text-[10px] font-bold uppercase tracking-widest">
                      {language === 'am' ? (post.categoryAm || t(post.category)) : t(post.category)}
                    </div>
                  </div>
                </div>
                <div className={contentClass}>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{post.date}</p>
                    <h3 className="text-2xl font-bold text-slate-950 group-hover:text-brand-primary transition-colors leading-tight mb-4">
                      {language === 'am' ? (post.titleAm || t(post.title)) : t(post.title)}
                    </h3>
                  </div>
                  <p className="text-slate-500 text-base leading-relaxed line-clamp-3 mb-6 flex-1">
                    {language === 'am' ? (post.excerptAm || t(post.excerpt)) : t(post.excerpt)}
                  </p>
                  
                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-slate-50">
                    <div className="flex items-center gap-3">
                      {post.authorImage ? (
                        <img src={post.authorImage} alt={post.authorName} className="w-8 h-8 rounded-full object-cover border border-slate-200" />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 text-[10px] font-bold border border-slate-200">
                          {post.authorName?.charAt(0) || 'A'}
                        </div>
                      )}
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-900 leading-none">{post.authorName || 'Amarach Team'}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-brand-primary font-bold text-sm bg-blue-50/50 px-4 py-2 rounded-full">
                      {t('read_more')} <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
        )}
      </div>
      
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}} />
    </section>
  );
};
