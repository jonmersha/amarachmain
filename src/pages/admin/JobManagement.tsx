import { useState, useEffect } from 'react';
import { db } from '../../lib/db';
import { collection, query, orderBy, onSnapshot, doc, deleteDoc, updateDoc, addDoc, serverTimestamp } from '../../lib/db';
import { Plus, Edit, Trash2, Save, X, Briefcase } from 'lucide-react';
import { Button } from '../../components/ui';
import { JobPosting } from '../../types';
import { format } from 'date-fns';
import { MarkdownEditor } from '../../components/MarkdownEditor';

export const JobManagement = () => {
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<JobPosting>>({
    title: '',
    department: '',
    location: '',
    type: 'full-time',
    description: '',
    status: 'open'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'jobs'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const items: JobPosting[] = [];
      snap.forEach(doc => items.push({ id: doc.id, ...doc.data() } as JobPosting));
      setJobs(items);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching jobs: ", error);
      setLoading(false);
    });
    return unsub;
  }, []);

  const handleSave = async () => {
    if (!formData.title || !formData.description) return;
    setIsSubmitting(true);
    try {
      if (editingId && editingId !== 'new') {
        await updateDoc(doc(db, 'jobs', editingId), {
          ...formData,
        });
      } else {
        await addDoc(collection(db, 'jobs'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      }
      setEditingId(null);
      setFormData({
        title: '',
        department: '',
        location: '',
        type: 'full-time',
        description: '',
        status: 'open'
      });
    } catch (e) {
      console.error("Error saving job", e);
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this job posting?")) {
      try {
        await deleteDoc(doc(db, 'jobs', id));
      } catch (e) {
        console.error("Error deleting job", e);
      }
    }
  };

  const startEdit = (item: JobPosting) => {
    setEditingId(item.id!);
    setFormData(item);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '',
      department: '',
      location: '',
      type: 'full-time',
      description: '',
      status: 'open'
    });
  };

  return (
    <div className="space-y-8 bg-white p-6 rounded-2xl border border-slate-200">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Job Postings</h2>
          <p className="text-slate-500">Manage career opportunities</p>
        </div>
        {!editingId && (
          <Button onClick={() => setEditingId('new')} className="gap-2 bg-brand-primary hover:bg-brand-secondary text-white">
            <Plus size={18} /> Post New Job
          </Button>
        )}
      </div>

      {editingId && (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-6">
          <h3 className="font-bold text-lg">{editingId === 'new' ? 'Create Job Posting' : 'Edit Job Posting'}</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Job Title</label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="E.g., Senior Software Engineer"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Department</label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="E.g., Engineering"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Location</label>
              <input
                type="text"
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                placeholder="E.g., Remote / Addis Ababa"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Employment Type</label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Status</label>
              <select
                className="w-full px-4 py-2 bg-white border border-slate-300 rounded-lg"
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
              >
                <option value="open">Open (Visible on Careers Page)</option>
                <option value="closed">Closed (Hidden)</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Job Description</label>
            <MarkdownEditor
              value={formData.description || ''}
              onChange={(value) => setFormData({ ...formData, description: value })}
              placeholder="Enter job description, requirements, and benefits..."
            />
          </div>

          <div className="flex gap-4 pt-4">
            <Button onClick={handleSave} disabled={isSubmitting} className="border-none gap-2 bg-brand-primary hover:bg-brand-secondary text-white">
              <Save size={18} /> {isSubmitting ? 'Saving...' : 'Save Job'}
            </Button>
            <Button variant="outline" onClick={cancelEdit} className="gap-2">
              <X size={18} /> Cancel
            </Button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="text-center py-8">Loading jobs...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Role</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Department</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Type</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase">Status</th>
                <th className="py-3 px-4 text-sm font-bold text-slate-500 uppercase text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(item => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-slate-900">{item.title}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Briefcase size={12} /> {item.location}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-600">{item.department}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-1 bg-slate-100 rounded-full text-xs font-medium uppercase tracking-wider text-slate-600">
                      {item.type.replace('-', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${item.status === 'open' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-700'}`}>
                      {item.status}
                    </span>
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
              {jobs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">No job postings found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
