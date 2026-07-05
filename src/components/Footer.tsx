import React from 'react';
import { ChevronRight, Facebook, Twitter, Linkedin, Mail, Phone, MapPin, Instagram } from 'lucide-react';
import { Button } from './ui';
import { SystemConfig } from '../types';
import { useLanguage } from '../App';
import { Logo } from './Logo';
import { Link } from 'react-router-dom';

export const Footer = ({ config }: { config: SystemConfig | null }) => {
  const currentYear = new Date().getFullYear();
  const { t } = useLanguage();
  
  const defaultFooter = {
    address: "Addis Ababa, Ethiopia",
    phone: "+251 911 000 000",
    email: "info@amarachsacco.com",
    socials: {
      facebook: "#",
      twitter: "#",
      linkedin: "#",
      googlePlus: "",
      instagram: "",
      telegram: "",
      whatsapp: ""
    }
  };

  const footer = config?.footerInfo || defaultFooter;

  const GooglePlusIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" className={className}>
      <path d="M7 11v2.4h3.9c-.2 1-1.2 3-3.9 3-2.4 0-4.3-1.9-4.3-4.4S4.6 7.6 7 7.6c1.4 0 2.3.6 2.8 1.1l1.9-1.8C10.5 5.5 8.9 4.7 7 4.7 3.1 4.7 0 7.8 0 11.7s3.1 7 7 7c4 0 6.7-2.8 6.7-6.8 0-.5-.1-.9-.1-1.2H7zm17-.2h-2.4V8.4H19v2.4h-2.4v2.4H19v2.4h2.6v-2.4H24v-2.4z"/>
    </svg>
  );

  const TelegramIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" className={className}>
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
    </svg>
  );

  const WhatsAppIcon = ({ className }: { className?: string }) => (
    <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20" className={className}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
    </svg>
  );

  return (
    <footer className="bg-[#f5f5f7] pt-16 pb-28 md:pb-16 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-5 gap-12">
        <div className="space-y-4">
          <Link to="/" className="bg-white rounded-full p-2 w-16 h-16 flex items-center justify-center shadow-sm inline-block border-none">
            <Logo className="scale-90 origin-left" variant="compact" />
          </Link>
          <p className="text-slate-500 text-sm font-medium">{t('footer_desc')}</p>
          <div className="flex flex-wrap gap-4 pt-2">
            {footer?.socials?.facebook && <a href={footer.socials.facebook} className="text-slate-400 hover:text-black transition-colors"><Facebook size={20} /></a>}
            {footer?.socials?.twitter && <a href={footer.socials.twitter} className="text-slate-400 hover:text-black transition-colors"><Twitter size={20} /></a>}
            {footer?.socials?.linkedin && <a href={footer.socials.linkedin} className="text-slate-400 hover:text-black transition-colors"><Linkedin size={20} /></a>}
            {footer?.socials?.googlePlus && <a href={footer.socials.googlePlus} className="text-slate-400 hover:text-black transition-colors"><GooglePlusIcon /></a>}
            {footer?.socials?.instagram && <a href={footer.socials.instagram} className="text-slate-400 hover:text-black transition-colors"><Instagram size={20} /></a>}
            {footer?.socials?.telegram && <a href={footer.socials.telegram} className="text-slate-400 hover:text-black transition-colors"><TelegramIcon /></a>}
            {footer?.socials?.whatsapp && <a href={footer.socials.whatsapp} className="text-slate-400 hover:text-black transition-colors"><WhatsAppIcon /></a>}
          </div>
        </div>
        <div>
          <h4 className="font-bold text-black mb-4 tracking-tight text-xs uppercase">{t('quick_links')}</h4>
          <ul className="space-y-2 text-xs text-slate-500 font-medium">
            <li><Link to="/" className="hover:text-black hover:underline transition-colors">{t('home')}</Link></li>
            <li><Link to="/about" className="hover:text-black hover:underline transition-colors">{t('about')}</Link></li>
            <li><Link to="/products" className="hover:text-black hover:underline transition-colors">{t('products')}</Link></li>
            <li><Link to="/blog" className="hover:text-black hover:underline transition-colors">{t('blog')}</Link></li>
            <li><Link to="/news" className="hover:text-black hover:underline transition-colors">{t('news')}</Link></li>
            <li><Link to="/careers" className="hover:text-black hover:underline transition-colors">{t('careers')}</Link></li>
            <li><Link to="/faq" className="hover:text-black hover:underline transition-colors">{t('faq')}</Link></li>
            <li><Link to="/contact" className="hover:text-black hover:underline transition-colors">{t('contact_us')}</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-black mb-4 tracking-tight text-xs uppercase">{t('contact_us')}</h4>
          <ul className="space-y-3 text-xs text-slate-500 font-medium">
            <li className="flex items-center gap-2"><MapPin size={16} className="text-black" /> {footer.address}</li>
            <li className="flex items-center gap-2"><Phone size={16} className="text-black" /> {footer.phone}</li>
            <li className="flex items-center gap-2"><Mail size={16} className="text-black" /> {footer.email}</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold text-black mb-4 tracking-tight text-xs uppercase">{t('legal')}</h4>
          <ul className="space-y-2 text-xs text-slate-500 font-medium">
            <li><Link to="/privacy-policy" className="hover:text-black hover:underline">{t('privacy_policy')}</Link></li>
            <li><Link to="/terms-of-service" className="hover:text-black hover:underline">{t('terms_of_service')}</Link></li>
            <li><Link to="/cookie-policy" className="hover:text-black hover:underline">{t('cookie_policy')}</Link></li>
          </ul>
          
          <h4 className="font-bold text-black mt-8 mb-4 tracking-tight text-xs uppercase">{t('newsletter')}</h4>
          <p className="text-xs text-slate-500 mb-4 font-medium">{t('newsletter_desc')}</p>
          <div className="flex gap-2">
            <input type="email" placeholder="Email" className="flex-1 p-2 rounded-lg bg-white border border-slate-200 text-xs outline-none focus:border-black transition-colors" />
            <Button className="bg-black text-white hover:bg-slate-800 p-2 rounded-lg transition-colors border-none"><ChevronRight size={18} /></Button>
          </div>
        </div>
        <div className="h-full relative overflow-hidden rounded-2xl group flex flex-col">
          <a 
            href="https://play.google.com/store/apps/details?id=com.awash.saccos&pcampaignid=web_share" 
            target="_blank" 
            rel="noopener noreferrer"
            className="block h-full w-full relative"
          >
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10 transition-opacity group-hover:opacity-80" />
            <img 
              src="https://play-lh.googleusercontent.com/NQ9vGcB_VhrIRdY4atk1tp3297wMxHjIa4cGJBZCJco3-lsX7elJf6ZJO0_i8Socbc2Chxl3J2Ecr11pwu1pOw=w480-h960-rw" 
              alt="Get it on Google Play" 
              className="w-full h-full object-cover absolute inset-0 transition-transform duration-500 group-hover:scale-105" 
            />
            <div className="absolute bottom-4 left-4 right-4 z-20">
               <h4 className="font-black text-white text-lg tracking-tight leading-none mb-1 shadow-sm">Get Our App</h4>
               <p className="text-white/80 text-xs font-medium">Download on Google Play</p>
            </div>
          </a>
        </div>
      </div>
      <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-slate-200/60 text-center text-[10px] text-slate-400 font-medium uppercase tracking-widest">
        © {currentYear} Amarach SACCO. {t('all_rights_reserved')}
      </div>
    </footer>
  );
};
