import React, { useState } from 'react';
import { LayoutDashboard, Wallet, Store, ArrowUpRight, ArrowDownRight, Clock, Box } from 'lucide-react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../App';

export const MobilePortals = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'ledger' | 'seller'>('dashboard');
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const balance = 125000;
  const recentTransactions = [
    { id: 1, type: 'credit', amount: 50000, desc: 'Loan Disbursement', date: '2 days ago' },
    { id: 2, type: 'debit', amount: 12000, desc: 'Vehicle Downpayment', date: '5 days ago' },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex p-4 gap-2 bg-white sticky top-0 z-10 shadow-sm overflow-x-auto hide-scrollbar">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`whitespace-nowrap flex-1 py-3 px-4 rounded-2xl flex items-center justify-center gap-2 font-semibold transition-all ${
            activeTab === 'dashboard' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <LayoutDashboard size={18} />
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`whitespace-nowrap flex-1 py-3 px-4 rounded-2xl flex items-center justify-center gap-2 font-semibold transition-all ${
            activeTab === 'ledger' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Wallet size={18} />
          Ledger
        </button>
        <button
          onClick={() => setActiveTab('seller')}
          className={`whitespace-nowrap flex-1 py-3 px-4 rounded-2xl flex items-center justify-center gap-2 font-semibold transition-all ${
            activeTab === 'seller' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Store size={18} />
          Seller
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {activeTab === 'dashboard' && (
          <div className="space-y-4">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 text-white shadow-lg">
              <p className="text-blue-100 mb-1">Total Savings Balance</p>
              <h2 className="text-3xl font-bold">{balance.toLocaleString()} ETB</h2>
              <div className="mt-6 flex justify-between items-end">
                <div>
                  <p className="text-blue-200 text-sm">Account Status</p>
                  <p className="font-semibold">Active Member</p>
                </div>
                <div className="bg-white/20 p-2 rounded-xl">
                  <Wallet size={24} className="text-white" />
                </div>
              </div>
            </div>

            <h3 className="font-bold text-slate-900 mt-6 mb-2">Recent Transactions</h3>
            <div className="grid gap-3">
              {recentTransactions.map(tx => (
                <div key={tx.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'credit' ? 'bg-emerald-100 text-emerald-600' : 'bg-rose-100 text-rose-600'
                    }`}>
                      {tx.type === 'credit' ? <ArrowDownRight size={20} /> : <ArrowUpRight size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">{tx.desc}</h4>
                      <p className="text-xs text-slate-500 flex items-center gap-1"><Clock size={10} /> {tx.date}</p>
                    </div>
                  </div>
                  <span className={`font-bold ${tx.type === 'credit' ? 'text-emerald-600' : 'text-slate-900'}`}>
                    {tx.type === 'credit' ? '+' : '-'}{tx.amount.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'ledger' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
                <Wallet size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Financing Ledger</h3>
              <p className="text-slate-500 text-sm">Track your product financing, installments, and payment schedules.</p>
              
              <div className="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100 text-left">
                <p className="text-sm text-slate-500 mb-1">Active Financing</p>
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-slate-900">Modern Sofa Set</span>
                  <span className="text-blue-600 font-bold">12,000 ETB left</span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full w-3/4"></div>
                </div>
                <p className="text-xs text-slate-400 mt-2 text-right">Next payment: 15 July 2026</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'seller' && (
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 text-center">
              <div className="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4 text-purple-600">
                <Store size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Seller Portal</h3>
              <p className="text-slate-500 text-sm">Manage your inventory, track orders, and view sales analytics.</p>
              
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center justify-center">
                  <Box className="text-blue-500 mb-2" size={24} />
                  <span className="text-2xl font-bold text-slate-900">14</span>
                  <span className="text-xs text-slate-500">Active Products</span>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center justify-center">
                  <Wallet className="text-emerald-500 mb-2" size={24} />
                  <span className="text-2xl font-bold text-slate-900">3</span>
                  <span className="text-xs text-slate-500">Pending Orders</span>
                </div>
              </div>
              <button className="w-full mt-4 py-3 bg-blue-600 text-white rounded-xl font-bold">
                Go to Seller Dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
