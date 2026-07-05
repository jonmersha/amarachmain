import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, LogOut, ChevronDown, User, FileText } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Logo } from './Logo';
import { useAuth, logout, useLanguage } from '../App';
import { getImageUrl } from '../lib/api';
import { cn } from '../lib/utils';
import { LanguageSwitcher } from './LanguageSwitcher';
import { SystemConfig } from '../types';
import { NotificationsDropdown } from './NotificationsDropdown';

interface PublicNavbarProps {
  onLogin: () => void;
  onEnterDashboard: () => void;
  config?: SystemConfig | null;
}

export const PublicNavbar = ({ onLogin, onEnterDashboard, config }: PublicNavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const sectionsVisibility = config?.publicSectionsVisibility || {
    pageProducts: true,
    pageBlog: true,
    pageAbout: true,
    pageFaq: true,
    pageContact: true
  };

  const navItems = [
    { name: 'home', path: '/' },
    ...(sectionsVisibility.pageProducts !== false ? [
      { name: 'loan_products', path: '/products?tab=loans' },
      { name: 'saving_products', path: '/products?tab=savings' },
    ] : []),
    ...(sectionsVisibility.pageEqub !== false ? [{ name: 'equb_products', path: '/products?tab=equb' }] : []),
    ...(sectionsVisibility.pageMarketplace !== false ? [{ name: 'marketplace', path: '/marketplace' }] : []),
    ...(sectionsVisibility.pageBlog !== false ? [{ name: 'blog', path: '/blog' }] : []),
    { name: 'news', path: '/news' },
    {
      name: 'company',
      items: [
        { name: 'careers', path: '/careers' },
        ...(sectionsVisibility.pageAbout !== false ? [{ name: 'about', path: '/about' }] : []),
        ...(sectionsVisibility.pageContact !== false ? [{ name: 'contact', path: '/contact' }] : [])
      ]
    },
    ...(sectionsVisibility.pageFaq !== false ? [{ name: 'faq', path: '/faq' }] : []),
  ];

  return (
    <nav className={cn(
      "hidden md:block w-full transition-all duration-500",
      isScrolled ? "bg-brand-primary shadow-md border-b border-white/10" : "bg-brand-primary/90 backdrop-blur-xl border-b border-white/5"
    )}>
      <div className="w-full px-6 lg:px-12 min-h-[72px] mx-auto transition-all duration-500 flex items-center justify-between py-2.5">
        <Link to="/" className="bg-white rounded-full w-12 h-12 p-1 flex items-center justify-center shadow-sm border border-slate-100 shrink-0">
          <div className="w-full h-full rounded-full overflow-hidden flex items-center justify-center">
            <Logo variant="compact" className="w-full h-full" imgClassName="!w-full !h-full !object-contain" />
          </div>
        </Link>
        
        <div className="hidden md:flex items-center gap-6 lg:gap-10">
          {navItems.map((item) => (
            item.items ? (
              <div 
                key={item.name}
                className="relative group"
                onMouseEnter={() => setActiveDropdown(item.name)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button className={cn(
                  "flex items-center gap-1 text-[15px] font-bold transition-colors tracking-tight pb-2 pt-2",
                  (item.items.some(sub => location.pathname === sub.path.split('?')[0]))
                    ? "text-white"
                    : "text-white/60 hover:text-white"
                )}>
                  {t(item.name)}
                  <ChevronDown size={14} className="opacity-70 group-hover:opacity-100 transition-opacity" />
                </button>
                
                <AnimatePresence>
                  {activeDropdown === item.name && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 w-48 bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden py-2"
                    >
                      {item.items.map((subItem) => (
                        <Link
                          key={subItem.name}
                          to={subItem.path}
                          className="block px-5 py-2.5 text-[15px] font-bold text-slate-600 hover:text-brand-primary hover:bg-slate-50 transition-colors"
                          onClick={() => setActiveDropdown(null)}
                        >
                          {t(subItem.name === 'contact' ? 'contact_us' : subItem.name)}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link 
                key={item.name}
                to={item.path!}
                className={cn(
                  "text-[15px] font-bold transition-colors tracking-tight",
                  location.pathname === item.path 
                    ? "text-white" 
                    : "text-white/60 hover:text-white"
                )}
              >
                {t(item.name === 'faq' ? 'faq' : item.name as any)}
              </Link>
            )
          ))}
        </div>

        <div className="flex items-center gap-6">
          <LanguageSwitcher dark />
          
          {user ? (
            <div className="flex items-center gap-4">
              <NotificationsDropdown />
              <div className="relative" ref={userMenuRef}>
                <button 
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="w-9 h-9 rounded-xl overflow-hidden border-2 border-brand-primary/20 shadow-md shadow-brand-primary/10 hover:scale-105 transition-all"
                >
                <img 
                  src={getImageUrl(profile?.photoURL) || `https://ui-avatars.com/api/?name=${profile?.displayName || 'User'}`} 
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </button>
              
              <AnimatePresence>
                {isUserMenuOpen && (
                  <motion.div 
                    initial={{ opacity: 0, y: 15, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 15, scale: 0.9 }}
                    className="absolute right-0 mt-4 w-64 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white py-3 z-50 overflow-hidden"
                  >
                    <div className="px-5 py-4 border-b border-slate-50 mb-1">
                      <p className="text-xs font-black text-slate-950 truncate tracking-tight uppercase">{profile?.displayName}</p>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5 font-bold uppercase tracking-widest">{profile?.email}</p>
                      <div className="mt-3 inline-flex items-center px-2 py-0.5 rounded-md bg-brand-primary/5 text-[9px] font-black text-brand-primary uppercase tracking-widest border border-brand-primary/10">
                        {profile?.role}
                      </div>
                    </div>

                    <button 
                      onClick={() => {
                        onEnterDashboard();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-4 px-5 py-3 text-xs font-black text-slate-700 hover:bg-slate-50 transition-colors uppercase tracking-widest"
                    >
                      <LayoutDashboard size={16} className="text-slate-400" />
                      {t('dashboard')}
                    </button>

                    <button 
                      onClick={() => {
                        navigate('/profile');
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-4 px-5 py-3 text-xs font-black text-slate-700 hover:bg-slate-50 transition-colors uppercase tracking-widest"
                    >
                      <User size={16} className="text-slate-400" />
                      My Profile
                    </button>
                    
                    {(!profile?.isMember && profile?.membershipStatus !== 'pending' && profile?.membershipStatus !== 'suspended') && (
                      <button 
                        onClick={() => {
                          navigate('/membership');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-4 px-5 py-3 text-xs font-black text-orange-600 hover:bg-orange-50 transition-colors uppercase tracking-widest"
                      >
                        <FileText size={16} className="text-orange-500" />
                        Become a Member
                      </button>
                    )}
                    {profile?.membershipStatus === 'suspended' && (
                      <button 
                        onClick={() => {
                          navigate('/membership');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-4 px-5 py-3 text-xs font-black text-red-600 hover:bg-red-50 transition-colors uppercase tracking-widest"
                      >
                        <FileText size={16} className="text-red-500" />
                        Membership Status
                      </button>
                    )}
                    {profile?.isMember && (
                      <button 
                        onClick={() => {
                          navigate('/membership');
                          setIsUserMenuOpen(false);
                        }}
                        className="w-full flex items-center gap-4 px-5 py-3 text-xs font-black text-brand-primary hover:bg-blue-50 transition-colors uppercase tracking-widest"
                      >
                        <FileText size={16} className="text-brand-primary" />
                        Membership Info
                      </button>
                    )}
                    
                    <button 
                      onClick={() => {
                        logout();
                        setIsUserMenuOpen(false);
                      }}
                      className="w-full flex items-center gap-4 px-5 py-3 text-xs font-black text-red-600 hover:bg-red-50 transition-colors uppercase tracking-widest"
                    >
                      <LogOut size={16} />
                      {t('logout')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            </div>
          ) : (
            <button 
              onClick={onLogin}
              className="btn-premium-secondary !py-3.5 !px-8 !text-xs !rounded-2xl"
            >
              {t('join_now')}
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};
