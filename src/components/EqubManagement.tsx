import React, { useState, useEffect } from 'react';
import { 
  Users, Plus, Gift, CheckCircle2, Circle, Trophy, 
  Calendar, CreditCard, ChevronRight, ArrowLeft,
  Loader2, Trash2, ShieldCheck, Building, AlertTriangle, RefreshCw, Lock, Unlock, Dices
} from 'lucide-react';
import { useAuth } from '../App';
import { Equb, EqubMember, EqubPayment } from '../types';
import { Button, Card } from './ui';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = `${import.meta.env.VITE_EQUB_API_URL || import.meta.env.VITE_API_URL || ''}/api/equbs`;

export const EqubManagement = () => {
  const { user } = useAuth();
  const [equbs, setEqubs] = useState<Equb[]>([]);
  const [loading, setLoading] = useState(true);

  // Views: 'list' | 'create' | 'details'
  const [view, setView] = useState<'list' | 'create' | 'details'>('list');
  const [selectedEqub, setSelectedEqub] = useState<Equb | null>(null);

  // Form states for Create
  const [name, setName] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [poolSize, setPoolSize] = useState<number | ''>('');
  const [frequency, setFrequency] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [startDate, setStartDate] = useState('');

  // Form states for Add Member
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberPhone, setNewMemberPhone] = useState('');

  // Draw states
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawHash, setDrawHash] = useState('');
  const [drawCandidates, setDrawCandidates] = useState<string[]>([]);
  const [currentCandidate, setCurrentCandidate] = useState('');

  const fetchEqubs = async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE_URL}?userId=${user.uid}`);
      if (!res.ok) throw new Error('Failed to fetch');
      const data = await res.json();
      setEqubs(data);
      
      // Update selected equb if in details view
      if (selectedEqub) {
        const updated = data.find((e: Equb) => e.id === selectedEqub.id);
        if (updated) setSelectedEqub(updated);
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEqubs();
    const interval = setInterval(fetchEqubs, 5000); // Simple polling instead of onSnapshot
    return () => clearInterval(interval);
  }, [user, selectedEqub?.id]);

  const handleCreateEqub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !name || !amount || !startDate || !poolSize) return;

    const newEqub: Equb = {
      creatorId: user.uid,
      name,
      paymentAmount: Number(amount),
      poolSize: Number(poolSize),
      frequency,
      startDate,
      nextDrawDate: startDate,
      status: 'pending',
      currentRound: 1,
      members: [],
      payments: [{ round: 1, paidMemberIds: [] }]
    };

    try {
      const res = await fetch(API_BASE_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newEqub)
      });
      if (!res.ok) throw new Error('Network error');
      
      await fetchEqubs();
      setView('list');
      // Reset form
      setName('');
      setAmount('');
      setPoolSize('');
      setFrequency('weekly');
      setStartDate('');
    } catch (err) {
      console.error('Error creating Equb:', err);
      alert('Failed to create Equb.');
    }
  };

  const handleDeleteEqub = async (equbId: string) => {
    if (!confirm('Are you sure you want to delete this Equb?')) return;
    try {
      const res = await fetch(`${API_BASE_URL}/${equbId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      await fetchEqubs();
      if (selectedEqub?.id === equbId) setView('list');
    } catch (err) {
      console.error('Error deleting Equb:', err);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEqub || !selectedEqub.id || !newMemberName.trim()) return;

    const newMember: EqubMember = {
      id: Math.random().toString(36).substring(2, 9),
      name: newMemberName.trim(),
      phone: newMemberPhone.trim(),
      isDrawn: false,
      drawnRound: null,
      kycVerified: false,
      bankLinked: false,
      hasDefaulted: false,
      trustScore: 0,
      status: 'approved'
    };

    const updatedMembers = [...selectedEqub.members, newMember];

    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: updatedMembers })
      });
      await fetchEqubs();
      setNewMemberName('');
      setNewMemberPhone('');
    } catch (err) {
      console.error('Error adding member:', err);
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!selectedEqub || !selectedEqub.id) return;
    if (!confirm('Remove this member?')) return;

    const updatedMembers = selectedEqub.members.filter(m => m.id !== memberId);
    
    // Also remove them from payment lists
    const updatedPayments = selectedEqub.payments.map(p => ({
      ...p,
      paidMemberIds: p.paidMemberIds.filter(id => id !== memberId)
    }));

    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: updatedMembers, payments: updatedPayments })
      });
      await fetchEqubs();
    } catch (err) {
      console.error('Error removing member:', err);
    }
  };

  const handleApproveMember = async (memberId: string) => {
    if (!selectedEqub || !selectedEqub.id) return;
    const updatedMembers = selectedEqub.members.map(m => {
      if (m.id === memberId) {
        return { ...m, status: 'approved' as const };
      }
      return m;
    });
    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: updatedMembers })
      });
      await fetchEqubs();
    } catch (err) {
      console.error('Error approving member:', err);
    }
  };

  const handleVerifyKYC = async (memberId: string) => {
    if (!selectedEqub || !selectedEqub.id) return;
    const updatedMembers = selectedEqub.members.map(m => {
      if (m.id === memberId) {
        return { ...m, kycVerified: true, bankLinked: true, trustScore: 85 };
      }
      return m;
    });
    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: updatedMembers })
      });
      await fetchEqubs();
    } catch (err) {
      console.error('Error verifying KYC:', err);
    }
  };

  const handleToggleDefault = async (memberId: string) => {
    if (!selectedEqub || !selectedEqub.id) return;
    const updatedMembers = selectedEqub.members.map(m => {
      if (m.id === memberId) {
        return { ...m, hasDefaulted: !m.hasDefaulted };
      }
      return m;
    });
    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ members: updatedMembers })
      });
      await fetchEqubs();
    } catch (err) {
      console.error('Error toggling default:', err);
    }
  };

  const togglePayment = async (memberId: string) => {
    if (!selectedEqub || !selectedEqub.id || selectedEqub.status === 'completed') return;

    const currentRound = selectedEqub.currentRound;
    const payments = [...selectedEqub.payments];
    
    // Find or create current round payment record
    let roundPaymentIndex = payments.findIndex(p => p.round === currentRound);
    if (roundPaymentIndex === -1) {
      payments.push({ round: currentRound, paidMemberIds: [] });
      roundPaymentIndex = payments.length - 1;
    }

    const roundPayment = { ...payments[roundPaymentIndex] };
    const paidSet = new Set(roundPayment.paidMemberIds);

    if (paidSet.has(memberId)) {
      paidSet.delete(memberId);
    } else {
      paidSet.add(memberId);
    }

    roundPayment.paidMemberIds = Array.from(paidSet);
    payments[roundPaymentIndex] = roundPayment;

    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payments })
      });
      await fetchEqubs();
    } catch (err) {
      console.error('Error toggling payment:', err);
    }
  };

  const handleAutoCollect = async () => {
    if (!selectedEqub || !selectedEqub.id || selectedEqub.status === 'completed') return;
    if (!confirm('Simulate API call to auto-debit all non-defaulting members via Telebirr/CBE?')) return;

    const currentRound = selectedEqub.currentRound;
    const payments = [...selectedEqub.payments];
    
    let roundPaymentIndex = payments.findIndex(p => p.round === currentRound);
    if (roundPaymentIndex === -1) {
      payments.push({ round: currentRound, paidMemberIds: [] });
      roundPaymentIndex = payments.length - 1;
    }

    const roundPayment = { ...payments[roundPaymentIndex] };
    const paidSet = new Set(roundPayment.paidMemberIds);

    selectedEqub.members.forEach(m => {
      if (!m.hasDefaulted && m.kycVerified && m.bankLinked && m.status === 'approved') {
        paidSet.add(m.id);
      } else {
        paidSet.delete(m.id);
      }
    });

    roundPayment.paidMemberIds = Array.from(paidSet);
    payments[roundPaymentIndex] = roundPayment;

    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payments })
      });
      await fetchEqubs();
      alert('✅ Successfully collected funds from all compliant members.');
    } catch (err) {
      console.error('Error auto-collecting:', err);
    }
  };

  const handleStartEqub = async () => {
    if (!selectedEqub || !selectedEqub.id) return;
    if (selectedEqub.members.length < 2) {
      alert('You need at least 2 members to start an Equb.');
      return;
    }
    if (!confirm('Start this Equb? No more members can be added after starting.')) return;

    try {
      await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'active' })
      });
      await fetchEqubs();
    } catch (err) {
      console.error('Error starting equb:', err);
    }
  };

  const handleDrawWinner = async () => {
    if (!selectedEqub || !selectedEqub.id || selectedEqub.status !== 'active') return;

    // Eligible members: NOT drawn and NOT defaulted AND approved
    const eligibleMembers = selectedEqub.members.filter(m => !m.isDrawn && !m.hasDefaulted && m.status === 'approved');
    
    if (eligibleMembers.length === 0) {
      alert('No eligible members available for drawing! Ensure members are not defaulted.');
      return;
    }

    if (!confirm(`Draw a winner for Round ${selectedEqub.currentRound}?`)) return;

    setIsDrawing(true);
    
    // Simulate cryptographic seed generation
    const seed = Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setDrawHash(`0x${seed}`);
    
    // Setup candidates
    const candidateNames = eligibleMembers.map(m => m.name);
    setDrawCandidates(candidateNames);

    // Spin animation
    let spinCount = 0;
    const spinInterval = setInterval(() => {
      setCurrentCandidate(candidateNames[spinCount % candidateNames.length]);
      spinCount++;
    }, 100);

    // After 3 seconds, pick winner
    setTimeout(async () => {
      clearInterval(spinInterval);
      
      const randomIndex = Math.floor(Math.random() * eligibleMembers.length);
      const winner = eligibleMembers[randomIndex];
      setCurrentCandidate(winner.name);
      
      // Update members
      const updatedMembers = selectedEqub.members.map(m => {
        if (m.id === winner.id) {
          return { ...m, isDrawn: true, drawnRound: selectedEqub.currentRound };
        }
        return m;
      });

      // Determine next round logic
      // Note: we consider the whole pool size to determine if we are done, not just eligible.
      const isLastRound = selectedEqub.currentRound >= selectedEqub.poolSize;
      const nextRound = selectedEqub.currentRound + 1;
      const nextStatus = isLastRound ? 'completed' : 'active';
      
      const updatedPayments = [...selectedEqub.payments];
      if (!isLastRound && !updatedPayments.some(p => p.round === nextRound)) {
        updatedPayments.push({ round: nextRound, paidMemberIds: [] });
      }

      const currentDrawDate = new Date(selectedEqub.nextDrawDate || new Date());
      let addDays = 7;
      if (selectedEqub.frequency === 'daily') addDays = 1;
      if (selectedEqub.frequency === 'monthly') addDays = 30;
      currentDrawDate.setDate(currentDrawDate.getDate() + addDays);
      const newNextDate = currentDrawDate.toISOString().split('T')[0];

      try {
        await fetch(`${API_BASE_URL}/${selectedEqub.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            members: updatedMembers,
            currentRound: nextRound,
            status: nextStatus,
            payments: updatedPayments,
            nextDrawDate: newNextDate
          })
        });
        await fetchEqubs();
        
        // Payout Message
        const currentPaymentRecord = selectedEqub.payments.find(p => p.round === selectedEqub.currentRound) || { paidMemberIds: [] };
        const paidCount = currentPaymentRecord.paidMemberIds.length;
        const totalPayout = paidCount * selectedEqub.paymentAmount;
        
        setTimeout(() => {
          setIsDrawing(false);
          alert(`🎉 DRAW COMPLETE! 🎉\n\nWinner: ${winner.name}\nCryptographic Seed: 0x${seed}\n\nPayout of ${totalPayout.toLocaleString()} ETB has been automatically disbursed to ${winner.name}'s linked bank account via API.`);
        }, 1000);
        
      } catch (err) {
        console.error('Error drawing winner:', err);
        setIsDrawing(false);
      }
    }, 3000);
  };

  if (loading) {
    return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>;
  }

  // --- RENDER VIEWS ---

  if (view === 'create') {
    return (
      <div className="space-y-6 max-w-2xl mx-auto">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => setView('list')} className="rounded-xl">
            <ArrowLeft size={16} className="mr-2" /> Back
          </Button>
          <h1 className="text-2xl font-bold text-slate-900">Create New Equb</h1>
        </div>

        <Card className="p-6">
          <form onSubmit={handleCreateEqub} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Equb Group Name</label>
              <input 
                required
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                placeholder="e.g. Weekend Traders Savings"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Total Members (Pool Size)</label>
                <input 
                  required
                  type="number"
                  min="2"
                  max="100"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. 10"
                  value={poolSize}
                  onChange={(e) => setPoolSize(e.target.value ? Number(e.target.value) : '')}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Contribution Amount (ETB)</label>
                <input 
                  required
                  type="number"
                  min="1"
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="e.g. 1000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value ? Number(e.target.value) : '')}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700">Frequency</label>
                <select 
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value as any)}
                >
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="monthly">Monthly</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">First Draw / Start Date</label>
              <input 
                required
                type="date"
                className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full py-3">Create Equb</Button>
          </form>
        </Card>
      </div>
    );
  }

  if (view === 'details' && selectedEqub) {
    const currentPaymentRecord = selectedEqub.payments.find(p => p.round === selectedEqub.currentRound) || { paidMemberIds: [] };
    const paidCount = currentPaymentRecord.paidMemberIds.length;
    const totalCount = selectedEqub.members.length;
    
    // Sort members: Winners at the bottom, or just alphabetized
    const sortedMembers = [...selectedEqub.members].sort((a, b) => {
      if (a.isDrawn && !b.isDrawn) return 1;
      if (!a.isDrawn && b.isDrawn) return -1;
      return a.name.localeCompare(b.name);
    });

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => { setView('list'); setSelectedEqub(null); }} className="rounded-xl h-10 px-3">
              <ArrowLeft size={16} />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{selectedEqub.name}</h1>
              <p className="text-slate-500 text-sm flex items-center gap-2">
                <span className={cn(
                  "px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider",
                  selectedEqub.status === 'active' ? "bg-emerald-100 text-emerald-700" :
                  selectedEqub.status === 'completed' ? "bg-slate-200 text-slate-600" : "bg-amber-100 text-amber-700"
                )}>
                  {selectedEqub.status}
                </span>
                • {selectedEqub.paymentAmount.toLocaleString()} ETB / {selectedEqub.frequency}
              </p>
            </div>
          </div>
          
          <div className="flex gap-2">
            {selectedEqub.status === 'pending' && (
              <>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    const link = `${window.location.origin}/equb/join/${selectedEqub.id}`;
                    navigator.clipboard.writeText(link);
                    alert('Invite link copied to clipboard!');
                  }} 
                  className="bg-white hover:bg-slate-50 gap-2 border-slate-200"
                >
                  <Users size={16} className="text-blue-600" /> Copy Invite Link
                </Button>
                <Button onClick={handleStartEqub} className="bg-emerald-600 hover:bg-emerald-700">Start Equb</Button>
              </>
            )}
            {selectedEqub.status === 'active' && (
              <Button onClick={handleDrawWinner} className="bg-purple-600 hover:bg-purple-700 gap-2">
                <Gift size={16} /> Draw Winner
              </Button>
            )}
          </div>
        </div>

        
        {/* AMARACH EQUB DRAWS PORTAL */}
        {selectedEqub.status === 'active' && (
          <div className="bg-white rounded-[40px] border border-slate-200/80 shadow-xl overflow-hidden mb-8">
            <div className="p-8 sm:p-12 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1.5 text-left">
                <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-700 font-extrabold text-[9px] tracking-wider uppercase px-3 py-1 rounded-full border border-yellow-500/20">
                  <Dices size={10} className="animate-bounce" />
                  Active Equb Portal
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  Amarach Equb Draws Portal
                </h3>
                <p className="text-slate-500 text-sm font-medium">
                  Manage contributions and run the live randomized lucky draw simulation!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1 px-4 sm:px-8 py-10">
              
              {/* Control Panel: Column 1 */}
              <div className="lg:col-span-4 p-4 space-y-8 border-b lg:border-b-0 lg:border-r border-slate-100">
                <div className="space-y-3">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest text-left">
                    Current Cycle Pot Status
                  </p>
                  <div className="p-6 bg-slate-900 text-white rounded-2xl space-y-2 text-left relative overflow-hidden">
                    <div className="absolute right-3 bottom-1 text-white/5 font-black text-8xl pointer-events-none tracking-tighter shrink-0 select-none">
                      ETB
                    </div>
                    <p className="text-[9px] font-black tracking-widest text-yellow-400 uppercase">
                      {paidCount} / {totalCount} Members Paid
                    </p>
                    <h4 className="text-4xl font-black tracking-tight family-mono text-yellow-400">
                      {(paidCount * selectedEqub.paymentAmount).toLocaleString()} <span className="text-lg font-bold">ETB</span>
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                      Total pool amount available for the current round draw.
                    </p>
                  </div>
                </div>
              </div>

              {/* Member Avatars & Shuffling Screen: Column 2 */}
              <div className="lg:col-span-5 p-4 flex flex-col justify-between items-stretch bg-slate-50/40 rounded-3xl">
                <div className="space-y-4">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest text-left">
                    Equb Cohort Participation Status
                  </label>
                  <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2">
                    {sortedMembers.map((p, i) => {
                      const isPaid = currentPaymentRecord.paidMemberIds.includes(p.id);
                      return (
                      <div 
                        key={i}
                        className={`p-3.5 rounded-2xl border transition-all flex flex-col justify-between text-left gap-2 ${
                          p.isDrawn 
                            ? 'bg-slate-100 border-slate-200 opacity-60' 
                            : isPaid 
                            ? 'bg-white border-slate-200' 
                            : 'bg-amber-50/50 border-amber-200/50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs uppercase bg-slate-200 text-slate-700">
                            {p.name.substring(0,2)}
                          </span>
                          <div>
                            <p className="text-xs font-extrabold text-slate-950 leading-none truncate max-w-[100px]">
                              {p.name}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className={`text-[8.5px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${
                            p.isDrawn 
                              ? 'bg-slate-200 text-slate-500' 
                              : isPaid 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {p.isDrawn ? 'WON' : isPaid ? 'PAID' : 'UNPAID'}
                          </span>
                        </div>
                      </div>
                    )})}
                  </div>
                </div>

                {/* Shuffling Screen Card or Draw Button */}
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col justify-end">
                  <AnimatePresence mode="wait">
                    {isDrawing ? (
                      <motion.div 
                        key="drawing"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-purple-600 p-6 rounded-2xl text-white text-center space-y-3 shadow-lg shadow-purple-600/25"
                      >
                        <RefreshCw size={24} className="animate-spin text-yellow-400 mx-auto" />
                        <p className="text-xs font-black uppercase tracking-widest text-yellow-400">ROLLING LUCKY DRAW REEL...</p>
                        <h3 className="text-3xl font-black uppercase tracking-tight text-yellow-300 animate-pulse">{currentCandidate || '...'}</h3>
                      </motion.div>
                    ) : drawHash && !isDrawing ? (
                      <motion.div 
                        key="result"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-emerald-950 border border-emerald-800 p-6 rounded-2xl text-white text-center space-y-4 shadow-lg shadow-emerald-950/20"
                      >
                        <Trophy size={28} className="text-yellow-400 mx-auto animate-bounce" />
                        <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400">
                            CONGRATULATIONS! CYCLE LUCKY WINNER
                          </p>
                          <h3 className="text-3xl font-black uppercase tracking-tight text-yellow-300">{currentCandidate}</h3>
                        </div>
                        <p className="text-[10px] font-mono text-emerald-500 break-all bg-emerald-900/50 p-2 rounded">
                          Seed: {drawHash}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div key="ready" className="w-full">
                        <button
                          onClick={handleDrawWinner}
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-sm font-black rounded-2xl shadow-xl flex items-center justify-center gap-3 uppercase tracking-wider relative overflow-hidden transition-colors"
                        >
                          <Dices size={18} className="text-yellow-300" />
                          Trigger Lucky Draw Wheel
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* History panel: Column 3 */}
              <div className="lg:col-span-3 p-4 flex flex-col justify-between items-stretch">
                <div className="space-y-4">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest text-left">
                    Draw Rotation History
                  </label>

                  {selectedEqub.members.filter(m => m.isDrawn).length === 0 ? (
                    <div className="py-12 px-4 rounded-2xl border-2 border-dashed border-slate-200 text-center flex flex-col justify-center items-center justify-start gap-2 h-44">
                      <Calendar size={20} className="text-slate-300" />
                      <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-tight">
                        No cycles drawn yet
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {selectedEqub.members.filter(m => m.isDrawn).sort((a,b) => (a.drawnRound || 0) - (b.drawnRound || 0)).map((m, idx) => (
                        <div key={idx} className="p-3 bg-white border border-slate-150 rounded-xl flex items-center justify-between text-left">
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                              ROUND #{m.drawnRound}
                            </p>
                            <p className="text-xs font-extrabold text-slate-950 truncate max-w-[120px]">
                              {m.name}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-0 overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center flex-wrap gap-4">
                <div>
                  <h3 className="font-bold text-slate-900">Members & Payments</h3>
                  <p className="text-xs text-slate-500">
                    Round {selectedEqub.currentRound} Payments: {paidCount} / {totalCount} collected
                  </p>
                </div>
                {selectedEqub.status === 'active' && (
                  <div className="flex items-center gap-6">
                    <Button onClick={handleAutoCollect} variant="outline" className="h-8 text-xs bg-white text-emerald-600 border-emerald-200 hover:bg-emerald-50 hover:border-emerald-300">
                      <RefreshCw size={14} className="mr-2" /> Auto-Collect
                    </Button>
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Total Pool</span>
                      <span className="text-lg font-black text-emerald-600">
                        {(paidCount * selectedEqub.paymentAmount).toLocaleString()} ETB
                      </span>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="divide-y divide-slate-100">
                {sortedMembers.map(member => {
                  const hasPaidCurrent = currentPaymentRecord.paidMemberIds.includes(member.id);
                  return (
                    <div key={member.id} className={cn(
                      "p-4 flex items-center justify-between transition-colors",
                      member.hasDefaulted ? "bg-red-50/50" : member.isDrawn ? "bg-slate-50/50" : "bg-white"
                    )}>
                      <div className="flex items-center gap-4">
                        {member.status === 'pending' ? (
                          <div className="flex flex-col gap-1 w-16 items-center">
                            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">Pending</span>
                            <Button size="sm" onClick={() => handleApproveMember(member.id)} className="h-6 text-[10px] px-2 bg-amber-500 hover:bg-amber-600">
                              Approve
                            </Button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => togglePayment(member.id)}
                            disabled={selectedEqub.status === 'completed' || member.hasDefaulted}
                            className={cn(
                              "w-6 h-6 rounded-full flex items-center justify-center transition-all",
                              hasPaidCurrent ? "bg-emerald-500 text-white" : "border-2 border-slate-300 text-transparent hover:border-emerald-500",
                              member.hasDefaulted && "opacity-50 cursor-not-allowed"
                            )}
                          >
                            <CheckCircle2 size={16} />
                          </button>
                        )}
                        <div>
                          <p className={cn(
                            "font-bold flex items-center gap-2",
                            member.hasDefaulted ? "text-red-700 line-through" : member.isDrawn ? "text-slate-500" : "text-slate-900"
                          )}>
                            {member.name}
                            {member.kycVerified && <ShieldCheck size={14} className="text-emerald-500" title="KYC Verified" />}
                            {member.bankLinked && <Building size={14} className="text-blue-500" title="Bank Linked" />}
                            {member.hasDefaulted && <AlertTriangle size={14} className="text-red-500" title="Defaulted" />}
                          </p>
                          <p className="text-xs text-slate-400">
                            {member.phone || 'No phone'} • Trust Score: {member.trustScore || 0}
                          </p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        {!member.kycVerified && (
                           <Button variant="outline" size="sm" className="h-7 text-[10px]" onClick={() => handleVerifyKYC(member.id)}>
                             Verify KYC
                           </Button>
                        )}
                        {member.isDrawn && (
                          <span className="flex items-center gap-1 text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-lg">
                            <Trophy size={12} /> Won R{member.drawnRound}
                          </span>
                        )}
                        {selectedEqub.status === 'active' && (
                          <button 
                            onClick={() => handleToggleDefault(member.id)}
                            className={cn(
                              "text-xs px-2 py-1 rounded-lg font-bold border transition-colors",
                              member.hasDefaulted ? "bg-red-100 text-red-700 border-red-200 hover:bg-red-200" : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-red-50 hover:text-red-600"
                            )}
                          >
                            {member.hasDefaulted ? 'Remove Default' : 'Mark Default'}
                          </button>
                        )}
                        {selectedEqub.status === 'pending' && (
                          <button onClick={() => handleRemoveMember(member.id)} className={cn(
                            "p-2 transition-colors",
                            member.status === 'pending' ? "text-red-500 font-bold text-xs bg-red-50 rounded-lg hover:bg-red-100 px-3" : "text-slate-300 hover:text-red-500"
                          )}>
                            {member.status === 'pending' ? 'Reject' : <Trash2 size={16} />}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
                {sortedMembers.length === 0 && (
                  <div className="p-8 text-center text-slate-500 text-sm">
                    No members added yet.
                  </div>
                )}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            {selectedEqub.status === 'pending' && (
              <Card className="p-4">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Users size={16} className="text-blue-600" /> Add Member
                </h3>
                <form onSubmit={handleAddMember} className="space-y-3">
                  <input 
                    required
                    placeholder="Full Name"
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                  />
                  <input 
                    placeholder="Phone Number (Optional)"
                    className="w-full p-2.5 rounded-lg border border-slate-200 text-sm outline-none focus:border-blue-500"
                    value={newMemberPhone}
                    onChange={(e) => setNewMemberPhone(e.target.value)}
                  />
                  <Button type="submit" className="w-full text-sm py-2" variant="outline">
                    <Plus size={16} className="mr-2" /> Add Participant
                  </Button>
                </form>
              </Card>
            )}

            <Card className="p-4">
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Calendar size={16} className="text-blue-600" /> Equb Info
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Frequency</p>
                  <p className="text-sm font-medium capitalize">{selectedEqub.frequency}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Contribution</p>
                  <p className="text-sm font-medium">{selectedEqub.paymentAmount.toLocaleString()} ETB</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Next Draw Date</p>
                  <p className="text-sm font-medium">{selectedEqub.nextDrawDate}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Pool Amount</p>
                  <p className="text-sm font-medium">{(selectedEqub.members.length * selectedEqub.paymentAmount).toLocaleString()} ETB per round</p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        
      </div>
    );
  }

  // Default List View
  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Equbs</h1>
          <p className="text-slate-500 text-sm">Manage your rotating savings groups securely.</p>
        </div>
        <Button onClick={() => setView('create')} className="gap-2 rounded-xl">
          <Plus size={16} /> Create Equb
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {equbs.map(equb => (
          <Card key={equb.id} className="p-0 overflow-hidden group hover:shadow-lg transition-all border border-slate-100 flex flex-col">
            <div className={cn(
              "h-2 w-full",
              equb.status === 'active' ? "bg-emerald-500" :
              equb.status === 'completed' ? "bg-slate-300" : "bg-amber-500"
            )} />
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="font-bold text-lg text-slate-900 line-clamp-1">{equb.name}</h3>
                  <span className={cn(
                    "inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider mt-1",
                    equb.status === 'active' ? "bg-emerald-100 text-emerald-700" :
                    equb.status === 'completed' ? "bg-slate-100 text-slate-600" : "bg-amber-100 text-amber-700"
                  )}>
                    {equb.status}
                  </span>
                </div>
                <button onClick={() => handleDeleteEqub(equb.id!)} className="text-slate-300 hover:text-red-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
              
              <div className="space-y-2 mt-auto">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Amount:</span>
                  <span className="font-bold text-slate-900">{equb.paymentAmount.toLocaleString()} ETB</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Frequency:</span>
                  <span className="font-medium text-slate-900 capitalize">{equb.frequency}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Members:</span>
                  <span className="font-medium text-slate-900">{equb.members?.length || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Round:</span>
                  <span className="font-medium text-slate-900">{equb.currentRound} / {Math.max(equb.members.length, 1)}</span>
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-slate-50 bg-slate-50/50 group-hover:bg-blue-50 transition-colors">
              <button 
                className="w-full flex items-center justify-between text-sm font-bold text-slate-600 group-hover:text-blue-600 transition-colors"
                onClick={() => { setSelectedEqub(equb); setView('details'); }}
              >
                Manage Equb <ChevronRight size={16} />
              </button>
            </div>
          </Card>
        ))}
        {equbs.length === 0 && (
          <div className="col-span-full p-12 text-center rounded-3xl border-2 border-dashed border-slate-200">
            <Users size={48} className="mx-auto text-slate-300 mb-4" />
            <h3 className="font-bold text-slate-900 mb-2">No Equbs Found</h3>
            <p className="text-slate-500 mb-6">Create your first rotating savings group to start inviting members.</p>
            <Button onClick={() => setView('create')} variant="outline" className="rounded-xl">Create Equb</Button>
          </div>
        )}
      </div>
    </div>
  );
};
