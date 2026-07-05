import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  ArrowUp,
  Megaphone,
  ExternalLink,
  Sparkles,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { doc, onSnapshot, collection, query, where, orderBy } from '../../lib/db';
import { db } from '../../lib/db';
import { Toaster } from 'react-hot-toast';
import { SystemConfig, Partner, Advertisement } from '../../types';
import { Button } from '../../components/ui';
import { Footer } from '../../components/Footer';
import { useAuth, useLanguage } from '../../App';
import { ChatAssistant } from '../member/ChatAssistant';
import { PublicNavbar } from '../../components/PublicNavbar';
import { MobileBottomNav } from '../../components/MobileBottomNav';
import { FloatingSocialBar } from '../../components/FloatingSocialBar';
import { cn } from '../../lib/utils';

export const PublicWebsite = ({ onLogin, onEnterDashboard }: { onLogin: () => void, onEnterDashboard: () => void }) => {
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const { loading: authLoading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // Active ads state for top bar and promotions
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  const [isAdPaused, setIsAdPaused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const topAds = ads.filter(ad => ad.placement === 'top' || ad.placement === 'both' || !ad.placement);
  console.log('PublicWebsite ads:', ads.map(a => ({ id: a.id, placement: a.placement, active: a.active })));
  console.log('PublicWebsite topAds:', topAds);
  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (authLoading) return;
    const unsub = onSnapshot(collection(db, 'partners'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Partner));
      setPartners(data.sort((a,b) => (a.order || 0) - (b.order || 0)));
    }, (error) => {
      console.error('Error in PublicWebsite partners listener:', error);
    });
    return unsub;
  }, [authLoading]);

  // Monitor scrolling to collapse banner and style navbar
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      setShowScrollTop(window.scrollY > 500);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    const unsub = onSnapshot(doc(db, 'config', 'settings'), (snap) => {
      if (snap.exists()) setConfig(snap.data() as SystemConfig);
    }, (error) => {
      console.error('Error in PublicWebsite config listener:', error);
    });
    return unsub;
  }, [authLoading]);

  // Handle active Ads subscription
  useEffect(() => {
    if (authLoading) return;
    const q = query(
      collection(db, 'ads'),
      where('active', '==', true),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      const activeAds: Advertisement[] = [];
      snap.forEach(doc => {
        activeAds.push({ id: doc.id, ...doc.data() } as Advertisement);
      });
      setAds(activeAds);
    }, (error) => {
      console.error("Error loading ads in PublicWebsite:", error);
    });
    return unsub;
  }, [authLoading]);

  // Auto-rotate top ad banners
  useEffect(() => {
    if (topAds.length <= 1 || isAdPaused) return;
    const interval = setInterval(() => {
      setCurrentAdIndex(prev => (prev + 1) % topAds.length);
    }, 7000);
    return () => clearInterval(interval);
  }, [topAds.length, isAdPaused]);

  return (
    <div className="min-h-screen bg-white relative">
      <Toaster position="top-right" />
      
      {/* Dynamic Upper Bar + Navbar Container */}
      <div className="sticky top-0 inset-x-0 z-[60] flex flex-col pointer-events-none">

        <AnimatePresence>
          {topAds.length > 0 && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="overflow-hidden bg-slate-900 border-b border-white/5 pointer-events-auto w-full select-none"
              onMouseEnter={() => setIsAdPaused(true)}
              onMouseLeave={() => setIsAdPaused(false)}
            >
              <AnimatePresence mode="wait">
                {topAds.map((ad, idx) => {
                  if (idx !== currentAdIndex) return null;
                  return (
                    <motion.div
                      key={ad.id}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      onClick={() => {
                        if (ad.link) {
                          const trimmedLink = ad.link.trim();
                          if (trimmedLink.startsWith('/')) {
                            navigate(trimmedLink);
                          } else {
                            let formattedLink = trimmedLink;
                            if (!/^https?:\/\//i.test(trimmedLink)) {
                              formattedLink = `https://${trimmedLink}`;
                            }
                            window.open(formattedLink, '_blank', 'noopener,noreferrer');
                          }
                        }
                      }}
                      className={cn(
                        "px-4 py-2 sm:px-6 lg:px-8 flex items-center justify-between gap-4 text-center md:text-left transition-colors duration-300 shadow-sm select-none",
                        ad.backgroundColor || 'bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-800',
                        ad.textColor || 'text-white',
                        ad.link ? "cursor-pointer hover:brightness-105" : ""
                      )}
                    >
                      <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {ad.imageUrl ? (
                            <img 
                              src={ad.imageUrl} 
                              alt="" 
                              className="w-8 h-8 rounded-lg object-cover flex-shrink-0 shadow border border-white/20" 
                              referrerPolicy="no-referrer"
                            />
                          ) : (
                            <div className="bg-white/10 p-1.5 rounded-lg text-white flex-shrink-0">
                              <Megaphone size={14} />
                            </div>
                          )}
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 text-left min-w-0">
                            <div className="flex items-center gap-1 shrink-0">
                              <span className="bg-white/20 text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider flex items-center gap-1">
                                <Sparkles size={8} className="text-amber-300 fill-amber-300 animate-pulse" />
                                Notice
                              </span>
                              <span className="font-extrabold text-xs tracking-tight truncate max-w-[120px] sm:max-w-none">
                                {ad.title}
                              </span>
                            </div>
                            <span className="hidden sm:inline-block opacity-60 text-xs shrink-0">•</span>
                            <span className="text-[11px] font-medium opacity-90 leading-tight max-w-[150px] sm:max-w-2xl truncate">
                              {ad.content}
                            </span>
                          </div>
                        </div>

                        {ad.link && (
                          <div className="md:hidden shrink-0 flex items-center gap-1 bg-white text-slate-900 font-extrabold rounded-full text-[10px] px-2.5 py-1 shadow-sm">
                            {ad.linkText || 'Open'}
                            <ExternalLink size={9} />
                          </div>
                        )}
                      </div>

                      <div className="hidden md:flex items-center gap-3 flex-shrink-0">
                        {ad.link && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation(); // Avoid triggering parent div click
                              const trimmedLink = ad.link.trim();
                              if (trimmedLink.startsWith('/')) {
                                navigate(trimmedLink);
                              } else {
                                let formattedLink = trimmedLink;
                                if (!/^https?:\/\//i.test(trimmedLink)) {
                                  formattedLink = `https://${trimmedLink}`;
                                }
                                window.open(formattedLink, '_blank', 'noopener,noreferrer');
                              }
                            }}
                            className="px-3 py-1 bg-white text-slate-900 font-extrabold rounded-full text-[10px] hover:bg-opacity-95 shadow-sm flex items-center gap-1 transition-all transform hover:scale-105 cursor-pointer"
                          >
                            {ad.linkText || 'Learn More'}
                            <ExternalLink size={10} />
                          </button>
                        )}

                        {/* Navigation buttons inside top banner */}
                        {topAds.length > 1 && (
                          <div className="flex items-center gap-1 border-l border-white/20 pl-2">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentAdIndex(prev => (prev - 1 + topAds.length) % topAds.length);
                              }}
                              className="p-1 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white"
                              title="Previous"
                            >
                              <ChevronLeft size={13} />
                            </button>
                            <span className="text-[9px] font-mono opacity-80 min-w-[20px] text-center">{currentAdIndex + 1}/{topAds.length}</span>
                            <button 
                              onClick={(e) => {
                                e.stopPropagation();
                                setCurrentAdIndex(prev => (prev + 1) % topAds.length);
                              }}
                              className="p-1 hover:bg-white/10 rounded-full transition-colors text-white/80 hover:text-white"
                              title="Next"
                            >
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pointer-events-auto w-full">
          <PublicNavbar onLogin={onLogin} onEnterDashboard={onEnterDashboard} config={config} />
        </div>
      </div>

      <FloatingSocialBar config={config} />
      
      {/* Dynamic Content Container */}
      <main className="transition-all duration-300">
        <Outlet context={{ config, partners, onLogin, onEnterDashboard, ads }} />
      </main>

      <Footer config={config} />

      <MobileBottomNav onLogin={onLogin} onEnterDashboard={onEnterDashboard} config={config} />

      {/* Chat Assistant & Back to Top */}
      <div className="fixed bottom-24 md:bottom-6 right-4 md:right-6 z-50 flex flex-col gap-3">
        <AnimatePresence>
          {showScrollTop && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
            >
              <Button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                variant="outline"
                className="w-12 h-12 rounded-full bg-white/80 backdrop-blur-md border-slate-200 shadow-xl text-slate-600 hover:text-blue-600 hover:border-blue-600 flex items-center justify-center p-0"
              >
                <ArrowUp size={20} />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative">
          <AnimatePresence>
            {isChatOpen && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 20, scale: 0.95 }}
                className="absolute bottom-20 right-0 w-[85vw] max-w-[380px] h-[500px] shadow-2xl rounded-3xl overflow-hidden border border-slate-200 bg-white"
              >
                <ChatAssistant showHeader={false} className="h-full" />
              </motion.div>
            )}
          </AnimatePresence>
          <Button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className={cn(
              "w-14 h-14 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300",
              isChatOpen ? "bg-slate-900 rotate-90" : "bg-blue-600 hover:scale-110"
            )}
          >
            {isChatOpen ? <X size={24} /> : <MessageSquare size={24} />}
          </Button>
        </div>
      </div>
    </div>
  );
};
