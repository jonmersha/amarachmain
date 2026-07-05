import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth, useLanguage } from '../../App';
import { Equb, EqubMember } from '../../types';
import { Button, Card } from '../../components/ui';
import { Users, Calendar, CreditCard, ShieldCheck, ArrowLeft, Loader2, Link2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export const EqubJoinPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { t } = useLanguage();
  
  const [equb, setEqub] = useState<Equb | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    
    const fetchEqub = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_EQUB_API_URL || import.meta.env.VITE_API_URL || ''}/api/equbs`);
        if (!res.ok) throw new Error('Failed to fetch equbs');
        const equbs = await res.json();
        const found = equbs.find((e: Equb) => e.id === id);
        if (found) {
          setEqub(found);
        } else {
          setError('Equb not found or has been removed.');
        }
      } catch (err) {
        console.error('Error fetching equb:', err);
        setError('Failed to load Equb details.');
      } finally {
        setLoading(false);
      }
    };
    fetchEqub();
  }, [id]);

  const handleJoin = async () => {
    if (!user || !profile || !equb || !equb.id) return;
    setJoining(true);

    try {
      // Check if already a member
      const existingShares = equb.members.filter(m => m.id.startsWith(user.uid)).length;
      if (existingShares > 0) {
        const confirmDouble = window.confirm(`You already have ${existingShares} share(s) in this Equb. Do you want to purchase an additional share?`);
        if (!confirmDouble) {
          setJoining(false);
          return;
        }
      }

      // Check if full
      if (equb.members.length >= equb.poolSize) {
        alert('This Equb is already full!');
        setJoining(false);
        return;
      }

      await fetch(`${import.meta.env.VITE_EQUB_API_URL || import.meta.env.VITE_API_URL || ''}/api/equbs/${equb.id}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.uid,
          name: profile.name || user.displayName || 'Unknown User',
          phone: profile.phone || ''
        })
      });

      alert('Successfully joined the Equb!');
      navigate('/dashboard/home');
    } catch (err) {
      console.error('Error joining equb:', err);
      alert('Failed to join Equb. Please try again.');
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-blue-600" size={48} />
      </div>
    );
  }

  if (error || !equb) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl max-w-md text-center">
          <h2 className="text-xl font-bold mb-2">Oops!</h2>
          <p>{error}</p>
          <Button onClick={() => navigate('/')} className="mt-6" variant="outline">Go to Homepage</Button>
        </div>
      </div>
    );
  }

  const isFull = equb.members.length >= equb.poolSize;
  const isStarted = equb.status !== 'pending';

  return (
    <div className="min-h-[80vh] bg-[#f5f5f7] py-12 px-4">
      <div className="max-w-xl mx-auto space-y-6">
        <button 
          onClick={() => navigate('/')} 
          className="text-slate-500 hover:text-slate-900 flex items-center gap-2 text-sm font-bold transition-colors"
        >
          <ArrowLeft size={16} /> {t('equb_join_back_home')}
        </button>

        <Card className="p-8 relative overflow-hidden border-none rounded-[32px] bg-white">
          <div className="absolute top-0 left-0 w-full h-2 bg-black" />
          
          <div className="text-center mb-8 pt-4">
            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 rotate-3">
              <Link2 size={32} />
            </div>
            <h1 className="text-4xl font-black text-black tracking-tighter mb-2">{t('equb_invited')}</h1>
            <p className="text-slate-500">{t('equb_join_subtitle').replace('{equbName}', equb.name)}</p>
          </div>

          <div className="space-y-4 mb-8">
            <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
              <div className="flex items-center gap-3 text-slate-700">
                <CreditCard size={20} className="text-blue-500" />
                <span className="font-bold">{t('equb_contribution')}</span>
              </div>
              <span className="font-black text-lg text-slate-900">{equb.paymentAmount.toLocaleString()} {t('etb') || 'ETB'} <span className="text-sm font-medium text-slate-500">/{equb.frequency}</span></span>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
              <div className="flex items-center gap-3 text-slate-700">
                <Calendar size={20} className="text-purple-500" />
                <span className="font-bold">{t('equb_start_date')}</span>
              </div>
              <span className="font-bold text-slate-900">{new Date(equb.startDate).toLocaleDateString()}</span>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl flex items-center justify-between border border-slate-100">
              <div className="flex items-center gap-3 text-slate-700">
                <Users size={20} className="text-emerald-500" />
                <span className="font-bold">{t('equb_members_count')}</span>
              </div>
              <span className="font-bold text-slate-900">{equb.members.length} / {equb.poolSize}</span>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            {isStarted ? (
              <div className="bg-amber-50 text-amber-700 p-4 rounded-xl text-center font-bold">
                {t('equb_started_warning')}
              </div>
            ) : isFull ? (
              <div className="bg-slate-100 text-slate-500 p-4 rounded-xl text-center font-bold">
                {t('equb_full_warning')}
              </div>
            ) : !user ? (
              <div className="space-y-3">
                <Button onClick={() => navigate('/login')} className="w-full h-14 text-lg">
                  {t('equb_login_to_join')}
                </Button>
                <p className="text-xs text-center text-slate-500">
                  {t('equb_login_warning')}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <Button 
                  onClick={handleJoin} 
                  disabled={joining} 
                  className={cn(
                    "w-full h-14 text-lg gap-2 transition-all bg-black text-white hover:bg-slate-800 border-none rounded-xl font-bold",
                    joining && "opacity-70 cursor-not-allowed"
                  )}
                >
                  {joining ? <Loader2 className="animate-spin" /> : <ShieldCheck />} 
                  {joining ? t('sending') || 'Joining...' : t('equb_join_btn')}
                </Button>
                <p className="text-xs text-center text-slate-500">
                  {t('equb_join_disclaimer')}
                </p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
