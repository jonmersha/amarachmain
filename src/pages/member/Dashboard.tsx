import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PiggyBank, CreditCard, TrendingUp, ShieldCheck, AlertCircle, 
  ArrowUpRight, ArrowDownLeft, Plus, History, Calendar, Users, 
  BookOpen, Bell, Sparkles, MapPin, Clock, CheckCircle2, CheckCircle, 
  BellRing, Sparkle, RefreshCw, X, Dices
} from 'lucide-react';
import { collection, query, where, onSnapshot, Timestamp } from '../../lib/db';
import { db } from '../../lib/db';
import { useAuth, useLanguage } from '../../App';
import { SavingsAccount, LoanApplication, Transaction } from '../../types';
import { Button, Card, Badge } from '../../components/ui';
import { format } from 'date-fns';
import { cn } from '../../lib/utils';
import { Link } from 'react-router-dom';

export interface DashboardEvent {
  id: string;
  title: string;
  category: 'sacco_meeting' | 'financial_literacy' | 'important_deadline' | 'personal_scheduled';
  date: string;
  time: string;
  location?: string;
  description: string;
  rsvpStatus?: 'attending' | 'interested' | null;
  reminderSet?: boolean;
  amountText?: string;
}

export const Dashboard = ({ onApplyMembership }: { onApplyMembership: () => void }) => {
  const { profile, isMember, loading: authLoading } = useAuth();
  const { t } = useLanguage();
  const [savings, setSavings] = useState<SavingsAccount[]>([]);
  const [equbs, setEqubs] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [events, setEvents] = useState<DashboardEvent[]>([]);

  const [activeAlert, setActiveAlert] = useState<{ message: string; type: 'success' | 'info' } | null>(null);
  const [eventFilter, setEventFilter] = useState<'all' | 'personal' | 'cooperative'>('all');

  // Interactive Modals State
  const [isSavingsModalOpen, setIsSavingsModalOpen] = useState(false);
  const [isTransactionsModalOpen, setIsTransactionsModalOpen] = useState(false);
  const [isGoalsModalOpen, setIsGoalsModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<DashboardEvent | null>(null);

  const triggerAlert = (message: string, type: 'success' | 'info' = 'success') => {
    setActiveAlert({ message, type });
    setTimeout(() => {
      setActiveAlert(null);
    }, 4500);
  };

  const handleToggleReminder = (id: string) => {
    setEvents(prev => prev.map(ev => {
      if (ev.id === id) {
        const nextSet = !ev.reminderSet;
        triggerAlert(
          nextSet 
            ? `Reminder scheduled successfully for "${ev.title}"! We'll alert you on its date.`
            : `Reminder cancelled for "${ev.title}".`,
          'success'
        );
        return { ...ev, reminderSet: nextSet };
      }
      return ev;
    }));
  };

  const handleRSVP = (id: string, status: 'attending' | 'interested') => {
    setEvents(prev => prev.map(ev => {
      if (ev.id === id) {
        const titleShort = ev.title;
        triggerAlert(
          status === 'attending' 
            ? `Fantastic! You're registered as Attending "${titleShort}". We added this to your calendar list.`
            : `Marked as Interested in "${titleShort}".`,
          'info'
        );
        return { ...ev, rsvpStatus: status };
      }
      return ev;
    }));
  };

  useEffect(() => {
    if (authLoading) return;
    if (!profile) return;
    const qSavings = query(collection(db, 'savings'), where('userId', '==', profile.uid));
    const unsubSavings = onSnapshot(qSavings, (snap) => {
      setSavings(snap.docs.map(d => ({ id: d.id, ...d.data() } as SavingsAccount)));
    }, (error) => {
      console.error('Error in Dashboard savings listener:', error);
    });

    let isMounted = true;
    const fetchEqubs = async () => {
      try {
        const res = await fetch(`${import.meta.env.VITE_EQUB_API_URL || import.meta.env.VITE_API_URL || ''}/api/equbs`);
        if (!res.ok) throw new Error('Failed to fetch equbs');
        const allEqubs = await res.json();
        const userEqubs = allEqubs.filter((eq: any) => 
          eq.members?.some((m: any) => m.userId === profile.uid || m.id.startsWith(profile.uid)) || 
          eq.creatorId === profile.uid
        );
        if (isMounted) setEqubs(userEqubs);
      } catch (error) {
        console.error('Error fetching equbs:', error);
      }
    };

    fetchEqubs();
    const equbsInterval = setInterval(fetchEqubs, 5000);

    return () => {
      isMounted = false;
      clearInterval(equbsInterval);
      unsubSavings();
    };
  }, [authLoading, profile]);

  const totalBalance = savings.reduce((acc, s) => acc + s.balance, 0);

  const filteredEvents = events.filter(ev => {
    if (eventFilter === 'personal') {
      return ev.category === 'personal_scheduled' || ev.category === 'important_deadline';
    }
    if (eventFilter === 'cooperative') {
      return ev.category === 'sacco_meeting' || ev.category === 'financial_literacy';
    }
    return true;
  });

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">{t('welcome_back')}, {profile?.displayName}</h1>
          <p className="text-slate-600">{t('accounts_today_desc')}</p>
        </div>
      </header>

      {!isMember && (
        <Card className={`p-6 text-white border-none shadow-xl relative overflow-hidden ${profile?.membershipStatus === 'none' ? 'bg-orange-500 shadow-orange-200' : 'bg-blue-600 shadow-blue-200'}`}>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-32 translate-x-32" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2">
              <h3 className="text-xl font-bold">
                {profile?.membershipStatus === 'none' ? 'Complete Your Membership Application!' : t('unlock_full_services')}
              </h3>
              <p className={profile?.membershipStatus === 'none' ? 'text-orange-100 max-w-lg font-medium' : 'text-blue-100 max-w-lg'}>
                {profile?.membershipStatus === 'none' 
                  ? 'You are currently a Prospectus. To unlock all savings products, instant loans, and full cooperative benefits, please submit your complete membership application today.'
                  : t('unlock_full_services_desc')}
              </p>
            </div>
            <Button 
              onClick={onApplyMembership}
              className={`whitespace-nowrap px-8 py-6 text-lg font-bold rounded-xl ${profile?.membershipStatus === 'none' ? 'bg-white text-orange-600 hover:bg-orange-50' : 'bg-white text-blue-600 hover:bg-blue-50'}`}
            >
              {profile?.membershipStatus === 'none' ? 'Apply for Membership Now' : t('apply_now')}
            </Button>
          </div>
        </Card>
      )}

      {isMember && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card 
          className="p-6 space-y-4 cursor-pointer hover:shadow-md transition-shadow group"
          onClick={() => setIsSavingsModalOpen(true)}
        >
          <div className="flex items-center justify-between">
            <div className="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors">
              <PiggyBank size={24} />
            </div>
            <Badge variant="success">Active</Badge>
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">{t('total_savings')}</p>
            <h3 className="text-3xl font-bold text-slate-950">{t('etb')} {totalBalance.toLocaleString()}</h3>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs text-green-600 font-bold">
              <TrendingUp size={14} />
              +2.4% from last month
            </div>
            <span className="text-xs text-blue-600 font-bold opacity-0 group-hover:opacity-100 transition-opacity">View details →</span>
          </div>
        </Card>

        {/* Active Equb Card */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="p-2 bg-yellow-50 rounded-lg text-yellow-600">
              <Dices size={24} />
            </div>
            {equbs.filter(e => e.status === 'active').length > 0 ? (
              <Badge className="bg-emerald-100 text-emerald-800">Active</Badge>
            ) : (
              <Badge className="bg-slate-100 text-slate-500">None</Badge>
            )}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-500">{t('equb_active_equbs_card')}</p>
            <h3 className="text-3xl font-bold text-slate-950">
              {equbs.filter(e => e.status === 'active').length}
            </h3>
          </div>
          <div className="flex items-center gap-2 text-xs text-yellow-600 font-bold">
            <Link to="/products?tab=equb" className="flex items-center gap-1 hover:underline">
              <ArrowUpRight size={14} /> {t('equb_view_equbs')}
            </Link>
          </div>
        </Card>

        <Card className="p-6 space-y-4 bg-slate-950 text-white border-none relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-slate-900 rounded-full translate-x-12 -translate-y-12 opacity-60" />
          <div className="relative z-10 flex items-center justify-between">
            <div className="p-2 bg-slate-900 rounded-lg text-blue-400">
              <ShieldCheck size={24} />
            </div>
          </div>
          <div className="relative z-10">
            <p className="text-sm font-medium text-slate-400">{t('membership_status_label')}</p>
            <h3 className="text-xl font-bold capitalize">{t(profile?.membershipStatus || 'None')}</h3>
          </div>
          <div className="relative z-10 flex items-center gap-2 text-xs text-slate-400">
            <AlertCircle size={14} />
            {isMember ? 'Full access granted' : 'Limited access'}
          </div>
        </Card>

        {/* Dynamic Highlight Card for Next Event */}
        <Card className="p-6 space-y-4 bg-gradient-to-br from-indigo-50/50 via-blue-50/30 to-indigo-100/10 border-indigo-100 shadow-sm relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-24 h-24 bg-indigo-500/5 rounded-full" />
          <div className="flex items-center justify-between">
            <div className="p-2 bg-indigo-100/80 rounded-lg text-indigo-700">
              <Calendar size={22} />
            </div>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-indigo-100/80 text-indigo-800 tracking-wider">
              Soon
            </span>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-900/60">Upcoming Highlight</p>
            <h3 className="text-[15px] font-bold text-indigo-950 tracking-tight leading-snug mt-1">
              Financial Literacy Seminar
            </h3>
            <p className="text-xs text-indigo-700 font-medium mt-0.5">May 24, 2026 • 2:00 PM</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Clock size={13} className="text-slate-400" />
            <span className="truncate">Virtual Room & Main Tower</span>
          </div>
        </Card>
      </div>
      )}


      {/* Dynamic Notification Toast Popover Area */}
      <AnimatePresence>
        {activeAlert && (
          <motion.div
            initial={{ opacity: 0, y: -15, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            className="p-4 rounded-xl border border-indigo-100 bg-indigo-50/80 text-indigo-950 flex items-center justify-between gap-3 shadow-sm shadow-indigo-100/50 backdrop-blur-sm"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="text-amber-500 shrink-0 fill-amber-500 animate-pulse" size={18} />
              <p className="text-xs font-bold leading-relaxed">{activeAlert.message}</p>
            </div>
            <button 
              onClick={() => setActiveAlert(null)}
              className="p-1 text-indigo-800 hover:bg-indigo-100/70 rounded-full transition-colors shrink-0"
              title="Close Notification"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {isMember && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
                <Calendar className="text-blue-600" size={20} />
                Your Personalized Events & Action Center
              </h2>
              <p className="text-xs text-slate-600">
                Interactive timeline of cooperative training sessions, assemblies, and recurring direct-debits.
              </p>
            </div>

          {/* Interactive Category Tabs filter */}
          <div className="flex p-0.5 bg-slate-100 rounded-lg self-start">
            <button
              onClick={() => setEventFilter('all')}
              className={cn(
                "px-3 py-1.5 text-xs font-extrabold rounded-md transition-all",
                eventFilter === 'all' 
                  ? "bg-white text-slate-950 shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              All Events
            </button>
            <button
              onClick={() => setEventFilter('personal')}
              className={cn(
                "px-3 py-1.5 text-xs font-extrabold rounded-md transition-all",
                eventFilter === 'personal' 
                  ? "bg-white text-slate-950 shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              My Schedule
            </button>
            <button
              onClick={() => setEventFilter('cooperative')}
              className={cn(
                "px-3 py-1.5 text-xs font-extrabold rounded-md transition-all",
                eventFilter === 'cooperative' 
                  ? "bg-white text-slate-950 shadow-sm" 
                  : "text-slate-600 hover:text-slate-900"
              )}
            >
              Cooperative
            </button>
          </div>
        </div>

        {/* Responsive Events Cards Grid */}
        {filteredEvents.length === 0 ? (
          <div className="py-12 text-center bg-slate-50 rounded-2xl border border-slate-100 text-slate-500 font-medium">
            <Calendar className="mx-auto text-slate-300 mb-3" size={32} />
            No events scheduled for this category.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((ev) => {
            const isLiteracy = ev.category === 'financial_literacy';
            const isSacco = ev.category === 'sacco_meeting';
            const isDeadline = ev.category === 'important_deadline';
            const isPersonal = ev.category === 'personal_scheduled';

            return (
              <Card 
                key={ev.id} 
                onClick={() => setSelectedEvent(ev)}
                className={cn(
                  "p-5 flex flex-col justify-between transition-all duration-300 hover:shadow-md hover:scale-[1.02] cursor-pointer",
                  isDeadline ? "border-amber-200/80 bg-gradient-to-br from-amber-50/10 to-transparent" : 
                  isLiteracy ? "border-emerald-200/80 bg-gradient-to-br from-emerald-50/10 to-transparent" :
                  isPersonal ? "border-blue-200/80 bg-gradient-to-br from-blue-50/10 to-transparent" :
                  "border-indigo-200/80 bg-gradient-to-br from-indigo-50/10 to-transparent"
                )}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    {/* Event Category Badges */}
                    {isSacco && (
                      <span className="bg-indigo-100/90 text-indigo-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                        <Users size={10} className="stroke-[2.5]" />
                        SACCO Assembly
                      </span>
                    )}
                    {isLiteracy && (
                      <span className="bg-emerald-100/90 text-emerald-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                        <BookOpen size={10} className="stroke-[2.5]" />
                        Member Academy
                      </span>
                    )}
                    {isDeadline && (
                      <span className="bg-amber-100/90 text-amber-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                        <AlertCircle size={10} className="stroke-[2.5]" />
                        Account Action
                      </span>
                    )}
                    {isPersonal && (
                      <span className="bg-blue-100/90 text-blue-800 text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                        <PiggyBank size={10} className="stroke-[2.5]" />
                        Savings Schedule
                      </span>
                    )}

                    {/* Quick indicator of user response status */}
                    {ev.rsvpStatus === 'attending' && (
                      <span className="text-[10px] text-green-700 font-extrabold flex items-center gap-0.5 bg-green-50 px-1.5 py-0.5 rounded-md">
                        <CheckCircle size={11} className="fill-green-100" />
                        Attending
                      </span>
                    )}
                    {ev.rsvpStatus === 'interested' && (
                      <span className="text-[10px] text-indigo-700 font-bold flex items-center gap-0.5 bg-indigo-50 px-1.5 py-0.5 rounded-md">
                        Interested
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-sm font-extrabold text-slate-950 leading-snug">
                      {ev.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-normal">
                      {ev.description}
                    </p>
                  </div>

                  {/* Date, location and financial highlights information */}
                  <div className="pt-2 border-t border-slate-100/80 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                      <Clock size={13} className="text-slate-400 shrink-0" />
                      <span>{ev.date} at {ev.time}</span>
                    </div>
                    {ev.location && (
                      <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
                        <MapPin size={13} className="text-slate-400 shrink-0" />
                        <span className="truncate">{ev.location}</span>
                      </div>
                    )}
                    {ev.amountText && (
                      <div className="flex items-center gap-2 text-xs text-slate-900 font-extrabold bg-blue-50/50 p-1 rounded border border-blue-100/40 w-fit">
                        <TrendingUp size={13} className="text-blue-600 shrink-0" />
                        <span>Recurring Value: {ev.amountText}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* RSVP / Notification Actions bar bottom */}
                <div className="flex items-center justify-between gap-3 pt-4 mt-4 border-t border-slate-100/80">
                  <div className="flex items-center gap-1.5">
                    {/* Toggle Alert reminders */}
                    <button
                      onClick={() => handleToggleReminder(ev.id)}
                      className={cn(
                        "p-1.5 rounded-lg border transition-colors flex items-center justify-center",
                        ev.reminderSet 
                          ? "bg-amber-100 border-amber-200 text-amber-700 hover:bg-amber-100/80" 
                          : "bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                      )}
                      title={ev.reminderSet ? "Reminder Scheduled" : "Schedule Alert Notification"}
                    >
                      {ev.reminderSet ? (
                        <BellRing size={14} className="animate-wiggle" />
                      ) : (
                        <Bell size={14} />
                      )}
                    </button>
                    <span className="text-[10px] text-slate-400 font-medium font-mono">
                      {ev.reminderSet ? "Alert Set" : "Notify"}
                    </span>
                  </div>

                  {/* Actions Tray depending on Category */}
                  {(isSacco || isLiteracy) ? (
                    <div className="flex gap-1.5">
                      {ev.rsvpStatus !== 'attending' && (
                        <button
                          onClick={() => handleRSVP(ev.id, 'attending')}
                          className="px-2.5 py-1 text-[10px] font-extrabold rounded bg-blue-600 hover:bg-blue-700 text-white transition-colors"
                        >
                          RSVP Confirm
                        </button>
                      )}
                      {ev.rsvpStatus !== 'interested' && (
                        <button
                          onClick={() => handleRSVP(ev.id, 'interested')}
                          className="px-2.5 py-1 text-[10px] font-extrabold rounded bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors"
                        >
                          Interested
                        </button>
                      )}
                    </div>
                  ) : (
                    <button
                      onClick={() => triggerAlert(`Your action tracking folder updated for item: "${ev.title}".`, 'info')}
                      className="px-2.5 py-1 text-[10px] font-extrabold rounded bg-slate-950 hover:bg-slate-800 text-white transition-colors"
                    >
                      {isDeadline ? "Verify Files" : "Check Schedule"}
                    </button>
                  )}
                </div>
              </Card>
            );
          })}
          </div>
        )}
      </section>
      )}

      {isMember && equbs.length > 0 && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold text-slate-950 flex items-center gap-2">
                <Dices className="text-yellow-600" size={20} />
                {t('equb_your_active_equbs')}
              </h2>
              <p className="text-xs text-slate-600">{t('equb_track_status')}</p>
            </div>
            <Link to="/products?tab=equb" className="px-3 py-1.5 text-xs font-bold bg-yellow-50 text-yellow-700 hover:bg-yellow-100 rounded-lg">
              {t('equb_explore_more')}
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {equbs.map(equb => {
              const myShares = equb.members?.filter((m: any) => m.userId === profile?.uid || m.id.startsWith(profile?.uid || '')).length || 0;
              return (
                <Card key={equb.id} className="p-5 flex items-center justify-between border border-slate-200 hover:shadow-md transition-shadow">
                  <div>
                    <h3 className="font-bold text-slate-900">{equb.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={cn(
                        "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full",
                        equb.status === 'active' ? "bg-emerald-100 text-emerald-700" :
                        equb.status === 'completed' ? "bg-slate-100 text-slate-600" :
                        "bg-amber-100 text-amber-700"
                      )}>
                        {equb.status}
                      </span>
                      <span className="text-xs font-medium text-slate-500">• {myShares} {t('equb_shares')}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block font-bold text-emerald-600">{equb.paymentAmount.toLocaleString()} ETB</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">/{equb.frequency}</span>
                  </div>
                </Card>
              )
            })}
          </div>
        </section>
      )}

      {isMember && (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-950">{t('recent_transactions')}</h3>
            <Button variant="ghost" size="sm" onClick={() => setIsTransactionsModalOpen(true)}>{t('view_all_btn')}</Button>
          </div>
          <div className="space-y-4">
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm bg-slate-50 rounded-xl border border-slate-100">
                No recent transactions.
              </div>
            ) : (
              transactions.slice(0, 5).map((tx) => (
              <div key={tx.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-blue-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2 rounded-full",
                    tx.type === 'deposit' ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                  )}>
                    {tx.type === 'deposit' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-950">{tx.description}</p>
                    <p className="text-xs text-slate-500">{format(tx.timestamp.toDate(), 'MMM d, yyyy')}</p>
                  </div>
                </div>
                <p className={cn(
                  "font-bold",
                  tx.type === 'deposit' ? "text-green-600" : "text-slate-950"
                )}>
                  {tx.type === 'deposit' ? '+' : '-'}{t('etb')} {tx.amount.toLocaleString()}
                </p>
              </div>
            )))}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-slate-950">{t('savings_goals')}</h3>
            <Button variant="ghost" size="sm" onClick={() => setIsGoalsModalOpen(true)}>{t('manage_btn')}</Button>
          </div>
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">Emergency Fund</span>
                <span className="text-slate-500">75%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-blue-600 rounded-full w-3/4" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">New Home</span>
                <span className="text-slate-500">30%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-orange-500 rounded-full w-[30%]" />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-slate-700">Education</span>
                <span className="text-slate-500">12%</span>
              </div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-green-500 rounded-full w-[12%]" />
              </div>
            </div>
          </div>
        </Card>
      </div>
      )}

      {/* Modals */}
      <AnimatePresence>
        {isSavingsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Your Savings Accounts</h3>
                  <p className="text-sm text-slate-500 mt-1">Detailed breakdown of your balances</p>
                </div>
                <button onClick={() => setIsSavingsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-4">
                {savings.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">No savings accounts found.</div>
                ) : (
                  savings.map(acc => (
                    <div key={acc.id} className="p-4 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                          <PiggyBank size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 capitalize">{acc.type} Savings</p>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">#{acc.id.substring(0,8).toUpperCase()}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-emerald-600">{acc.balance.toLocaleString()} ETB</p>
                        <p className="text-xs text-green-600 font-bold mt-0.5">+2.4% APY</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
              <div className="p-6 border-t border-slate-100 bg-slate-50">
                <Button className="w-full" onClick={() => setIsSavingsModalOpen(false)}>Close</Button>
              </div>
            </motion.div>
          </div>
        )}

        {isTransactionsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">All Transactions</h3>
                  <p className="text-sm text-slate-500 mt-1">Your complete financial history</p>
                </div>
                <button onClick={() => setIsTransactionsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-3">
                {transactions.length === 0 ? (
                  <div className="text-center py-8 text-slate-500">No transactions found.</div>
                ) : (
                  transactions.map(tx => (
                  <div key={tx.id} className="flex items-center justify-between p-4 rounded-xl border border-slate-100 hover:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={cn(
                        "p-2.5 rounded-full",
                        tx.type === 'deposit' ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                      )}>
                        {tx.type === 'deposit' ? <ArrowDownLeft size={20} /> : <ArrowUpRight size={20} />}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{tx.description}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{format(tx.timestamp.toDate(), 'MMM d, yyyy • h:mm a')}</p>
                      </div>
                    </div>
                    <p className={cn(
                      "font-bold text-lg",
                      tx.type === 'deposit' ? "text-green-600" : "text-slate-900"
                    )}>
                      {tx.type === 'deposit' ? '+' : '-'}{tx.amount.toLocaleString()} ETB
                    </p>
                  </div>
                )))}
              </div>
            </motion.div>
          </div>
        )}

        {selectedEvent && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-slate-900 leading-tight">Event Details</h3>
                  </div>
                </div>
                <button onClick={() => setSelectedEvent(null)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="p-6 overflow-y-auto space-y-6">
                <div>
                  <h4 className="text-2xl font-black text-slate-900 mb-2">{selectedEvent.title}</h4>
                  <p className="text-slate-600 text-sm leading-relaxed">{selectedEvent.description}</p>
                </div>
                
                <div className="bg-slate-50 p-4 rounded-xl space-y-3 border border-slate-100">
                  <div className="flex items-center gap-3 text-sm text-slate-700">
                    <Clock size={16} className="text-slate-400" />
                    <span className="font-medium">{selectedEvent.date} • {selectedEvent.time}</span>
                  </div>
                  {selectedEvent.location && (
                    <div className="flex items-center gap-3 text-sm text-slate-700">
                      <MapPin size={16} className="text-slate-400" />
                      <span className="font-medium">{selectedEvent.location}</span>
                    </div>
                  )}
                  {selectedEvent.amountText && (
                    <div className="flex items-center gap-3 text-sm text-slate-700">
                      <TrendingUp size={16} className="text-blue-500" />
                      <span className="font-bold text-blue-700">Value: {selectedEvent.amountText}</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="p-6 border-t border-slate-100 bg-slate-50 flex gap-3">
                <Button className="flex-1" onClick={() => { handleToggleReminder(selectedEvent.id); setSelectedEvent(null); }}>
                  {selectedEvent.reminderSet ? 'Cancel Alert' : 'Set Reminder'}
                </Button>
                <Button variant="outline" className="flex-1" onClick={() => setSelectedEvent(null)}>Close</Button>
              </div>
            </motion.div>
          </div>
        )}

        {isGoalsModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden flex flex-col max-h-[85vh]"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 bg-white">
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Manage Savings Goals</h3>
                  <p className="text-sm text-slate-500 mt-1">Add, edit or remove your financial targets</p>
                </div>
                <button onClick={() => setIsGoalsModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="p-12 text-center text-slate-500">
                <TrendingUp size={48} className="mx-auto text-slate-200 mb-4" />
                <p className="font-medium">Goal management feature is coming soon!</p>
                <p className="text-sm mt-2">You'll be able to link specific accounts to your goals.</p>
              </div>
              <div className="p-6 border-t border-slate-100 bg-slate-50">
                <Button className="w-full" onClick={() => setIsGoalsModalOpen(false)}>Close</Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
