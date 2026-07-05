import React, { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, deleteDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { getImageUrl } from '../../lib/api';
import { UserProfile, UserRole } from '../../types';
import { Card, Badge } from '../../components/ui';
import { Search, Shield, User as UserIcon, Mail, Calendar, Clock, LogIn, Loader2, Users, Trash2 } from 'lucide-react';
import { useAuth } from '../../App';

const parseDate = (val: any): Date | null => {
  if (!val) return null;
  try {
    if (typeof val.toDate === 'function') return val.toDate();
    if (val.seconds) return new Date(val.seconds * 1000);
    return new Date(val);
  } catch (e) {
    return null;
  }
};

export const UserManagement = () => {
  const { isStaff, isAdmin, isSuperAdmin, user: currentUser, loading: authLoading } = useAuth();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<any>('all');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleUpdateRole = async (targetUid: string, newRole: any) => {
    if (!isAdmin) {
      setStatusMessage({ type: 'error', text: 'Access denied: Only administrators can modify roles.' });
      return;
    }
    if (newRole === 'super admin' && !isSuperAdmin) {
      setStatusMessage({ type: 'error', text: 'Access denied: Only Super Admins can assign the Super Admin role.' });
      return;
    }

    if (targetUid === currentUser?.uid) {
      const confirmSelf = window.confirm("Are you sure you want to change your own role? This might restrict your admin access immediately.");
      if (!confirmSelf) return;
    }

    setUpdatingUid(targetUid);
    setStatusMessage(null);
    try {
      const userRef = doc(db, 'users', targetUid);
      await updateDoc(userRef, {
        role: newRole
      });
      setStatusMessage({ type: 'success', text: `Role updated to ${newRole} successfully!` });
    } catch (error: any) {
      console.error("Error updating user role:", error);
      setStatusMessage({ type: 'error', text: `Failed to update user role: ${error.message || error}` });
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleDeleteUser = async (targetUid: string, displayName: string) => {
    if (!isAdmin) {
      setStatusMessage({ type: 'error', text: 'Access denied: Only administrators can delete users.' });
      return;
    }

    if (targetUid === currentUser?.uid) {
      setStatusMessage({ type: 'error', text: 'Access denied: You cannot delete yourself.' });
      return;
    }

    const confirmDelete = window.confirm(`Are you sure you want to permanently delete user "${displayName}"? This action cannot be undone.`);
    if (!confirmDelete) return;

    setUpdatingUid(targetUid);
    setStatusMessage(null);
    try {
      const userRef = doc(db, 'users', targetUid);
      await deleteDoc(userRef);
      setStatusMessage({ type: 'success', text: `User "${displayName}" deleted successfully!` });
    } catch (error: any) {
      console.error("Error deleting user:", error);
      setStatusMessage({ type: 'error', text: `Failed to delete user: ${error.message || error}` });
    } finally {
      setUpdatingUid(null);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isStaff && !isAdmin) {
      setLoading(false);
      return;
    }

    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubUsers = onSnapshot(q, (snap) => {
      const allUsers = snap.docs.map(d => d.data() as UserProfile);
      setUsers(allUsers);
      setLoading(false);
    }, (error) => {
      console.error('Error in UserManagement listener:', error);
      setLoading(false);
    });

    return () => {
      unsubUsers();
    };
  }, [authLoading, isStaff, isAdmin]);

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      (user.displayName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.email || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    return matchesSearch && matchesRole;
  });

  // Calculate statistics solely based on login/access information
  const totalUsersCount = users.length;
  const staffAndAdmins = users.filter(u => u.role === 'staff' || u.role === 'admin').length;
  const totalVisitsCount = users.reduce((acc, u) => acc + (u.totalVisits || 0), 0);
  
  // Active in the last 7 days (or general last login)
  const activeRecently = users.filter(u => {
    const loginDate = parseDate(u.lastLogin);
    if (!loginDate) return false;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return loginDate >= sevenDaysAgo;
  }).length;

  return (
    <div className="space-y-6 text-slate-900">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-950">User Logins & Sessions</h1>
        <p className="text-sm text-slate-500">Monitor registered user profiles, roles, and real-time login activity</p>
      </div>

      {/* Login Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Accounts', value: totalUsersCount, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
          { label: 'Total Visits', value: totalVisitsCount, icon: LogIn, color: 'text-emerald-600', bg: 'bg-emerald-50' },
          { label: 'Active (7d)', value: activeRecently, icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
          { label: 'Staff & Admin', value: staffAndAdmins, icon: Shield, color: 'text-indigo-600', bg: 'bg-indigo-50' },
        ].map((stat, i) => (
          <Card key={i} className="p-4 flex items-center gap-4 border-slate-100 shadow-sm bg-white">
            <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
              <stat.icon size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <p className="text-lg font-bold">{stat.value}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Search users by name or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider mr-2">Filter Role:</span>
          <div className="flex bg-slate-100 p-1 rounded-xl flex-wrap">
            {(['all', 'super admin', 'admin', 'staff', 'blogger', 'member', 'visitor'] as const).map((role) => (
              <button
                key={role}
                onClick={() => setFilterRole(role as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  filterRole === role 
                    ? 'bg-white text-blue-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-xl text-sm font-bold flex items-center gap-2 ${
          statusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
        }`}>
          {statusMessage.text}
        </div>
      )}

      {/* User Login Cards List */}
      <div className="grid grid-cols-1 gap-4">
        {loading ? (
          <div className="flex items-center justify-center p-12 bg-white rounded-2xl border border-slate-100 shadow-sm">
            <Loader2 className="animate-spin text-blue-600" size={32} />
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-slate-500 bg-white rounded-2xl border border-dashed border-slate-200">
            No users found matching your search.
          </div>
        ) : (
          filteredUsers.map((user) => (
            <Card key={user.uid} className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 group hover:border-blue-200 transition-all bg-white shadow-sm border-slate-100">
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <img 
                  src={getImageUrl(user.photoURL) || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || 'User')}`} 
                  alt={user.displayName || 'User'} 
                  className="w-12 h-12 rounded-xl border-2 border-slate-100 object-cover shrink-0" 
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="font-bold text-slate-950 truncate max-w-[200px] sm:max-w-xs">{user.displayName}</h4>
                    {isAdmin && (
                      <button 
                        onClick={() => handleDeleteUser(user.uid, user.displayName || 'User')}
                        disabled={updatingUid === user.uid}
                        className="text-red-500 hover:text-red-700 p-1 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                    {isAdmin ? (
                      <select
                        value={user.role}
                        onChange={(e) => handleUpdateRole(user.uid, e.target.value as any)}
                        disabled={updatingUid === user.uid}
                        className="h-6 text-[10px] uppercase font-black rounded-md border border-slate-200 bg-white px-2 py-0.5 outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                      >
                        <option value="visitor">VISITOR</option>
                        <option value="member">MEMBER</option>
                        <option value="blogger">BLOGGER</option>
                        <option value="staff">STAFF</option>
                        <option value="admin">ADMIN</option>
                        <option value="super admin">SUPER ADMIN</option>
                      </select>
                    ) : (
                      <Badge variant={
                        user.role === 'super admin' || user.role === 'admin' ? 'default' : 
                        user.role === 'staff' ? 'warning' : 'success'
                      } className="h-5 text-[9px] uppercase font-black">
                        {user.role}
                      </Badge>
                    )}
                    {updatingUid === user.uid && <Loader2 size={12} className="animate-spin text-blue-500" />}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                    <Mail size={12} className="shrink-0" />
                    <span className="truncate">{user.email}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <Badge variant={user.membershipStatus === 'approved' ? 'success' : user.membershipStatus === 'pending' ? 'warning' : 'default'} className="h-5 text-[9px] uppercase font-black">
                      Member Status: {user.membershipStatus === 'approved' ? 'Member' : user.membershipStatus === 'pending' ? 'Pending' : user.membershipStatus === 'none' ? 'Prospectus' : (user.membershipStatus || 'Visitor')}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Session / Login statistics */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-2 text-xs text-slate-600 border-t md:border-t-0 border-slate-50 pt-3 md:pt-0 w-full md:w-auto shrink-0">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Visits</span>
                  <span className="font-semibold text-slate-950 flex items-center gap-1 mt-0.5">
                    <LogIn size={12} className="text-slate-400" />
                    {user.totalVisits || 1} times
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Last Active</span>
                  <span className="font-semibold text-slate-950 flex items-center gap-1 mt-0.5 whitespace-nowrap">
                    <Clock size={12} className="text-slate-400" />
                    {(() => {
                      const d = parseDate(user.lastLogin);
                      return d ? d.toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'N/A';
                    })()}
                  </span>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Joined Date</span>
                  <span className="font-semibold text-slate-950 flex items-center gap-1 mt-0.5">
                    <Calendar size={12} className="text-slate-400" />
                    {(() => {
                      const d = parseDate(user.createdAt);
                      return d ? d.toLocaleDateString() : 'N/A';
                    })()}
                  </span>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
