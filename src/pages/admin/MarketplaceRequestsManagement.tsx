import React, { useState, useEffect } from 'react';
import { 
  Store, CheckCircle, Clock, Trash2, Loader2, User, Phone, 
  MapPin, CheckSquare, RefreshCw, XCircle, Search, Sparkles,
  Building, Mail, FileText, CheckCircle2, Handshake, Globe
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, doc, deleteDoc, updateDoc } from '../../lib/db';
import { db, markQuotaExceeded, isQuotaExceeded } from '../../lib/db';
import { Card, Button } from '../../components/ui';
import { toast } from 'react-hot-toast';

interface RequestItem {
  id: string;
  name: string;
  phone: string;
  category: string;
  notes: string;
  price: string;
  hasSupplier: boolean;
  supplierName?: string;
  supplierContact?: string;
  status?: 'pending' | 'supplier_contacted' | 'financing_approved' | 'completed' | 'cancelled';
  createdAt?: any;
}

interface SupplierItem {
  id: string;
  companyName: string;
  category: string;
  repName: string;
  repPhone: string;
  email: string;
  licenseNumber: string;
  address: string;
  slogan: string;
  logoUrl: string;
  description: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt?: any;
}

export const MarketplaceRequestsManagement = () => {
  const [activeTab, setActiveTab] = useState<'demands' | 'suppliers'>('demands');
  const [requests, setRequests] = useState<RequestItem[]>([]);
  const [suppliers, setSuppliers] = useState<SupplierItem[]>([]);
  const [loadingDemands, setLoadingDemands] = useState(true);
  const [loadingSuppliers, setLoadingSuppliers] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [supplierStatusFilter, setSupplierStatusFilter] = useState<string>('all');

  // Load member demand requests from Firestore & localStorage fallback
  useEffect(() => {
    let unsubFirestore = () => {};

    const loadLocal = () => {
      const saved = localStorage.getItem('sacco_marketplace_suggestions');
      if (saved) {
        try {
          const parsed = JSON.parse(saved).map((it: any, index: number) => ({
            id: it.id || `local-${index}`,
            status: it.status || 'pending',
            ...it
          }));
          return parsed;
        } catch (e) {
          console.error("Local storage read error:", e);
        }
      }
      return [];
    };

    if (db) {
      const q = query(collection(db, 'marketplace_requests'), orderBy('createdAt', 'desc'));
      unsubFirestore = onSnapshot(q, (snap) => {
        const firestoreList: RequestItem[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          firestoreList.push({
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt ? new Date(data.createdAt).toLocaleString() : 'Just now'
          } as RequestItem);
        });

        // Merge firestore and local items safely ensuring unique IDs
        const localList = loadLocal();
        const merged = [...firestoreList];
        
        localList.forEach((localItem: RequestItem) => {
          if (!merged.some(f => f.name === localItem.name && f.notes === localItem.notes)) {
            merged.push(localItem);
          }
        });

        setRequests(merged);
        setLoadingDemands(false);
      }, (err) => {
        console.warn("Firestore error, loading purely from local fallback:", err);
        setRequests(loadLocal());
        setLoadingDemands(false);
      });
    } else {
      setRequests(loadLocal());
      setLoadingDemands(false);
    }

    return () => {
      unsubFirestore();
    };
  }, []);

  // Load suppliers registrations from Firestore & localStorage fallback
  useEffect(() => {
    let unsubFirestore = () => {};

    const loadLocalSuppliers = () => {
      const saved = localStorage.getItem('sacco_supplier_registrations');
      if (saved) {
        try {
          const parsed = JSON.parse(saved).map((it: any, index: number) => ({
            id: it.id || `local-supplier-${index}`,
            status: it.status || 'pending',
            ...it
          }));
          return parsed;
        } catch (e) {
          console.error("Local storage read for suppliers error:", e);
        }
      }
      return [];
    };

    if (db) {
      const q = query(collection(db, 'supplier_registrations'), orderBy('createdAt', 'desc'));
      unsubFirestore = onSnapshot(q, (snap) => {
        const firestoreList: SupplierItem[] = [];
        snap.forEach((docSnap) => {
          const data = docSnap.data();
          firestoreList.push({
            id: docSnap.id,
            ...data,
            createdAt: data.createdAt ? new Date(data.createdAt).toLocaleString() : 'Just now'
          } as SupplierItem);
        });

        const localList = loadLocalSuppliers();
        const merged = [...firestoreList];
        
        localList.forEach((localItem: SupplierItem) => {
          if (!merged.some(f => f.companyName === localItem.companyName && f.repPhone === localItem.repPhone)) {
            merged.push(localItem);
          }
        });

        setSuppliers(merged);
        setLoadingSuppliers(false);
      }, (err) => {
        console.warn("Firestore error loading suppliers, fallback to local:", err);
        setSuppliers(loadLocalSuppliers());
        setLoadingSuppliers(false);
      });
    } else {
      setSuppliers(loadLocalSuppliers());
      setLoadingSuppliers(false);
    }

    return () => {
      unsubFirestore();
    };
  }, []);

  // Update member request status
  const handleUpdateStatus = async (id: string, newStatus: RequestItem['status']) => {
    try {
      if (db && !id.startsWith('local-') && !isQuotaExceeded()) {
        await updateDoc(doc(db, 'marketplace_requests', id), {
          status: newStatus
        });
      }

      const updatedList = requests.map(req => {
        if (req.id === id) {
          return { ...req, status: newStatus };
        }
        return req;
      });
      setRequests(updatedList);

      const localOnly = updatedList.filter(it => it.id.startsWith('local-'));
      localStorage.setItem('sacco_marketplace_suggestions', JSON.stringify(localOnly));

      toast.success(`Status updated to ${newStatus?.replace('_', ' ')}`);
    } catch (e: any) {
      console.error(e);
      const errStr = String(e?.message || e).toLowerCase();
      if (errStr.includes('quota') || errStr.includes('resource-exhausted') || errStr.includes('limit exceeded')) {
        await markQuotaExceeded();
        toast.success(`Status updated locally (Cloud quota exceeded)`);
      } else {
        toast.error('Failed to update status');
      }
    }
  };

  // Delete member request
  const handleDelete = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this demand request?")) return;

    try {
      if (db && !id.startsWith('local-') && !isQuotaExceeded()) {
        await deleteDoc(doc(db, 'marketplace_requests', id));
      }

      const updatedList = requests.filter(req => req.id !== id);
      setRequests(updatedList);

      const localOnly = updatedList.filter(it => it.id.startsWith('local-'));
      localStorage.setItem('sacco_marketplace_suggestions', JSON.stringify(localOnly));

      toast.success('Demand request deleted successfully');
    } catch (e: any) {
      console.error(e);
      const errStr = String(e?.message || e).toLowerCase();
      if (errStr.includes('quota') || errStr.includes('resource-exhausted') || errStr.includes('limit exceeded')) {
        await markQuotaExceeded();
        const updatedList = requests.filter(req => req.id !== id);
        setRequests(updatedList);
        toast.success('Demand request deleted locally (Cloud quota exceeded)');
      } else {
        toast.error('Failed to delete request');
      }
    }
  };

  // Update partner supplier status
  const handleUpdateSupplierStatus = async (id: string, newStatus: SupplierItem['status']) => {
    try {
      if (db && !id.startsWith('local-') && !isQuotaExceeded()) {
        await updateDoc(doc(db, 'supplier_registrations', id), {
          status: newStatus
        });
      }

      const updatedList = suppliers.map(sup => {
        if (sup.id === id) {
          return { ...sup, status: newStatus };
        }
        return sup;
      });
      setSuppliers(updatedList);

      const localOnly = updatedList.filter(it => it.id.startsWith('local-supplier-'));
      localStorage.setItem('sacco_supplier_registrations', JSON.stringify(localOnly));

      toast.success(`Supplier partnership status updated to: ${newStatus.toUpperCase()}`);
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to update partnership status');
    }
  };

  // Delete partner supplier registration
  const handleDeleteSupplier = async (id: string) => {
    if (!window.confirm("Are you sure you want to decline & delete this supplier registration?")) return;

    try {
      if (db && !id.startsWith('local-') && !isQuotaExceeded()) {
        await deleteDoc(doc(db, 'supplier_registrations', id));
      }

      const updatedList = suppliers.filter(sup => sup.id !== id);
      setSuppliers(updatedList);

      const localOnly = updatedList.filter(it => it.id.startsWith('local-supplier-'));
      localStorage.setItem('sacco_supplier_registrations', JSON.stringify(localOnly));

      toast.success('Supplier application deleted successfully');
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to cancel supplier application');
    }
  };

  // Filters representation for demands
  const filteredRequests = requests.filter(req => {
    const matchesSearch = 
      req.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.notes?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      req.supplierName?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || (req.status || 'pending') === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Filters representation for suppliers
  const filteredSuppliers = suppliers.filter(sup => {
    const matchesSearch = 
      sup.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sup.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sup.repName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sup.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sup.address?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = supplierStatusFilter === 'all' || (sup.status || 'pending') === supplierStatusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: RequestItem['status'] = 'pending') => {
    switch (status) {
      case 'completed':
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold uppercase tracking-wider">Completed</span>;
      case 'financing_approved':
        return <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-bold uppercase tracking-wider">Financing Approved</span>;
      case 'supplier_contacted':
        return <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-bold uppercase tracking-wider">Supplier Contacted</span>;
      case 'cancelled':
        return <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-bold uppercase tracking-wider">Cancelled</span>;
      default:
        return <span className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-xs font-bold uppercase tracking-wider">Pending Review</span>;
    }
  };

  const getSupplierStatusBadge = (status: SupplierItem['status'] = 'pending') => {
    switch (status) {
      case 'approved':
        return <span className="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-extrabold uppercase tracking-wider">Approved Partner</span>;
      case 'rejected':
        return <span className="px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-extrabold uppercase tracking-wider">Rejected</span>;
      default:
        return <span className="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-extrabold uppercase tracking-wider">Pending Verification</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Page Title Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <Store className="text-brand-primary" />
            Marketplace Linkage & Partnerships Portal
          </h2>
          <p className="text-slate-500 text-sm mt-1">
            Track user demand entries, confirm partner suppliers, and verify local businesses providing capital items under Tripartite guarantees.
          </p>
        </div>
        
        <div className="flex gap-2">
          <div className="bg-white/80 border border-slate-200 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-sm text-xs font-bold text-slate-600 shrink-0">
            <Sparkles className="text-brand-primary" size={16} />
            {requests.length} member demands
          </div>
          <div className="bg-white/80 border border-slate-200 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-sm text-xs font-bold text-slate-600 shrink-0">
            <Building className="text-indigo-600" size={16} />
            {suppliers.length} registered suppliers
          </div>
        </div>
      </div>

      {isQuotaExceeded() && (
        <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 flex gap-3.5 text-amber-900 text-sm shadow-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
          <XCircle className="text-amber-600 shrink-0 mt-0.5" size={20} />
          <div className="space-y-1">
            <p className="font-black text-slate-800">Limited Persistence (Local Engine Enabled)</p>
            <p className="text-xs text-slate-600 leading-relaxed font-semibold">
              Amarach Sacco's cloud database write quota is currently saturated. To ensure you can still manage the records properly, all changes or deletes are safely recorded in your browser session fallback.
            </p>
          </div>
        </div>
      )}

      {/* TABS SELECTOR */}
      <div className="flex border-b border-slate-200">
        <button 
          onClick={() => { setActiveTab('demands'); setSearchTerm(''); }}
          className={`px-6 py-3 font-extrabold text-sm uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'demands' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <CheckSquare size={16} />
          Member Demand Requests ({requests.length})
        </button>
        <button 
          onClick={() => { setActiveTab('suppliers'); setSearchTerm(''); }}
          className={`px-6 py-3 font-extrabold text-sm uppercase tracking-wider border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'suppliers' 
              ? 'border-brand-primary text-brand-primary' 
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Building size={16} />
          Registered Suppliers ({suppliers.length})
        </button>
      </div>

      {/* Search Bar & Filters bar */}
      <div className="bg-white border border-slate-200 p-4 rounded-2xl shadow-sm grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder={
              activeTab === 'demands'
                ? "Search by member, category, notes..."
                : "Search by company name, category, representative..."
            }
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-brand-primary"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-400 shrink-0">Filter Status:</span>
          {activeTab === 'demands' ? (
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-brand-primary font-medium"
            >
              <option value="all">All Demands</option>
              <option value="pending">Pending Review</option>
              <option value="supplier_contacted">Supplier Contacted</option>
              <option value="financing_approved">Financing Approved</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          ) : (
            <select
              value={supplierStatusFilter}
              onChange={e => setSupplierStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-brand-primary font-medium"
            >
              <option value="all">All Suppliers</option>
              <option value="pending">Pending Verification</option>
              <option value="approved">Approved Partners</option>
              <option value="rejected">Rejected Applications</option>
            </select>
          )}
        </div>
      </div>

      {/* DEMAND PANEL */}
      {activeTab === 'demands' && (
        <>
          {filteredRequests.length === 0 ? (
            <Card className="p-16 text-center text-slate-400 font-medium border-dashed border-2">
              <Store className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-lg font-bold text-slate-700">No member demands registered</p>
              <p className="text-xs text-slate-400 mt-1">Once members submit product demands from the Marketplace showcase, they list here.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredRequests.map(req => (
                <Card key={req.id} className="p-6 transition-all hover:shadow-md relative overflow-hidden border border-slate-200">
                  <div className="absolute top-0 right-0 w-1 bg-brand-primary h-full" />
                  
                  <div className="flex flex-col gap-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      
                      {/* Left Block */}
                      <div className="space-y-1.5">
                        <span className="text-[10px] bg-indigo-50 text-indigo-800 font-black px-3 py-1 rounded-full uppercase tracking-widest border border-indigo-100">
                          {req.category}
                        </span>
                        <h3 className="text-lg font-black text-slate-900 mt-2 flex items-center gap-2">
                          <User size={18} className="text-slate-400" />
                          {req.name}
                        </h3>
                        <p className="text-xs font-mono font-bold text-slate-500 flex items-center gap-1">
                          <Phone size={12} />
                          {req.phone}
                        </p>
                      </div>

                      {/* Right Block */}
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        {getStatusBadge(req.status)}
                        {req.createdAt && (
                          <div className="text-[10px] text-slate-400 font-semibold font-mono flex items-center gap-1">
                            <Clock size={10} />
                            Applied At: {req.createdAt}
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Notes Field */}
                    <div className="bg-slate-50 rounded-2xl p-4 text-xs font-semibold text-slate-600 leading-relaxed border border-slate-100">
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest mb-1">Specifications & Delivery Directives:</p>
                      {req.notes}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-slate-500">
                      <div className="flex items-center gap-2 bg-blue-50/50 p-3 rounded-xl border border-blue-50/20">
                        <span className="font-extrabold text-blue-900 shrink-0">Estimated Budget:</span>
                        <span className="text-sm font-black text-brand-primary">{req.price} ETB</span>
                      </div>

                      {req.hasSupplier ? (
                        <div className="bg-amber-50/50 p-3 rounded-xl border border-amber-50/30 flex items-center justify-between gap-1">
                          <div>
                            <span className="block text-amber-900 font-extrabold">Proposed Partner Supplier:</span>
                            <span className="font-bold text-slate-800">{req.supplierName}</span>
                          </div>
                          {req.supplierContact && (
                            <span className="text-[10px] bg-white border border-amber-100 text-amber-900 font-mono px-2 py-0.5 rounded-lg shrink-0">
                              {req.supplierContact}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="bg-slate-100/50 p-3 rounded-xl border border-slate-200/40 font-medium text-slate-400 italic">
                          No specific supplier recommended. Requires SACCO agent outreach.
                        </div>
                      )}
                    </div>

                    {/* Status action buttons */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-400 mr-2">Action:</span>
                        
                        <Button 
                          variant="outline"
                          onClick={() => handleUpdateStatus(req.id, 'supplier_contacted')}
                          className="bg-white hover:bg-amber-50 hover:text-amber-800 border-amber-200 text-slate-700 text-xs px-3 py-1.5 rounded-xl h-auto font-bold"
                        >
                          Contact Supplier
                        </Button>

                        <Button 
                          variant="outline"
                          onClick={() => handleUpdateStatus(req.id, 'financing_approved')}
                          className="bg-white hover:bg-blue-50 hover:text-blue-800 border-blue-200 text-slate-700 text-xs px-3 py-1.5 rounded-xl h-auto font-bold"
                        >
                          Approve Financing
                        </Button>

                        <Button 
                          variant="outline"
                          onClick={() => handleUpdateStatus(req.id, 'completed')}
                          className="bg-white hover:bg-emerald-50 hover:text-emerald-800 border-emerald-200 text-slate-700 text-xs px-3 py-1.5 rounded-xl h-auto font-bold"
                        >
                          Complete Deal
                        </Button>

                        <Button 
                          variant="outline"
                          onClick={() => handleUpdateStatus(req.id, 'cancelled')}
                          className="bg-white hover:bg-rose-50 hover:text-rose-800 border-rose-200 text-slate-700 text-xs px-3 py-1.5 rounded-xl h-auto font-bold"
                        >
                          Cancel
                        </Button>
                      </div>

                      <button 
                        onClick={() => handleDelete(req.id)}
                        className="text-red-500 hover:text-red-700 flex items-center gap-1 text-xs font-bold px-2 py-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0"
                      >
                        <Trash2 size={14} />
                        Delete Request
                      </button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

      {/* SUPPLIER PANEL */}
      {activeTab === 'suppliers' && (
        <>
          {filteredSuppliers.length === 0 ? (
            <Card className="p-16 text-center text-slate-400 font-medium border-dashed border-2">
              <Building className="mx-auto text-slate-300 mb-4" size={48} />
              <p className="text-lg font-bold text-slate-700">No partner supplier registrations match criteria</p>
              <p className="text-xs text-slate-400 mt-1">When dealerships or wholesale company representatives register their corporate entity, they process in this queue.</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredSuppliers.map(sup => (
                <Card key={sup.id} className="p-6 transition-all hover:shadow-md border border-slate-200 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-600" />
                  
                  <div className="flex flex-col gap-6">
                    
                    {/* Header Block / Logo */}
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      
                      <div className="flex items-center gap-4">
                        <img 
                          src={sup.logoUrl} 
                          alt={sup.companyName}
                          className="w-14 h-14 rounded-xl object-cover border border-slate-200 bg-slate-50"
                          referrerPolicy="no-referrer"
                        />
                        <div>
                          <span className="text-[10px] bg-slate-100 text-slate-700 font-black px-2.5 py-1 rounded-full uppercase tracking-widest border border-slate-200">
                            Category: {sup.category?.toUpperCase()}
                          </span>
                          <h3 className="text-xl font-extrabold text-slate-900 mt-1">{sup.companyName}</h3>
                          {sup.slogan && <p className="text-xs text-brand-primary italic font-medium">"{sup.slogan}"</p>}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-1.5 shrink-0 w-full sm:w-auto">
                        {getSupplierStatusBadge(sup.status)}
                        {sup.createdAt && (
                          <span className="text-[10px] text-slate-400 font-mono font-bold flex items-center gap-1">
                            <Clock size={10} />
                            Registered On: {new Date(sup.createdAt).toLocaleString()}
                          </span>
                        )}
                      </div>

                    </div>

                    {/* Specifications Catalog Descriptives */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Left: Goods Catalog descriptions */}
                      <div className="bg-indigo-50/40 border border-indigo-100/50 p-4 rounded-2xl space-y-2">
                        <h4 className="text-xs font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1 border-b border-indigo-100/30 pb-1">
                          <FileText size={12} />
                          Offered Inventory Products:
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                          {sup.description || "No description provided."}
                        </p>
                      </div>

                      {/* Right: Contact Details */}
                      <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl space-y-2 text-xs font-bold text-slate-700">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest border-b border-slate-200 pb-1 flex items-center gap-1">
                          <User size={12} />
                          Legal & Representative Details:
                        </h4>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                          <div className="space-y-1">
                            <span className="block text-[10px] text-slate-400 font-black uppercase">Representative:</span>
                            <span className="text-slate-900 flex items-center gap-1">
                              <User size={10} className="text-indigo-600" />
                              {sup.repName || "Not Specified"}
                            </span>
                          </div>
                          
                          <div className="space-y-1">
                            <span className="block text-[10px] text-slate-400 font-black uppercase">Direct Phone:</span>
                            <a href={`tel:${sup.repPhone}`} className="text-brand-primary flex items-center gap-1 underline">
                              <Phone size={10} />
                              {sup.repPhone}
                            </a>
                          </div>

                          <div className="space-y-1">
                            <span className="block text-[10px] text-slate-400 font-black uppercase">TIN / License Number:</span>
                            <span className="text-slate-800 font-mono text-[11px]">
                              {sup.licenseNumber || "N/A"}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <span className="block text-[10px] text-slate-400 font-black uppercase">Corporate Mail:</span>
                            <span className="text-slate-800 flex items-center gap-1 truncate font-medium">
                              <Mail size={10} />
                              {sup.email || "N/A"}
                            </span>
                          </div>
                        </div>

                        <div className="border-t border-slate-200/50 pt-2 mt-2 space-y-0.5">
                          <span className="block text-[10px] text-slate-400 font-black uppercase">Delivery Hub / Office:</span>
                          <span className="text-slate-900 flex items-center gap-1 font-semibold">
                            <MapPin size={11} className="text-emerald-500 shrink-0" />
                            {sup.address || "Addis Ababa, Ethiopia"}
                          </span>
                        </div>
                      </div>

                    </div>

                    {/* Partnerships Actions */}
                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                      
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-400 mr-2">Admin Status Action:</span>
                        
                        <Button
                          onClick={() => handleUpdateSupplierStatus(sup.id, 'approved')}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-4 py-1.5 rounded-xl h-auto font-extrabold flex items-center gap-1.5"
                        >
                          <CheckCircle2 size={13} />
                          Approve Supplier
                        </Button>

                        <Button
                          variant="outline"
                          onClick={() => handleUpdateSupplierStatus(sup.id, 'rejected')}
                          className="bg-white hover:bg-rose-50 hover:text-rose-800 border-rose-200 text-slate-700 text-xs px-3 py-1.5 rounded-xl h-auto font-bold flex items-center gap-1"
                        >
                          <XCircle size={13} />
                          Decline
                        </Button>

                        <a 
                          href={`tel:${sup.repPhone}`}
                          className="px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-xl text-xs font-bold transition-all inline-flex items-center gap-1"
                        >
                          <Phone size={12} />
                          Call Representative
                        </a>
                      </div>

                      <button
                        onClick={() => handleDeleteSupplier(sup.id)}
                        className="text-red-500 hover:text-red-700 font-bold text-xs flex items-center gap-1 px-2.5 py-1.5 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={14} />
                        Delete Application
                      </button>

                    </div>

                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}

    </div>
  );
};
