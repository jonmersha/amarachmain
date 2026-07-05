import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  PiggyBank, 
  CreditCard, 
  MessageSquare, 
  User as UserIcon, 
  LogOut, 
  ShieldCheck, 
  Activity,
  Menu,
  X,
  ArrowUpRight,
  FileText,
  Users,
  Wallet,
  ChevronDown,
  Settings,
  Briefcase,
  Mail,
  Megaphone
} from 'lucide-react';
import { useAuth, logout, useLanguage } from '../App';
import { getImageUrl } from '../lib/api';
import { cn } from '../lib/utils';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Dashboard } from '../pages/member/Dashboard';
import { SavingsPage } from '../pages/member/SavingsPage';
import { ChatAssistant } from '../pages/member/ChatAssistant';
import { ManagementPage } from '../pages/admin/ManagementPage';
import { AnalyticsDashboard } from '../pages/admin/AnalyticsDashboard';
import { AdminPanel } from '../pages/admin/AdminPanel';
import { BlogManagement } from '../pages/admin/BlogManagement';
import { AboutPageEditor } from '../pages/admin/AboutPageEditor';
import { HomePageEditor } from '../pages/admin/HomePageEditor';
import { NewsUpdates } from '../pages/admin/NewsUpdates';
import { MemberDetailPage } from '../pages/admin/MemberDetailPage';
import { LoanApplicationPage } from '../pages/member/LoanApplicationPage';
import { Bell } from 'lucide-react';

import { NotificationsDropdown } from './NotificationsDropdown';

import { Link, useLocation, Routes, Route, useNavigate, Navigate } from 'react-router-dom';

export const Layout = ({ onBackToPublic }: { onBackToPublic?: () => void }) => {
  const { profile, isStaff, isAdmin, isMember } = useAuth();
  const { t } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isProfileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  // States for interactive desktop sub-menus and hover delays
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const hoverTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [mobileExpands, setMobileExpands] = useState<Record<string, boolean>>({});

  const handleMouseEnter = (itemId: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    setActiveDropdown(itemId);
  };

  const handleMouseLeave = () => {
    hoverTimeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 200);
  };

  const toggleMobileExpand = (itemId: string) => {
    setMobileExpands(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  };

  interface NavItem {
    id: string;
    label: string;
    icon: React.ComponentType<any>;
    path: string;
    visible?: boolean;
    subItems?: Array<{
      id: string;
      label: string;
      icon: React.ComponentType<any>;
      path: string;
    }>;
  }
  
  const navItems: NavItem[] = [
    ...(isMember ? [
      { id: 'dashboard', label: t('dashboard'), icon: LayoutDashboard, path: '/dashboard/home' }
    ] : []),
  ];

  if (isStaff) {
    navItems.push({ id: 'management', label: 'Staff Portal', icon: ShieldCheck, path: '/dashboard/management' });
  }

  if (isAdmin) {
    navItems.push({ id: 'analytics', label: 'Analytics', icon: Activity, path: '/dashboard/analytics' });
    navItems.push({ 
      id: 'admin', 
      label: 'Admin Panel', 
      icon: ShieldCheck, 
      path: '/dashboard/admin',
      subItems: [
        { id: 'config', label: 'Products & Settings', icon: Settings, path: '/dashboard/admin?tab=config' },
        { id: 'partners', label: 'Partners', icon: Briefcase, path: '/dashboard/admin?tab=partners' },
        { id: 'inbox', label: 'Messages', icon: Mail, path: '/dashboard/admin?tab=inbox' },
        { id: 'chat', label: 'AI History', icon: MessageSquare, path: '/dashboard/admin?tab=chat' },
        { id: 'users', label: 'User Management', icon: Users, path: '/dashboard/admin?tab=users' },
        { id: 'news', label: 'News & Updates', icon: MessageSquare, path: '/dashboard/admin?tab=news' },
        { id: 'jobs', label: 'Jobs', icon: Briefcase, path: '/dashboard/admin?tab=jobs' },
        { id: 'ads', label: 'Banner Ads', icon: Megaphone, path: '/dashboard/admin?tab=ads' }
      ]
    });
    navItems.push({ id: 'blogs', label: 'Blog Posts', icon: FileText, path: '/dashboard/blogs' });
    navItems.push({ id: 'home_editor', label: 'Home Page', icon: LayoutDashboard, path: '/dashboard/home-editor' });
    navItems.push({ id: 'about_editor', label: 'About Page', icon: MessageSquare, path: '/dashboard/about-editor' });
  }

  const activeTabId = navItems.find(item => {
    if (location.pathname === item.path) return true;
    if (item.subItems) {
      return item.subItems.some(sub => location.pathname === sub.path || (location.pathname + location.search) === sub.path);
    }
    return false;
  })?.id || (location.pathname.includes('/member/') ? 'management' : 'dashboard');

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Premium Top Main Header */}
      <header className="sticky top-0 z-[70] h-16 w-full bg-slate-950 text-white border-b border-slate-900 shadow-md hidden md:flex items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-4">
          {/* Logo */}
          <Logo dark className="scale-90 origin-left" variant="compact" />
          
          {/* Desktop Secure Live Indicator */}
          <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-blue-950/60 border border-blue-900/50 rounded-full">
            <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-400">Secure Deck</span>
          </div>
        </div>

        {/* Utilities: Language, Notifications, Profile card dropdown */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <LanguageSwitcher direction="down" dark className="scale-90 sm:scale-100" />
          <NotificationsDropdown dark={false} />
          
          {/* User Profile dropdown menu structure */}
          <div className="relative" ref={profileMenuRef}>
            <button
              onClick={() => setProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 p-1 hover:bg-slate-900 rounded-xl transition-all border border-transparent hover:border-slate-800"
            >
              <img 
                src={getImageUrl(profile?.photoURL) || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile?.displayName || 'User')}`} 
                alt="" 
                className="w-8 h-8 rounded-full border border-slate-800 shadow-sm shrink-0 object-cover" 
              />
              <span className="hidden sm:inline text-xs font-bold text-slate-200 truncate max-w-[110px]">
                {profile?.displayName?.split(' ')[0]}
              </span>
              <ChevronDown size={14} className={cn("text-slate-400 transition-transform hidden sm:inline", isProfileMenuOpen ? "rotate-180" : "")} />
            </button>

            <AnimatePresence>
              {isProfileMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 overflow-hidden text-left text-slate-900"
                >
                  <div className="px-4 py-2.5 bg-slate-50/80 border-b border-slate-100">
                    <p className="text-xs font-extrabold text-slate-800 truncate">{profile?.displayName}</p>
                    <p className="text-[10px] uppercase font-bold text-slate-400 block mt-0.5 capitalize">{profile?.role}</p>
                  </div>
                  <div className="p-1 space-y-0.5">
                    <button
                      onClick={() => { navigate('/profile'); setProfileMenuOpen(false); }}
                      className="w-full text-left px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 hover:text-slate-950 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <UserIcon size={14} className="text-slate-400" />
                      My Profile
                    </button>
                    {(!profile?.isMember && profile?.membershipStatus !== 'pending' && profile?.membershipStatus !== 'suspended') && (
                      <button
                        onClick={() => { navigate('/membership'); setProfileMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-orange-600 hover:bg-orange-50 rounded-lg transition-colors flex items-center gap-2"
                      >
                        <FileText size={14} className="text-orange-500" />
                        Become a Member
                      </button>
                    )}
                    {profile?.membershipStatus === 'suspended' && (
                      <button
                        onClick={() => { navigate('/membership'); setProfileMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                      >
                        <FileText size={14} className="text-red-500" />
                        Membership Status
                      </button>
                    )}
                    {profile?.isMember && (
                      <button
                        onClick={() => { navigate('/membership'); setProfileMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-brand-primary hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2"
                      >
                        <FileText size={14} className="text-brand-primary" />
                        Membership Info
                      </button>
                    )}
                    {onBackToPublic && (
                      <button
                        onClick={() => { onBackToPublic(); setProfileMenuOpen(false); }}
                        className="w-full text-left px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50 rounded-lg transition-colors flex items-center gap-2"
                      >
                        <ArrowUpRight size={14} />
                        {t('home')} Website
                      </button>
                    )}
                  </div>
                  <div className="border-t border-slate-100 mt-1 p-1">
                    <button
                      onClick={() => { logout(); setProfileMenuOpen(false); }}
                      className="w-full text-left px-3 py-2 text-xs font-extrabold text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-2"
                    >
                      <LogOut size={14} />
                      {t('logout') || 'Log Out'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile hamburger toggle */}
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white hover:bg-slate-900 rounded-lg transition-colors"
            title="Menu"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Beautiful Secondary Horizontal Navigation Menu Row (Desktop Only, or auto-scrollable on tablets) */}
      <div className="bg-white border-b border-slate-200 sticky top-16 z-[60] hidden md:block">
        <div className="max-w-6xl mx-auto px-4 lg:px-8">
          <nav className="flex items-center gap-6 overflow-x-auto whitespace-nowrap scrollbar-none no-scrollbar py-0.5 select-none">
            {navItems.filter(item => item.visible !== false).map((item) => {
              const isActive = activeTabId === item.id;
              const hasSubItems = !!item.subItems;

              return (
                <div
                  key={item.id}
                  className="relative h-full flex items-center"
                  onMouseEnter={() => hasSubItems && handleMouseEnter(item.id)}
                  onMouseLeave={() => hasSubItems && handleMouseLeave()}
                >
                  <button
                    onClick={() => {
                      navigate(item.path);
                      setActiveDropdown(null);
                    }}
                    className={cn(
                      "flex items-center gap-2 px-1 py-4 border-b-2 font-extrabold text-xs tracking-tight transition-all relative h-full",
                      isActive 
                        ? "border-blue-600 text-blue-600" 
                        : "border-transparent text-slate-500 hover:text-slate-950 hover:border-slate-300"
                    )}
                  >
                    <item.icon size={16} className="shrink-0" />
                    <span>{item.label}</span>
                    {hasSubItems && (
                      <ChevronDown size={13} className={cn("text-slate-400 shrink-0 transition-transform duration-205", activeDropdown === item.id ? "rotate-180" : "")} />
                    )}
                    {isActive && (
                      <motion.div 
                        layoutId="activeSubTabBorder"
                        className="absolute bottom-0 inset-x-0 h-[2px] bg-blue-600 z-10"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>

                  {/* Dropdown container */}
                  <AnimatePresence>
                    {hasSubItems && activeDropdown === item.id && (
                      <div className="absolute top-full left-0 mt-0 pt-1 z-50">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          className="bg-white rounded-2xl border border-slate-200/80 shadow-xl py-1.5 min-w-[250px] text-left text-slate-900 overflow-hidden"
                        >
                          <div className="px-4 py-1.5 bg-slate-50/80 border-b border-slate-100 flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                              Quick Sections
                            </span>
                          </div>
                          <div className="p-1 max-h-[300px] overflow-y-auto space-y-0.5">
                            {item.subItems?.map((sub) => {
                              const SubIcon = sub.icon;
                              const isSubActive = location.pathname + location.search === sub.path;
                              return (
                                <button
                                  key={sub.id}
                                  onClick={() => {
                                    navigate(sub.path);
                                    setActiveDropdown(null);
                                  }}
                                  className={cn(
                                    "w-full text-left px-3 py-2 text-xs font-bold rounded-xl transition-all flex items-center gap-3",
                                    isSubActive 
                                      ? "bg-blue-50 text-blue-700" 
                                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-950"
                                  )}
                                >
                                  <div className={cn(
                                    "p-1.5 rounded-lg shrink-0",
                                    isSubActive ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-400"
                                  )}>
                                    <SubIcon size={14} />
                                  </div>
                                  <span className="truncate">{sub.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Mobile Slidedup Navigation Drawer Menu */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            {/* Mobile scrim overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-40 md:hidden"
            />
            
            {/* Nav Drawer Panel */}
            <motion.div
              initial={{ y: "100%", opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-[60px] bg-slate-950 border-t border-slate-900 text-white z-50 md:hidden overflow-hidden shadow-[0_-20px_40px_rgba(0,0,0,0.5)] rounded-t-3xl max-h-[80vh] overflow-y-auto"
            >
              <div className="p-4 space-y-3.5 pb-20">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-widest px-2">
                    More Menus
                  </span>
                  <div className="flex items-center gap-2">
                    <LanguageSwitcher direction="up" dark />
                    <NotificationsDropdown dark={false} />
                  </div>
                </div>
                <nav className="space-y-1">
                  {navItems.filter(item => item.visible !== false).map((item) => {
                    const isActive = activeTabId === item.id;
                    const hasSubItems = !!item.subItems;
                    const isExpanded = !!mobileExpands[item.id];

                    return (
                      <div key={item.id} className="space-y-1">
                        <button
                          onClick={() => { 
                            if (hasSubItems) {
                              toggleMobileExpand(item.id);
                            } else {
                              navigate(item.path); 
                              setSidebarOpen(false); 
                            }
                          }}
                          className={cn(
                            "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all",
                            isActive 
                              ? "bg-blue-600 text-white shadow-md shadow-blue-900/40" 
                              : "text-slate-400 hover:bg-slate-900 hover:text-white"
                          )}
                        >
                          <span className="flex items-center gap-3 min-w-0 text-left">
                            <item.icon size={18} className="shrink-0" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {hasSubItems && (
                            <ChevronDown size={14} className={cn("text-slate-400 shrink-0 transition-transform duration-200", isExpanded ? "rotate-180" : "")} />
                          )}
                        </button>

                        {/* Expand submenu for mobile drawer */}
                        <AnimatePresence>
                          {hasSubItems && isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="pl-4 pr-2 py-1 space-y-1 bg-slate-950 border border-slate-900 rounded-xl mt-1 overflow-hidden"
                            >
                              {item.subItems?.map((sub) => {
                                const SubIcon = sub.icon;
                                const isSubActive = location.pathname + location.search === sub.path;
                                return (
                                  <button
                                    key={sub.id}
                                    onClick={() => {
                                      navigate(sub.path);
                                      setSidebarOpen(false);
                                    }}
                                    className={cn(
                                      "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-bold transition-colors text-left",
                                      isSubActive 
                                        ? "bg-blue-650/40 text-blue-400" 
                                        : "text-slate-400 hover:bg-slate-900/60 hover:text-white"
                                    )}
                                  >
                                    <SubIcon size={14} className="shrink-0 text-slate-500" />
                                    <span className="truncate">{sub.label}</span>
                                  </button>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </nav>
                
                {onBackToPublic && (
                  <div className="border-t border-slate-900/60 pt-3 flex flex-col gap-2">
                    <button
                      onClick={() => { onBackToPublic(); setSidebarOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-xs font-extrabold text-blue-400 bg-slate-900 hover:bg-slate-850 transition-all border border-blue-950"
                    >
                      <ArrowUpRight size={16} />
                      {t('home')} Website
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Mobile Bottom Navigation Bar (Dashboard) */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-slate-900 bg-slate-950/95 backdrop-blur-lg pb-safe">
        <nav className="flex items-center justify-between px-6 py-3">
          {navItems.filter(item => item.visible !== false).slice(0, 4).map((item) => {
            const isActive = activeTabId === item.id;
            return (
              <button 
                key={item.id}
                onClick={() => {
                  navigate(item.path);
                  setSidebarOpen(false);
                }}
                className={cn(
                  "flex flex-col items-center gap-1 transition-all duration-300",
                  isActive ? "text-blue-400 scale-110" : "text-slate-400 hover:text-white"
                )}
              >
                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium tracking-wide truncate max-w-[60px] text-center">{item.label}</span>
              </button>
            );
          })}
          
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className={cn("flex flex-col items-center gap-1 transition-all", isSidebarOpen ? "text-blue-400" : "text-slate-400 hover:text-white")}
          >
            <Menu size={20} />
            <span className="text-[10px] font-medium tracking-wide">More</span>
          </button>
        </nav>
      </div>

      {/* Main Panel Content Container (takes full width with no side padding layout block) */}
      <main className="flex-1 min-w-0 flex flex-col pb-24 md:pb-0 mt-4 md:mt-0">
        <div className="flex-1 p-4 lg:p-8">
          <div className="max-w-6xl mx-auto">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <Routes>
                  <Route index element={
                    (isAdmin || isStaff) 
                      ? <Navigate to="management" replace /> 
                      : <Dashboard onApplyMembership={() => navigate('/membership')} />
                  } />
                  <Route path="home" element={<Dashboard onApplyMembership={() => navigate('/membership')} />} />
                  <Route path="savings" element={<SavingsPage />} />
                  <Route path="updates" element={<NewsUpdates />} />
                  <Route path="apply-loan" element={<LoanApplicationPage />} />
                  <Route path="management/*" element={<ManagementPage />} />
                  <Route path="analytics" element={<AnalyticsDashboard />} />
                  <Route path="admin" element={<AdminPanel />} />
                  <Route path="blogs" element={<BlogManagement />} />
                  <Route path="home-editor" element={<HomePageEditor />} />
                  <Route path="about-editor" element={<AboutPageEditor />} />
                  <Route path="member/:uid" element={<MemberDetailPage />} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
};

