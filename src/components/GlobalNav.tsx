import React, { useState } from 'react';
import { useLanguage, useAuth, logout } from '../App';
import { Logo } from './Logo';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Button } from './ui';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NotificationsDropdown } from './NotificationsDropdown';

export const GlobalNav = () => {
  const { t } = useLanguage();
  const { user, profile } = useAuth();
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const navItems = [
    { name: 'home', path: '/' },
    { name: 'blog', path: '/blog' },
    { name: 'news', path: '/news' },
    {
      name: 'company',
      items: [
        { name: 'careers', path: '/careers' },
        { name: 'about', path: '/about' },
        { name: 'contact', path: '/contact' }
      ]
    }
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-brand-primary shadow-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="bg-white rounded-full p-1 w-12 h-12 flex items-center justify-center shadow-sm -ml-2">
          <Logo variant="compact" />
        </Link>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              item.items ? (
                <div 
                  key={item.name}
                  className="relative group"
                  onMouseEnter={() => setActiveDropdown(item.name)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <button className="flex items-center gap-1 text-base font-bold text-white/70 hover:text-white pb-2 pt-2 transition-colors">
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
                            className="block px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-brand-primary hover:bg-slate-50 transition-colors"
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
                  className="text-base font-bold text-white/70 hover:text-white transition-colors"
                >
                  {t(item.name)}
                </Link>
              )
            ))}
          </div>
          
          <LanguageSwitcher dark />
          {user ? (
            <div className="flex items-center gap-4">
              <NotificationsDropdown />
              <Button size="sm" onClick={() => window.location.href = '/dashboard'}>
                {t('dashboard')}
              </Button>
            </div>
          ) : (
            <Button size="sm" onClick={() => window.location.href = '/login'}>
              {t('join_now')}
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
};
