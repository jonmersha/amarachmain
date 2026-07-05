import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Coins, Check, Plus } from 'lucide-react';
import { Card, Badge } from '../../../components/ui';
import { useLanguage, useAuth } from '../../../App';
import { PublicEqubList } from '../../../components/PublicEqubList';
import { EqubManagement } from '../../../components/EqubManagement';

export const EqubProductsList = ({ equbProducts }: { equbProducts: any[] }) => {
  const { language, t } = useLanguage();
  const { user } = useAuth();

  return (
    <motion.div
      key="equb-section"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="space-y-16"
    >
      <div className="bg-black text-white p-12 rounded-[40px] flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-10 -bottom-10 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="space-y-6 relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest border border-white/10">
            <Coins size={14} className="text-yellow-400" />
            {t('peer_rotating_pool')}
          </div>
          <h3 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight text-yellow-400 animate-pulse">
            {t('equb_how_it_works')}
          </h3>
          <p className="text-sm md:text-base text-blue-100/90 leading-relaxed font-semibold">
            {t('equb_how_desc')}
          </p>
        </div>

        <div className="pt-10 relative z-10">
          <div className="flex items-center gap-4 bg-white/5 border border-white/10 p-5 rounded-2xl w-fit">
            <div className="w-11 h-11 rounded-xl bg-yellow-500/20 text-yellow-400 flex items-center justify-center font-black text-xl shrink-0">
              %
            </div>
            <div>
              <p className="text-xs font-bold text-slate-100 uppercase tracking-widest">{t('equb_pre_qual')}</p>
              <p className="text-[11px] text-blue-100/70 mt-0.5 leading-normal">
                {t('equb_pre_qual_desc')}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-16 mt-16">
        {equbProducts.map((p, i) => (
          <Card key={i} className={`relative overflow-hidden border-none bg-[#f5f5f7] rounded-[40px] flex flex-col ${i % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} items-stretch min-h-[400px] group`}>
            {/* Card Image */}
            <div className="relative h-64 md:h-auto md:w-1/2 overflow-hidden shrink-0">
              <img 
                src={p.image} 
                alt={p.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                <Badge className="bg-brand-primary text-white border-none font-extrabold px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest leading-none shadow-md">
                  {p.cycle}
                </Badge>
              </div>
            </div>
            
            {/* Card Content */}
            <div className="flex flex-col justify-between p-8 md:p-12 md:w-1/2">
              {/* Info details */}
              <div className="space-y-4 mb-8">
                <h3 className="text-3xl lg:text-4xl font-black text-slate-950 tracking-tight leading-tight group-hover:text-brand-primary transition-colors">
                  {p.name}
                </h3>
                <p className="text-slate-500 text-base leading-relaxed font-semibold">
                  {p.desc}
                </p>
              </div>
              
              {/* Footer Specs of Card */}
              <div className="pt-8 border-t border-slate-200/60 flex flex-col gap-6 mt-auto">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 mb-1.5">
                    <Check className="text-brand-primary" size={12} />
                    {t('exclusive_benefits')}
                  </p>
                  <p className="text-sm font-bold text-slate-700 leading-normal">
                    {p.benefits}
                  </p>
                </div>
                
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 mb-1.5">
                    <Coins size={12} className="text-emerald-600" />
                    {language === 'am' ? 'የእጣ መጠን' : language === 'om' ? 'Hanga Qoodaa' : 'Share Amount'}
                  </p>
                  <p className="text-base font-black text-emerald-600 leading-normal">
                    {p.amount}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Public list of Equbs available to join */}
      <div className="bg-[#f5f5f7] rounded-[40px] border-none overflow-hidden p-6 sm:p-10 mb-8 mt-16">
        <PublicEqubList />
      </div>

      {/* Create Equb Call to Action / Management */}
      {user ? (
        <div className="bg-[#f5f5f7] rounded-[40px] border-none overflow-hidden p-6 sm:p-10 mb-16">
          <div className="mb-8 space-y-1">
            <h3 className="text-2xl font-black text-slate-950">
              {t('equb_hub_title')}
            </h3>
            <p className="text-slate-500 font-medium">
              {t('equb_hub_desc')}
            </p>
          </div>
          <div className="border border-slate-100 bg-slate-50/30 rounded-[32px] p-2 sm:p-4">
            <EqubManagement />
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-brand-primary to-blue-600 rounded-[32px] p-8 sm:p-12 text-center text-white relative overflow-hidden shadow-2xl">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay"></div>
          <div className="relative z-10 space-y-6 max-w-2xl mx-auto">
            <h3 className="text-3xl sm:text-4xl font-black tracking-tight">
              {t('start_own_equb')}
            </h3>
            <p className="text-blue-100 font-medium">
              {t('start_own_equb_desc')}
            </p>
            <Link 
              to="/login?redirect=/products?tab=equb"
              className="inline-flex items-center gap-2 bg-yellow-400 text-yellow-950 px-8 py-4 rounded-full font-black uppercase tracking-widest hover:bg-yellow-300 hover:scale-105 transition-all shadow-lg shadow-yellow-500/20"
            >
              <Plus size={20} />
              {t('login_create_equb')}
            </Link>
          </div>
        </div>
      )}
    </motion.div>
  );
};
