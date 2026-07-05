import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Briefcase, 
  BookOpen, 
  Info, 
  HelpCircle, 
  MapPin, 
  Menu, 
  LayoutDashboard, 
  LogIn,
  Bell,
  UserPlus
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth, useLanguage } from '../App';
import { cn } from '../lib/utils';
import { SystemConfig } from '../types';

import { LanguageSwitcher } from './LanguageSwitcher';
import { NotificationsDropdown } from './NotificationsDropdown';

export const MobileBottomNav = ({ onLogin, onEnterDashboard, config }: { onLogin: () => void, onEnterDashboard: () => void, config?: SystemConfig | null }) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const sectionsVisibility = config?.publicSectionsVisibility || {
    pageProducts: true,
    pageBlog: true,
    pageAbout: true,
    pageFaq: true,
    pageContact: true
  };

  const navItems = [
    { label: t('home'), icon: Home, path: '/' },
    ...(sectionsVisibility.pageProducts !== false ? [
      { label: t('products'), icon: Briefcase, path: '/products' },
      { label: t('loan_products'), icon: Briefcase, path: '/products?tab=loans' },
      { label: t('saving_products'), icon: Briefcase, path: '/products?tab=savings' },
    ] : []),
    ...(sectionsVisibility.pageEqub !== false ? [{ label: t('equb_products'), icon: Briefcase, path: '/products?tab=equb' }] : []),
    ...(sectionsVisibility.pageMarketplace !== false ? [{ label: t('marketplace'), icon: Briefcase, path: '/marketplace' }] : []),
    ...(sectionsVisibility.pageBlog !== false ? [{ label: t('blog'), icon: BookOpen, path: '/blog' }] : []),
    { label: t('news'), icon: Bell, path: '/news' },
    { label: t('careers'), icon: UserPlus, path: '/careers' },
    ...(sectionsVisibility.pageAbout !== false ? [{ label: t('about'), icon: Info, path: '/about' }] : []),
    ...(sectionsVisibility.pageFaq !== false ? [{ label: t('faq'), icon: HelpCircle, path: '/faq' }] : []),
    ...(sectionsVisibility.pageContact !== false ? [{ label: t('contact_us'), icon: MapPin, path: '/contact' }] : [])
  ];

  const displayedItems = navItems.slice(0, 3);
  const overflowItems = navItems.slice(3);

  return (
    <div className="md:hidden fixed bottom-6 inset-x-4 z-50">
      <AnimatePresence>
        {isDrawerOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-full mb-4 bg-slate-800/95 backdrop-blur-xl border border-slate-700 rounded-3xl shadow-2xl p-4 flex flex-col gap-2 w-full max-h-[70vh] overflow-y-auto overflow-x-hidden"
          >
            <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-700">
              <LanguageSwitcher dark />
              {user && <NotificationsDropdown dark={false} />}
            </div>
            {overflowItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsDrawerOpen(false)}
                className={cn(
                  "flex items-center gap-3 p-3 rounded-xl hover:bg-slate-700 transition-colors",
                  location.pathname === item.path ? "text-white bg-slate-700" : "text-slate-300"
                )}
              >
                <item.icon size={20} />
                <span className="text-sm font-medium">{item.label}</span>
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="bg-slate-800/95 backdrop-blur-lg border border-slate-700 rounded-3xl shadow-2xl px-6 py-3 flex items-center justify-between">
        {displayedItems.map((item) => (
          <Link 
            key={item.path}
            to={item.path}
            className={cn(
              "flex flex-col items-center gap-1 transition-all duration-300",
              location.pathname === item.path ? "text-white scale-110" : "text-slate-400"
            )}
          >
            <item.icon size={20} strokeWidth={location.pathname === item.path ? 2.5 : 2} />
            <span className="text-[10px] font-medium tracking-wide">{item.label}</span>
          </Link>
        ))}
        
        <button
          onClick={() => setIsDrawerOpen(!isDrawerOpen)}
          className={cn("flex flex-col items-center gap-1 transition-all", isDrawerOpen ? "text-white" : "text-slate-400")}
        >
          <Menu size={20} />
          <span className="text-[10px] font-medium tracking-wide">{t('more')}</span>
        </button>
        
        <button 
          onClick={user ? onEnterDashboard : onLogin}
          className="flex flex-col items-center gap-1 text-slate-400 hover:text-white transition-all"
        >
          {user ? (
             <>
               <LayoutDashboard size={20} />
               <span className="text-[10px] font-medium tracking-wide">{t('dashboard')}</span>
             </>
          ) : (
             <>
               <LogIn size={20} />
               <span className="text-[10px] font-medium tracking-wide">{t('join_now')}</span>
             </>
          )}
        </button>
      </nav>
    </div>
  );
};
