import React, { useEffect, useState } from 'react';
import { Equb } from '../types';
import { Card, Button } from './ui';
import { Users, Calendar, ArrowRight, Dices, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';
import { useAuth, useLanguage } from '../App';

export const PublicEqubList = () => {
  const [equbs, setEqubs] = useState<Equb[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { language, t } = useLanguage();
  const { user } = useAuth();

  useEffect(() => {
    const fetchEqubs = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_EQUB_API_URL || import.meta.env.VITE_API_URL || ''}/api/equbs`);
        if (!res.ok) throw new Error('Failed to fetch');
        const data = await res.json();
        
        // Filter pending and active
        const filtered = data.filter((e: Equb) => e.status === 'pending' || e.status === 'active');
        
        filtered.sort((a: Equb, b: Equb) => {
          if (a.status === 'pending' && b.status !== 'pending') return -1;
          if (a.status !== 'pending' && b.status === 'pending') return 1;
          return 0;
        });

        setEqubs(filtered);
      } catch (err) {
        console.error('Error fetching public equbs:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEqubs();
    const interval = setInterval(fetchEqubs, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div className="p-8 text-center text-slate-500 animate-pulse">Loading active Equbs...</div>;
  }

  if (equbs.length === 0) {
    return (
      <div className="p-12 text-center rounded-3xl border border-slate-200 bg-white">
        <Dices size={48} className="mx-auto text-slate-300 mb-4" />
        <h3 className="text-xl font-bold text-slate-900 mb-2">
          {t('equb_no_active_found')}
        </h3>
        <p className="text-slate-500">
          {t('equb_no_active_desc')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black text-white mb-4">
            <Dices size={16} />
            <span className="text-xs font-bold uppercase tracking-widest">
              {t('equb_digital_badge')}
            </span>
          </div>
          <h3 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tighter leading-tight">
            {t('equb_active_title')}
          </h3>
          <p className="text-lg font-medium text-slate-500 mt-2 max-w-xl">
            {t('equb_active_subtitle')}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {equbs.map(equb => {
          const isFull = equb.members.length >= equb.poolSize;
          const alreadyJoined = user && (equb.members.includes(user.uid) || equb.createdBy === user.uid);
          const canJoin = equb.status === 'pending' && !isFull && !alreadyJoined;

          return (
            <Card key={equb.id} className="p-0 overflow-hidden flex flex-col bg-white rounded-[32px] border-none shadow-sm hover:shadow-xl transition-all duration-500 group">
              <div className="p-8 flex-1 space-y-6">
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <span className={cn(
                      "inline-flex items-center px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                      equb.status === 'active' ? "bg-emerald-100 text-emerald-800" : "bg-black text-white"
                    )}>
                      {equb.status === 'pending' ? t('equb_recruiting') : t('equb_in_progress')}
                    </span>
                    <h4 className="text-2xl font-black text-slate-900 line-clamp-1 tracking-tight group-hover:text-black transition-colors">{equb.name}</h4>
                  </div>
                </div>

                <div className="py-4 border-y border-slate-100/60">
                  <div className="mb-4">
                    <span className="block text-4xl font-black text-black tracking-tighter">
                      {equb.paymentAmount.toLocaleString()}
                    </span>
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                      ETB / {equb.frequency}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1 text-sm">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('equb_capacity')}</span>
                      <div className="flex items-center gap-2 font-black text-slate-900">
                        <Users size={16} className="text-slate-400" />
                        <span>{equb.members.length} / {equb.poolSize}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1 text-sm">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{t('equb_start_date')}</span>
                      <div className="flex items-center gap-2 font-black text-slate-900">
                        <Calendar size={16} className="text-slate-400" />
                        <span>{new Date(equb.startDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {equb.status === 'active' && (
                  <div className="bg-slate-50 p-4 rounded-2xl flex items-start gap-3">
                    <AlertCircle size={18} className="text-slate-400 mt-0.5 shrink-0" />
                    <p className="text-sm text-slate-500 leading-relaxed font-medium">
                      {t('equb_round_warning').replace('{round}', equb.currentRound.toString())}
                    </p>
                  </div>
                )}

                {equb.status === 'pending' && isFull && (
                  <div className="bg-slate-50 p-4 rounded-2xl flex items-start gap-3">
                    <AlertCircle size={18} className="text-black mt-0.5 shrink-0" />
                    <p className="text-sm text-black leading-relaxed font-medium">
                      {t('equb_full_soon_warning')}
                    </p>
                  </div>
                )}
              </div>

              <div className="p-4 pt-0">
                <Button
                  onClick={() => alreadyJoined ? navigate(`/equb/${equb.id}`) : navigate(`/equb/join/${equb.id}`)}
                  disabled={!canJoin && !alreadyJoined}
                  className={cn(
                    "w-full flex items-center justify-center gap-2 rounded-2xl py-6 text-sm font-black transition-all",
                    alreadyJoined 
                      ? "bg-brand-primary text-white hover:bg-brand-primary/90 shadow-lg hover:shadow-xl hover:-translate-y-1"
                      : canJoin 
                        ? "bg-black hover:bg-slate-800 text-white shadow-lg hover:shadow-xl hover:-translate-y-1" 
                        : "bg-slate-100 text-slate-400 opacity-80 cursor-not-allowed"
                  )}
                >
                  {alreadyJoined ? (
                    t('equb_already_joined')
                  ) : canJoin ? (
                    <>{t('equb_join_this')} <ArrowRight size={18} /></>
                  ) : (
                    t('equb_closed_new')
                  )}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
