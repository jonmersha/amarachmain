import React, { useState, useEffect } from 'react';
import { Loader2, User, Bot, Search } from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from '../../lib/db';
import { db } from '../../lib/db';
import { useAuth } from '../../App';
import { Card } from '../../components/ui';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: any;
}

interface ChatSession {
  id: string;
  userId: string;
  messages: ChatMessage[];
  updatedAt: any;
}

export const AiChatHistory = () => {
  const { isStaff, loading: authLoading } = useAuth();
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!isStaff) {
      setLoading(false);
      return;
    }
    const q = query(collection(db, 'chat_sessions'), orderBy('updatedAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatSession));
      setSessions(data);
      setLoading(false);
    }, (error) => {
      console.error('Error in AiChatHistory listener:', error);
    });
    return unsub;
  }, [authLoading, isStaff]);

  if (loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>;

  return (
    <Card className="p-6 space-y-4">
      <h3 className="font-bold text-slate-950 text-xl">AI Chat History</h3>
      <div className="space-y-4">
        {sessions.map((session) => (
          <div key={session.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2">
            <p className="text-xs font-bold text-slate-500">User ID: {session.userId}</p>
            <div className="max-h-60 overflow-y-auto space-y-2 bg-white p-2 rounded">
              {session.messages.map((msg, i) => (
                <div key={i} className={`flex gap-2 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                  <div className={`p-2 rounded-lg text-sm max-w-[80%] ${msg.role === 'user' ? 'bg-blue-100' : 'bg-slate-100'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};
