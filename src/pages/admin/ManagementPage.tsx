import React, { useState, useEffect } from 'react';
import { User as UserIcon, CreditCard, Search, CheckCircle, Clock, XCircle, FileText, ExternalLink, Eye, Calendar, LayoutDashboard, Users, Wallet, Download, MoreVertical, MessageSquare, Ban, Loader2 } from 'lucide-react';
import { collection, query, where, onSnapshot, doc, setDoc, orderBy, getDocs, addDoc, Timestamp, updateDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { UserProfile, LoanApplication, MembershipApplication } from '../../types';
import { Button, Card, Badge } from '../../components/ui';
import { useAuth } from '../../App';
import { Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

import { LoanDetailPage } from '../member/LoanDetailPage';
import { UserManagement } from './UserManagement';
import { MembershipApplication as MembershipApplicationForm } from '../member/MembershipApplication';

type TabType = 'overview' | 'members' | 'loans';

export const ManagementPage = () => {
  const navigate = useNavigate();
  const { isStaff, isAdmin, loading: authLoading } = useAuth();
  const location = useLocation();
  const [loans, setLoans] = useState<LoanApplication[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  useEffect(() => {
    if (authLoading) return;
    if (!isStaff && !isAdmin) {
      setLoading(false);
      return;
    }

    const unsubApps = onSnapshot(collection(db, 'membershipApplications'), (snap) => {
      setApplications(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MembershipApplication)));
    });

    const qLoans = query(collection(db, 'loans'), orderBy('appliedAt', 'desc'));
    const unsubLoans = onSnapshot(qLoans, (snap) => {
      setLoans(snap.docs.map(d => ({ id: d.id, ...d.data() } as LoanApplication)));
    }, (err) => {
      console.error('Error in ManagementPage loans listener:', err);
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      const allUsers = snap.docs.map(d => ({ ...d.data(), uid: d.id } as UserProfile));
      setUsers(allUsers);
    }, (err) => {
      console.error('Error in ManagementPage users listener:', err);
    });

    setLoading(false);
    return () => {
      unsubApps();
      unsubLoans();
      unsubUsers();
    };
  }, [authLoading, isStaff, isAdmin]);

  const stats = {
    total: users.length,
    members: applications.filter(a => a.status === 'approved').length,
    pending: applications.filter(a => a.status === 'pending').length,
    rejected: applications.filter(a => a.status === 'rejected').length,
    totalLoans: loans.length,
    pendingLoans: loans.filter(l => l.status === 'pending').length,
    approvedLoans: loans.filter(l => l.status === 'approved').length,
  };

  if (loading) return <div className="flex items-center justify-center h-64"><Clock className="animate-spin text-blue-600" /></div>;

  return (
    <div className="space-y-8 pb-20">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Staff Portal</h1>
          <p className="text-slate-600">Review applications and manage member services.</p>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-xl w-full md:w-auto overflow-x-auto">
          {[
            { id: 'overview', label: 'Overview', icon: LayoutDashboard, path: '/dashboard/management' },
            { id: 'members', label: 'Members', icon: Users, path: '/dashboard/management/members' },
            { id: 'loans', label: 'Loans', icon: Wallet, path: '/dashboard/management/loans' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all whitespace-nowrap ${
                (tab.id === 'overview' && location.pathname === tab.path) || (tab.id !== 'overview' && location.pathname.includes(tab.path))
                  ? 'bg-white text-blue-600 shadow-sm' 
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <tab.icon size={16} />
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <Routes>
        <Route index element={
          <div className="space-y-8 animate-in fade-in duration-500">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Members', value: stats.members, icon: UserIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: 'Pending Apps', value: stats.pending, icon: Clock, color: 'text-orange-600', bg: 'bg-orange-50' },
                { label: 'Pending Loans', value: stats.pendingLoans, icon: CreditCard, color: 'text-indigo-600', bg: 'bg-indigo-50' },
                { label: 'Approved Loans', value: stats.approvedLoans, icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50' },
              ].map((stat, i) => (
                <Card key={i} className="p-4 flex items-center gap-4 border-slate-100 shadow-sm">
                  <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                    <stat.icon size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
                    <p className="text-xl font-bold text-slate-900">{stat.value}</p>
                  </div>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card className="p-6 border-slate-100 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Users size={16} className="text-blue-600" />
                  Membership Status Distribution
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Pending', count: stats.pending, color: '#f97316' },
                      { name: 'Approved', count: stats.members, color: '#10b981' },
                      { name: 'Rejected', count: stats.rejected, color: '#ef4444' },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600, fill: '#64748b' }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 600, fill: '#64748b' }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                        cursor={{ fill: '#f8fafc' }}
                      />
                      <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                        {
                          [
                            { name: 'Pending', count: stats.pending, color: '#f97316' },
                            { name: 'Approved', count: stats.members, color: '#10b981' },
                            { name: 'Rejected', count: stats.rejected, color: '#ef4444' },
                          ].map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))
                        }
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card className="p-6 border-slate-100 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <Wallet size={16} className="text-indigo-600" />
                  Loan Application Status
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Pending', value: stats.pendingLoans, color: '#6366f1' },
                          { name: 'Approved', value: stats.approvedLoans, color: '#10b981' },
                          { name: 'Other', value: stats.totalLoans - stats.pendingLoans - stats.approvedLoans, color: '#94a3b8' },
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {[
                          { name: 'Pending', value: stats.pendingLoans, color: '#6366f1' },
                          { name: 'Approved', value: stats.approvedLoans, color: '#10b981' },
                          { name: 'Other', value: stats.totalLoans - stats.pendingLoans - stats.approvedLoans, color: '#94a3b8' },
                        ].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="flex justify-center gap-6 mt-4">
                    {[
                      { label: 'Pending', color: 'bg-indigo-500' },
                      { label: 'Approved', color: 'bg-emerald-500' },
                      { label: 'Other', color: 'bg-slate-400' },
                    ].map((item, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${item.color}`} />
                        <span className="text-[10px] font-bold text-slate-500 uppercase">{item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        } />
        <Route path="members" element={
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StaffMemberDirectory applications={applications} users={users} isStaff={isStaff} isAdmin={isAdmin} />
          </div>
        } />
        <Route path="loans" element={
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <StaffLoanManagement loans={loans} />
          </div>
        } />
        <Route path="loan/:loanId" element={
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <LoanDetailPage loans={loans} onLoanStatusChange={async () => { /* Handle in component */ }} />
          </div>
        } />
      </Routes>
    </div>
  );
};

const StaffMemberDirectory = ({ applications, users, isStaff, isAdmin }: { applications: MembershipApplication[], users: UserProfile[], isStaff: boolean, isAdmin: boolean }) => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'suspended'>('all');
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageTarget, setMessageTarget] = useState<any | null>(null);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const filtered = applications.filter(app => {
    const matchesSearch = (app.fullName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (app.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || app.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleMembership = async (appId: string, userId: string, status: 'approved' | 'rejected' | 'suspended') => {
    try {
      // Update application status
      await setDoc(doc(db, 'membershipApplications', appId), { 
        status,
        updatedAt: new Date()
      }, { merge: true });

      // Update user profile status
      if (userId) {
        await setDoc(doc(db, 'users', userId), { 
          membershipStatus: status,
          isMember: status === 'approved'
        }, { merge: true });
      }
      setOpenDropdownId(null);
    } catch (e) {
      console.error(e);
    }
  };

  const [deletionTarget, setDeletionTarget] = useState<{type: 'single', appId: string, fullName: string} | {type: 'all_rejected', count: number} | null>(null);

  const performDelete = async () => {
    if (!deletionTarget) return;

    try {
      if (deletionTarget.type === 'single' && deletionTarget.appId) {
        await updateDoc(doc(db, 'membershipApplications', deletionTarget.appId), { status: 'deleted' });
      } else if (deletionTarget.type === 'all_rejected') {
        const rejectedApps = applications.filter(app => app.status === 'rejected');
        await Promise.all(rejectedApps.map(app => updateDoc(doc(db, 'membershipApplications', app.id), { status: 'deleted' })));
      }
      setDeletionTarget(null);
      alert("Application(s) deleted successfully.");
    } catch (e) {
      console.error("Error deleting application(s):", e);
      alert(`Failed to delete application(s): ${e instanceof Error ? e.message : 'Unknown error'}`);
    }
  };

  const handleDeleteMembership = (appId: string, fullName: string) => {
    setDeletionTarget({ type: 'single', appId, fullName });
  };

  const handleDeleteAllRejected = () => {
    const rejectedApps = applications.filter(app => app.status === 'rejected');
    if (rejectedApps.length === 0) return;
    setDeletionTarget({ type: 'all_rejected', count: rejectedApps.length });
  };

  const handleSendMessage = async () => {
    if (!messageTarget || !messageTitle.trim() || !messageBody.trim()) return;
    try {
      setSendingMessage(true);
      await addDoc(collection(db, 'user_notifications'), {
        userId: messageTarget.userId,
        title: messageTitle,
        message: messageBody,
        type: 'correction',
        isRead: false,
        createdAt: Timestamp.now()
      });
      setMessageOpen(false);
      setMessageTarget(null);
      setMessageTitle('');
      setMessageBody('');
      alert('Message sent successfully!');
    } catch (err) {
      console.error("Error sending message:", err);
      alert('Failed to send message.');
    } finally {
      setSendingMessage(false);
    }
  };

  const exportMembersToCSV = () => {
    const headers = [
      'Applicant Name', 'Email', 'Phone', 'Gender', 'Age', 'Marital Status', 'Education Level',
      'Family Size (M)', 'Family Size (F)', 'Status', 'Applied Date',
      'Address Sub-City', 'Address Woreda', 'Address Kebele', 'Address House No', 'Address Landmark', 'General Address',
      'Occupation', 'Work Experience', 'Office', 'Position', 'Monthly Income (ETB)', 'Savings Goal (ETB)', 'Shares To Buy',
      'Emergency Contact Name', 'Emergency Phone', 'Emergency Sub-City', 'Emergency Woreda', 'Emergency Kebele', 'Emergency House No',
      'Heir Name', 'Heir Woreda', 'Heir Kebele', 'Heir House No', 'Heir Area'
    ].join(',');
    
    const rows = filtered.map(application => {
      const app = application as any;
      const date = app.appliedAt ? (typeof app.appliedAt.toDate === 'function' ? app.appliedAt.toDate().toLocaleDateString() : new Date(app.appliedAt).toLocaleDateString()) : 'N/A';
      return [
        `"${app.fullName || ''}"`,
        `"${app.email || ''}"`,
        `"${app.phone || app.phoneNumber || ''}"`,
        `"${app.gender || ''}"`,
        `"${app.age || ''}"`,
        `"${app.maritalStatus || ''}"`,
        `"${app.educationLevel || ''}"`,
        `"${app.familySizeMale || ''}"`,
        `"${app.familySizeFemale || ''}"`,
        `"${app.status || ''}"`,
        `"${date}"`,
        `"${app.addressSubCity || ''}"`,
        `"${app.addressWoreda || ''}"`,
        `"${app.addressKebele || ''}"`,
        `"${app.addressHouseNo || ''}"`,
        `"${app.addressLandmark || ''}"`,
        `"${app.address || ''}"`,
        `"${app.occupation || ''}"`,
        `"${app.workExperience || ''}"`,
        `"${app.office || ''}"`,
        `"${app.position || ''}"`,
        `"${app.monthlyIncome || ''}"`,
        `"${app.monthlySavingsGoal || ''}"`,
        `"${app.sharesToBuy || ''}"`,
        `"${app.emergencyName || ''}"`,
        `"${app.emergencyPhone || ''}"`,
        `"${app.emergencySubCity || ''}"`,
        `"${app.emergencyWoreda || ''}"`,
        `"${app.emergencyKebele || ''}"`,
        `"${app.emergencyHouseNo || ''}"`,
        `"${app.heirName || ''}"`,
        `"${app.heirWoreda || ''}"`,
        `"${app.heirKebele || ''}"`,
        `"${app.heirHouseNo || ''}"`,
        `"${app.heirArea || ''}"`
      ].join(',');
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "members_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search applications..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => setShowRegister(true)} 
            className="h-9 gap-2 text-xs font-bold whitespace-nowrap bg-brand-primary text-white hover:bg-brand-secondary"
          >
            <UserIcon size={14} />
            Register Member
          </Button>
          <Button 
            onClick={exportMembersToCSV} 
            variant="outline"
            className="h-9 gap-2 text-xs font-bold whitespace-nowrap"
          >
            <Download size={14} />
            Export CSV
          </Button>
          <div className="flex bg-slate-100 p-1 rounded-xl overflow-x-auto max-w-full">
            {(['all', 'pending', 'approved', 'rejected', 'suspended'] as const).map(s => (
              <button
                key={s}
                onClick={() => setFilterStatus(s)}
                className={`whitespace-nowrap px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterStatus === s ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
          {filterStatus === 'rejected' && isStaff && (
            <Button 
               onClick={handleDeleteAllRejected}
               variant="ghost"
               className="h-9 gap-2 text-xs font-bold text-red-600 hover:bg-red-50"
            >
              <XCircle size={14} />
              Delete All Rejected
            </Button>
          )}
        </div>
      </div>

      <Card className="overflow-hidden border border-slate-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase font-bold text-slate-500">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Occupation</th>
                <th className="px-4 py-3">Income</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                    No membership applications found matching your filters
                  </td>
                </tr>
              ) : (
                filtered.map(app => (
                  <tr key={app.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img 
                          src={app.photoURL || `https://ui-avatars.com/api/?name=${app.fullName || 'User'}`} 
                          alt="" 
                          className="w-8 h-8 rounded-full border border-slate-200 object-cover" 
                        />
                        <span className="font-medium text-slate-900">{app.fullName || 'Unnamed Applicant'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600 truncate max-w-[150px]">
                      {app.occupation || 'N/A'}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {app.monthlyIncome?.toLocaleString()} ETB
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {app.appliedAt ? (typeof (app.appliedAt as any).toDate === 'function' ? (app.appliedAt as any).toDate().toLocaleDateString() : new Date(app.appliedAt as any).toLocaleDateString()) : 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={
                        app.status === 'approved' ? 'success' : 
                        app.status === 'rejected' ? 'error' : 'warning'
                      } className="text-[10px]">
                        {app.status?.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {app.status === 'pending' && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 text-red-600 hover:bg-red-50 text-xs font-bold px-2"
                              onClick={() => handleMembership(app.id, app.userId, 'rejected')}
                            >
                              Reject
                            </Button>
                            <Button 
                              size="sm" 
                              className="h-8 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold px-3"
                              onClick={() => handleMembership(app.id, app.userId, 'approved')}
                            >
                              Approve
                            </Button>
                          </>
                        )}
                        <Button 
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600"
                          onClick={() => navigate(`/dashboard/member/${app.userId}`)}
                        >
                          <Eye size={16} />
                        </Button>
                        {isStaff && (
                          <Button 
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-slate-400 hover:text-red-600"
                            onClick={() => handleDeleteMembership(app.id, app.fullName || 'User')}
                          >
                            <XCircle size={16} />
                          </Button>
                        )}
                        <div className="relative">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => setOpenDropdownId(openDropdownId === app.id ? null : app.id)}
                            className="text-slate-400 hover:text-blue-600 h-8 w-8 p-0"
                          >
                            <MoreVertical size={18} />
                          </Button>
                          {openDropdownId === app.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-10 flex flex-col hidden-animate">
                              {app.status === 'approved' && (
                                <button 
                                  onClick={() => handleMembership(app.id, app.userId, 'suspended')}
                                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left"
                                >
                                  <Ban size={16} className="text-orange-500" />
                                  Suspend Member
                                </button>
                              )}
                              
                              {app.status === 'suspended' && (
                                <button 
                                  onClick={() => handleMembership(app.id, app.userId, 'approved')}
                                  className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left"
                                >
                                  <CheckCircle size={16} className="text-emerald-500" />
                                  Unsuspend Member
                                </button>
                              )}

                              <button 
                                onClick={() => {
                                  setMessageTarget(app);
                                  setMessageOpen(true);
                                  setOpenDropdownId(null);
                                }}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left"
                              >
                                <MessageSquare size={16} className="text-blue-500" />
                                Send Message
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {deletionTarget && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-sm p-6 space-y-4 rounded-2xl shadow-xl shadow-slate-900/10">
            <h3 className="text-lg font-bold text-slate-900">Confirm Deletion</h3>
            <p className="text-slate-500 mb-6">
              {deletionTarget.type === 'single'
                ? `Are you sure you want to move the application for ${deletionTarget.fullName} to the recycle bin?`
                : `Are you sure you want to move ALL ${deletionTarget.count} rejected membership applications to the recycle bin?`
              }
            </p>
            <div className="flex gap-3 justify-end pt-4">
              <Button variant="outline" className="rounded-xl" onClick={() => setDeletionTarget(null)}>Cancel</Button>
              <Button className="rounded-xl bg-red-600 hover:bg-red-700 text-white" onClick={performDelete}>Delete</Button>
            </div>
          </Card>
        </div>
      )}

      {messageOpen && messageTarget && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg p-6 space-y-4 rounded-2xl shadow-xl shadow-slate-900/10">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold text-slate-900">Send Message to {messageTarget.fullName}</h3>
              <button onClick={() => {
                setMessageOpen(false);
                setMessageTarget(null);
              }} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Subject</label>
                <input 
                  type="text" 
                  value={messageTitle}
                  onChange={(e) => setMessageTitle(e.target.value)}
                  placeholder="e.g. Needs ID photo correction"
                  className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Message</label>
                <textarea 
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Explain what the member needs to do..."
                  className="w-full rounded-xl border border-slate-200 p-3 h-32 resize-none outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button onClick={() => {
                setMessageOpen(false);
                setMessageTarget(null);
              }} variant="outline" className="rounded-xl">Cancel</Button>
              <Button onClick={handleSendMessage} disabled={sendingMessage || !messageTitle.trim() || !messageBody.trim()} className="rounded-xl bg-blue-600 hover:bg-blue-700">
                {sendingMessage ? <Loader2 size={16} className="animate-spin mr-2" /> : <MessageSquare size={16} className="mr-2" />}
                Send to Member
              </Button>
            </div>
          </Card>
        </div>
      )}

      {showRegister && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm overflow-y-auto w-full h-full">
          <div className="min-h-screen px-4 justify-center items-start pt-10 pb-20 flex">
            <div className="relative w-full max-w-4xl">
              <button 
                onClick={() => setShowRegister(false)}
                className="absolute top-4 right-4 z-10 w-10 h-10 bg-white rounded-full flex items-center justify-center text-slate-500 hover:text-slate-800 shadow-md border border-slate-100 transition-colors"
              >
                <XCircle size={24} />
              </button>
              <div className="bg-slate-50 rounded-2xl shadow-2xl overflow-hidden border border-slate-200">
                <MembershipApplicationForm 
                  staffMode={true} 
                  onCancel={() => setShowRegister(false)} 
                  onSuccess={() => {
                    setShowRegister(false);
                    alert("Member registered successfully!");
                  }} 
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StaffLoanManagement = ({ loans }: { loans: LoanApplication[] }) => {
  const navigate = useNavigate();
  const [loanFilter, setLoanFilter] = useState<'pending' | 'approved' | 'rejected' | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredLoans = loans.filter(l => {
    const matchesStatus = loanFilter === 'all' || l.status === loanFilter;
    const matchesSearch = (l.userName || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (l.purpose || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleLoan = async (loanId: string, status: 'approved' | 'rejected') => {
    try {
      await setDoc(doc(db, 'loans', loanId), { status, updatedAt: new Date() }, { merge: true });
    } catch (e) {
      console.error(e);
    }
  };

  const exportLoansToCSV = () => {
    const headers = [
      'Applicant', 'Amount ETB', 'Duration Months', 'Interest Rate %', 'Purpose', 'Status', 'Applied Date'
    ].join(',');
    
    const rows = filteredLoans.map(loan => {
      const date = loan.appliedAt ? (typeof (loan.appliedAt as any).toDate === 'function' ? (loan.appliedAt as any).toDate().toLocaleDateString() : new Date(loan.appliedAt as any).toLocaleDateString()) : 'N/A';
      return [
        `"${loan.userName || ''}"`,
        `"${loan.amount || ''}"`,
        `"${loan.durationMonths || ''}"`,
        `"${loan.interestRate || ''}"`,
        `"${loan.purpose || ''}"`,
        `"${loan.status || ''}"`,
        `"${date}"`
      ].join(',');
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "loans_export.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search loans or applicants..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={exportLoansToCSV} 
            variant="outline"
            className="h-9 gap-2 text-xs font-bold whitespace-nowrap"
          >
            <Download size={14} />
            Export CSV
          </Button>
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {(['all', 'pending', 'approved', 'rejected'] as const).map(s => (
              <button
                key={s}
                onClick={() => setLoanFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  loanFilter === s ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Card className="overflow-hidden border border-slate-100 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase font-bold text-slate-500">
              <tr>
                <th className="px-4 py-3">Applicant</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Purpose</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredLoans.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-400">
                    No loan applications found matching your filters
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img 
                          src={loan.userPhoto || `https://ui-avatars.com/api/?name=${loan.userName || 'User'}`} 
                          alt="" 
                          className="w-8 h-8 rounded-full border border-slate-200" 
                        />
                        <span className="font-medium text-slate-900">{loan.userName || 'Unknown User'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-900">
                      {loan.amount.toLocaleString()} ETB
                    </td>
                    <td className="px-4 py-3 text-slate-600 truncate max-w-[150px]">
                      {loan.purpose}
                    </td>
                    <td className="px-4 py-3 text-slate-500 text-xs">
                      {loan.appliedAt ? (typeof (loan.appliedAt as any).toDate === 'function' ? (loan.appliedAt as any).toDate().toLocaleDateString() : new Date(loan.appliedAt as any).toLocaleDateString()) : 'N/A'}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={
                        loan.status === 'approved' ? 'success' : 
                        loan.status === 'rejected' ? 'error' : 'warning'
                      } className="text-[10px]">
                        {loan.status?.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end items-center gap-2">
                        {loan.status === 'pending' && (
                          <>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="h-8 text-red-600 hover:bg-red-50 text-xs font-bold px-2"
                              onClick={() => handleLoan(loan.id, 'rejected')}
                            >
                              Reject
                            </Button>
                            <Button 
                              size="sm" 
                              className="h-8 bg-emerald-600 hover:bg-emerald-700 text-xs font-bold px-3"
                              onClick={() => handleLoan(loan.id, 'approved')}
                            >
                              Approve
                            </Button>
                          </>
                        )}
                        <Button 
                          variant="ghost"
                          size="sm"
                          className="h-8 w-8 p-0 text-slate-400 hover:text-blue-600"
                          onClick={() => navigate(`/dashboard/management/loan/${loan.id}`)}
                        >
                          <Eye size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

