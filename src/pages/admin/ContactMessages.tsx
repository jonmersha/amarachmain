import React, { useState, useEffect } from 'react';
import { Mail, CheckCircle, Loader2 } from 'lucide-react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { Button, Card } from '../../components/ui';
import { useAuth } from '../../App';
import { toast } from 'react-hot-toast';

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  response?: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: any;
}

export const ContactMessages = () => {
  const { isStaff, loading: authLoading } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [responses, setResponses] = useState<Record<string, string>>({});

  useEffect(() => {
    if (authLoading) return;
    if (!isStaff) {
      setLoading(false);
      return;
    }
    const q = query(collection(db, 'contact_messages'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Message));
      setMessages(data);
      setLoading(false);
    }, (error) => {
      console.error('Error in ContactMessages listener:', error);
    });
    return unsub;
  }, [authLoading, isStaff]);

  const handleRespond = async (id: string) => {
    try {
      await updateDoc(doc(db, 'contact_messages', id), {
        response: responses[id] || '',
        status: 'replied'
      });
      toast.success('Response saved');
    } catch (e) {
      toast.error('Failed to save response');
    }
  };

  if (loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>;

  return (
    <Card className="p-6 space-y-4">
      <h3 className="font-bold text-slate-950 text-xl">Inbox</h3>
      <div className="space-y-4">
        {messages.map((msg) => (
          <div key={msg.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <div className="flex justify-between items-start">
              <span className="font-bold text-sm">{msg.name} ({msg.email})</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${msg.status === 'unread' ? 'bg-blue-100 text-blue-800' : 'bg-slate-200 text-slate-600'}`}>{msg.status}</span>
            </div>
            <p className="text-sm text-slate-600 font-bold">{msg.subject}</p>
            <p className="text-sm text-slate-700 bg-white p-2 rounded">{msg.message}</p>
            <textarea
              className="w-full p-2 text-sm rounded-lg border border-slate-300"
              placeholder="Your response..."
              value={responses[msg.id] || msg.response || ''}
              onChange={(e) => setResponses({ ...responses, [msg.id]: e.target.value })}
            />
            <Button size="sm" onClick={() => handleRespond(msg.id)} disabled={msg.status === 'replied' && responses[msg.id] === msg.response}>
              <Mail size={14} className="mr-1" /> {msg.status === 'replied' ? 'Update Response' : 'Reply'}
            </Button>
          </div>
        ))}
      </div>
    </Card>
  );
};
