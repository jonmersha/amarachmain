import React, { useState, useRef, useEffect } from 'react';
import { Globe, ChevronDown } from 'lucide-react';
import { useLanguage, Language } from '../App';
import { cn } from '../lib/utils';

export const LanguageSwitcher = ({ className, direction = 'down', dark = false }: { className?: string, direction?: 'up' | 'down', dark?: boolean }) => {
  const { language, setLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const languages: { code: Language; label: string; full: string }[] = [
    { code: 'en', label: 'EN', full: 'English' },
    { code: 'am', label: 'አማ', full: 'አማርኛ' },
    { code: 'om', label: 'OM', full: 'Oromoo' },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = languages.find(l => l.code === language);

  return (
    <div className={cn("relative", className)} ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex items-center justify-between w-full gap-2 px-2.5 py-1.5 rounded-full transition-all text-sm font-medium border",
          dark || direction === 'up' 
            ? "bg-slate-800/50 text-slate-200 border-slate-700 hover:bg-slate-700 hover:text-white" 
            : "bg-slate-100/50 text-slate-700 border-slate-200 hover:bg-slate-200/80"
        )}
      >
        <div className="flex items-center gap-2">
          <Globe size={14} className="text-blue-600" />
          <span>{currentLang?.label}</span>
        </div>
        <ChevronDown size={12} className={cn("transition-transform", isOpen ? "rotate-180" : "")} />
      </button>

      {isOpen && (
        <div className={cn(
          "absolute right-0 w-32 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 overflow-hidden animate-in fade-in zoom-in duration-200",
          direction === 'up' ? "bottom-full mb-2" : "mt-2"
        )}>
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                setLanguage(lang.code);
                setIsOpen(false);
              }}
              className={cn(
                "w-full text-left px-4 py-2 text-xs font-medium transition-colors flex items-center justify-between",
                language === lang.code 
                  ? "bg-blue-50 text-blue-600" 
                  : "text-slate-600 hover:bg-slate-50"
              )}
            >
              <span>{lang.full}</span>
              {language === lang.code && <div className="w-1.5 h-1.5 bg-blue-600 rounded-full" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
