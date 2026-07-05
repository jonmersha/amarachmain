import React, { useState, useEffect } from 'react';
import ReactQuill from 'react-quill-new';
import 'react-quill-new/dist/quill.snow.css';
import { db } from '../../lib/db';
import { collection, query, orderBy, onSnapshot, doc, setDoc, deleteDoc, updateDoc, addDoc, serverTimestamp } from '../../lib/db';
import { Plus, Edit, Trash2, Save, X, Eye } from 'lucide-react';
import { Button } from '../../components/ui';
import { NewsUpdate } from '../../types';
import { format } from 'date-fns';

export const NewsManagement = () => {
  const [updates, setUpdates] = useState<NewsUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<NewsUpdate>>({
    title: '',
    content: '',
    imageUrl: '',
    type: 'news',
    status: 'draft',
    targetAudience: 'all'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'news_updates'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const items: NewsUpdate[] = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() } as NewsUpdate));
      setUpdates(items);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching news_updates: ", error);
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleSave = async () => {
    if (!formData.title || !formData.content) return;
    setIsSubmitting(true);
    try {
      if (editingId && editingId !== 'new') {
        await updateDoc(doc(db, 'news_updates', editingId), {
          ...formData,
        });
      } else {
        await addDoc(collection(db, 'news_updates'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      }
      setEditingId(null);
      setFormData({
        title: '',
        content: '',
        type: 'news',
        status: 'draft',
        targetAudience: 'all'
      });
    } catch (e) {
      console.error("Error saving update", e);
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this news/update?")) {
      try {
        await deleteDoc(doc(db, 'news_updates', id));
      } catch (e) {
        console.error("Error deleting update", e);
      }
    }
  };

  const startEdit = (item: NewsUpdate) => {
    setEditingId(item.id!);
    setFormData(item);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '',
      content: '',
      type: 'news',
      status: 'draft',
      targetAudience: 'all'
    });
  };

  return (
    <div className="space-y-8 bg-white p-6 rounded-2xl border border-slate-200">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">News & Updates</h2>
          <p className="text-slate-500">Manage notifications, news, and platform updates</p>
        </div>
        {!editingId && (
          <Button onClick={() => setEditingId('new')} className="gap-2 bg-brand-primary hover:bg-brand-secondary text-white">
            <Plus size={18} /> Add New Update
          </Button>
        )}
      </div>

      {editingId && (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-4">
          <h3 className="font-bold text-lg">{editingId === 'new' ? 'Create Update' : 'Edit Update'}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Title</label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="E.g., System Maintenance Scheduled"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Cover Image / YouTube Video URL (Optional)</label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.imageUrl || ''}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                placeholder="https://example.com/image.jpg or https://youtube.com/watch?v=..."
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              >
                <option value="news">News</option>
                <option value="update">Platform Update</option>
                <option value="notification">Notification</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Target Audience</label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value as any })}
              >
                <option value="all">Everyone</option>
                <option value="members">Verified Members Only</option>
                <option value="staff">Staff Only</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Status</label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Content / Message</label>
            <ReactQuill 
              theme="snow" 
              value={formData.content} 
              onChange={(value) => setFormData({ ...formData, content: value })} 
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
                  [{ 'font': [] }, { 'size': [] }],
                  ['bold', 'italic', 'underline', 'strike'],
                  [{ 'color': [] }, { 'background': [] }],
                  [{ 'script': 'sub'}, { 'script': 'super' }],
                  [{ 'align': [] }],
                  [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                  [{ 'indent': '-1'}, { 'indent': '+1' }],
                  ['link', 'image', 'video'],
                  ['blockquote', 'code-block'],
                  ['clean']
                ]
              }}
              className="bg-white rounded-lg overflow-hidden border border-slate-300 [&_.ql-toolbar]:border-x-0 [&_.ql-toolbar]:border-t-0 [&_.ql-toolbar]:bg-slate-50 [&_.ql-container]:border-0 [&_.ql-container]:text-base [&_.ql-editor]:min-h-[300px] [&_.ql-editor]:prose [&_.ql-editor]:max-w-none"
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button onClick={handleSave} disabled={isSubmitting} className="border-none gap-2 bg-brand-primary hover:bg-brand-secondary text-white">
              <Save size={18} /> {isSubmitting ? 'Saving...' : 'Save Update'}
            </Button>
            <Button variant="outline" onClick={cancelEdit} className="gap-2">
              <X size={18} /> Cancel
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading updates...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Title</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Type</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Status</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Date</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {updates.map(item => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4 font-medium">{item.title}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-slate-100 rounded-full text-xs font-medium uppercase tracking-wider text-slate-600">
                      {item.type}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${item.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-slate-500">
                    {(() => {
                      try {
                        if (!item.createdAt) return 'Just now';
                        if (typeof item.createdAt.toDate === 'function') return format(item.createdAt.toDate(), 'MMM d, yyyy');
                        if (item.createdAt.seconds) return format(new Date(item.createdAt.seconds * 1000), 'MMM d, yyyy');
                        return format(new Date(item.createdAt), 'MMM d, yyyy');
                      } catch (e) {
                        return 'Just now';
                      }
                    })()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => startEdit(item)}>
                        <Edit size={16} />
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(item.id!)}>
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {updates.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">No news or updates found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
