import React, { useState, useEffect } from 'react';
import { queryDocs } from '../../lib/api';
import { Bell, FileText, Settings, Megaphone } from 'lucide-react';
import { useAuth } from '../../App';
import { NewsUpdate } from '../../types';
import { format } from 'date-fns';
import { Card } from '../../components/ui';

export const NewsUpdates = () => {
  const { profile, isStaff, isMember } = useAuth();
  const [updates, setUpdates] = useState<NewsUpdate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        // Fetch data using the local API
        const data = await queryDocs('news', [
          { type: 'orderBy', field: 'createdAt', direction: 'desc' }
        ]);

        // Filter based on status and target audience
        const filtered = data.filter((item: any) => {
          if (item.status !== 'published') return false;
          if (item.targetAudience === 'all') return true;
          if (item.targetAudience === 'staff' && isStaff) return true;
          if (item.targetAudience === 'members' && isMember) return true;
          return false;
        });

        setUpdates(filtered);
        setLoading(false);
      } catch (error) {
        console.error(error);
        setLoading(false);
      }
    }
    fetchData();
  }, [isStaff, isMember]);

  const getIcon = (type: string) => {
    switch (type) {
      case 'notification': return <Bell className="text-amber-500" size={24} />;
      case 'news': return <FileText className="text-blue-500" size={24} />;
      case 'update': return <Settings className="text-emerald-500" size={24} />;
      default: return <Megaphone className="text-brand-primary" size={24} />;
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading updates...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
          <Megaphone size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">News & Updates</h1>
          <p className="text-slate-500">Stay informed about the latest platform news and changes</p>
        </div>
      </div>

      {updates.length === 0 ? (
        <Card className="text-center py-16">
          <div className="mx-auto w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-4">
            <Bell size={32} />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-1">No updates right now</h3>
          <p className="text-slate-500">We'll let you know when there's news to share.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {updates.map(update => (
            <Card key={update.id} className="p-6 transition-all hover:shadow-md border-l-4" style={{
              borderLeftColor: update.type === 'notification' ? '#fbbf24' : update.type === 'update' ? '#10b981' : '#3b82f6'
            }}>
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-50 rounded-xl shrink-0">
                  {getIcon(update.type)}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-lg font-bold text-slate-900">{update.title}</h3>
                    <span className="text-xs font-medium text-slate-500 whitespace-nowrap">
                      {update.createdAt ? format(new Date(update.createdAt.seconds * 1000), 'MMMM d, yyyy') : 'Just now'}
                    </span>
                  </div>
                  <div className="inline-block px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-medium uppercase tracking-wider text-slate-600 mb-2">
                    {update.type}
                  </div>
                  <p className="text-slate-600 whitespace-pre-wrap leading-relaxed">
                    {update.content}
                  </p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
