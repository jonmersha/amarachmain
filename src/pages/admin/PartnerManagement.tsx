import React, { useState, useEffect } from 'react';
import { Plus, X, Loader2, Save } from 'lucide-react';
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from '../../lib/db';
import { db } from '../../lib/db';
import { Partner } from '../../types';
import { Button, Card } from '../../components/ui';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../App';

export const PartnerManagement = () => {
  const { isStaff, isAdmin, loading: authLoading } = useAuth();
  const [partners, setPartners] = useState<Partner[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!isStaff && !isAdmin) {
      setLoading(false);
      return;
    }
    const unsub = onSnapshot(collection(db, 'partners'), (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Partner));
      setPartners(data.sort((a,b) => (a.order || 0) - (b.order || 0)));
      setLoading(false);
    });
    return unsub;
  }, [authLoading, isStaff, isAdmin]);

  const addPartner = async () => {
    try {
      await addDoc(collection(db, 'partners'), { name: 'New Bank', logoURL: '', order: partners.length });
      toast.success('Partner added');
    } catch (e) {
      toast.error('Failed to add partner');
    }
  };

  const updatePartner = async (id: string, field: keyof Partner, value: any) => {
    try {
      await updateDoc(doc(db, 'partners', id), { [field]: value });
    } catch (e) {
      toast.error('Failed to update');
    }
  };

  const removePartner = async (id: string) => {
    if (confirm('Are you sure?')) {
      try {
        await deleteDoc(doc(db, 'partners', id));
        toast.success('Partner removed');
      } catch (e) {
        toast.error('Failed to remove');
      }
    }
  };

  if (loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>;

  return (
    <Card className="p-6 space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-slate-950 text-xl">Manage Partner Banks</h3>
        <Button onClick={addPartner} className="gap-1">
          <Plus size={16} /> Add Partner
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {partners.map((partner) => (
          <div key={partner.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 relative">
            <button onClick={() => removePartner(partner.id)} className="absolute top-2 right-2 text-red-500 hover:text-red-700">
              <X size={16} />
            </button>
            <input 
              className="w-full p-2 rounded-lg border border-slate-200 text-sm"
              placeholder="Name"
              value={partner.name}
              onChange={(e) => updatePartner(partner.id, 'name', e.target.value)}
            />
            <input 
              className="w-full p-2 rounded-lg border border-slate-200 text-sm"
              placeholder="Logo URL"
              value={partner.logoURL}
              onChange={(e) => updatePartner(partner.id, 'logoURL', e.target.value)}
            />
            <input 
              type="number"
              className="w-full p-2 rounded-lg border border-slate-200 text-sm"
              placeholder="Order"
              value={partner.order || 0}
              onChange={(e) => updatePartner(partner.id, 'order', parseInt(e.target.value))}
            />
            {partner.logoURL && (
              <img src={partner.logoURL} alt={partner.name} className="h-10 mx-auto object-contain" />
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
