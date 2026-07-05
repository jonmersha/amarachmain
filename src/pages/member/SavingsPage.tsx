import React, { useState, useEffect } from 'react';
import { PiggyBank, Plus, ArrowDownLeft, ArrowUpRight, History } from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, Timestamp } from '../../lib/db';
import { db } from '../../lib/db';
import { useAuth } from '../../App';
import { SavingsAccount, Transaction } from '../../types';
import { Button, Card, Badge } from '../../components/ui';
import { format } from 'date-fns';
import { cn } from '../../lib/utils';

export const SavingsPage = () => {
  const { profile, loading: authLoading } = useAuth();
  const [accounts, setAccounts] = useState<SavingsAccount[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<string>('compulsory');
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (authLoading) return;
    if (!profile) return;
    const q = query(collection(db, 'savings'), where('userId', '==', profile.uid));
    const unsub = onSnapshot(q, (snap) => {
      setAccounts(snap.docs.map(d => ({ id: d.id, ...d.data() } as SavingsAccount)));
    }, (error) => {
      console.error('Error in SavingsPage listener:', error);
    });
    return unsub;
  }, [authLoading, profile]);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !amount) return;
    try {
      await addDoc(collection(db, 'savings'), {
        userId: profile.uid,
        balance: Number(amount),
        type,
        updatedAt: Timestamp.now()
      });
      setIsAdding(false);
      setAmount('');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Savings Accounts</h1>
          <p className="text-slate-600">Manage your deposits and track your financial growth.</p>
        </div>
        <Button onClick={() => setIsAdding(true)} className="gap-2">
          <Plus size={18} />
          New Account
        </Button>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {accounts.map((acc) => (
          <Card key={acc.id} className="p-6 space-y-4 border-blue-100 bg-blue-50/30">
            <div className="flex items-center justify-between">
              <div className="p-2 bg-blue-600 text-white rounded-lg">
                <PiggyBank size={24} />
              </div>
              <Badge variant="success" className="capitalize">{acc.type}</Badge>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Current Balance</p>
              <h3 className="text-3xl font-bold text-slate-950">${acc.balance.toLocaleString()}</h3>
            </div>
            <div className="pt-4 border-t border-blue-100 flex justify-between gap-2">
              <Button variant="outline" size="sm" className="flex-1">Withdraw</Button>
              <Button size="sm" className="flex-1">Deposit</Button>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-bold text-slate-950 flex items-center gap-2">
            <History size={20} className="text-blue-600" />
            Recent Savings Activity
          </h3>
          <Button variant="ghost" size="sm">Download CSV</Button>
        </div>
        <div className="space-y-4">
          {transactions.length === 0 ? (
            <div className="text-center py-8 text-slate-500 bg-slate-50 rounded-xl">
              No recent savings activity.
            </div>
          ) : (
            transactions.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-blue-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    "p-2 rounded-full",
                    t.type === 'deposit' ? "bg-green-100 text-green-600" : "bg-blue-100 text-blue-600"
                  )}>
                    {t.type === 'deposit' ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-950">{t.description}</p>
                    <p className="text-xs text-slate-500">{format(t.timestamp.toDate(), 'MMM d, yyyy')}</p>
                  </div>
                </div>
                <p className={cn(
                  "font-bold",
                  t.type === 'deposit' ? "text-green-600" : "text-slate-950"
                )}>
                  {t.type === 'deposit' ? '+' : '-'}${t.amount.toLocaleString()}
                </p>
              </div>
            ))
          )}
        </div>
      </Card>

      {isAdding && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm flex items-center justify-center p-4 z-[100]">
          <Card className="max-w-md w-full p-6 space-y-6">
            <h3 className="text-xl font-bold text-slate-950">Open New Account</h3>
            <form onSubmit={handleDeposit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Initial Deposit Amount ($)</label>
                <input 
                  type="number" 
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                  placeholder="0.00"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Account Type</label>
                <select 
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                >
                  <option value="compulsory">Compulsory saving</option>
                  <option value="wellbeing">Amarach Well-Being</option>
                  <option value="scholars">Amarach Scholars</option>
                  <option value="habitat">Amarach Habitat-Plus</option>
                  <option value="wealth">Amarach Wealth</option>
                  <option value="wellness">Amarach Wellness</option>
                  <option value="shemeta">Amarach Shemeta</option>
                </select>
              </div>
              <div className="flex gap-2 pt-4">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setIsAdding(false)}>Cancel</Button>
                <Button type="submit" className="flex-1">Create Account</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
};
