import React, { useState, useEffect } from 'react';
import { ShieldCheck, Loader2, Plus, X, Image as ImageIcon } from 'lucide-react';
import { doc, onSnapshot, setDoc, collection, deleteDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { uploadFile } from '../../lib/api';
import { BlogPost } from '../../types';
import { Button, Card } from '../../components/ui';
import { useAuth } from '../../App';
import { MarkdownEditor } from '../../components/MarkdownEditor';

export const BlogManagement = () => {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [editingBlog, setEditingBlog] = useState<BlogPost | null>(null);
  
  const { isStaff, isAdmin, profile, loading: authLoading } = useAuth();
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isStaff && !isAdmin) {
      setLoading(false);
      return;
    }

    const unsub = onSnapshot(collection(db, 'blogs'), (snap) => {
      const fetchedBlogs = snap.docs.map(d => ({ ...d.data(), id: d.id } as BlogPost));
      setBlogs(fetchedBlogs);
      setLoading(false);
    }, (error) => {
      console.error(error);
      setLoading(false);
    });

    return () => unsub();
  }, [authLoading, isStaff, isAdmin]);

  const handleSave = async () => {
    if (!editingBlog) return;
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'blogs', editingBlog.id), editingBlog);
      setEditingBlog(null);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const removeBlog = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      await deleteDoc(doc(db, 'blogs', id));
    }
  };

  const updateField = (field: string, value: any) => {
    if (!editingBlog) return;
    setEditingBlog({ ...editingBlog, [field]: value });
  };

  const addSubItem = (subField: 'media' | 'references', initialValue: any) => {
    if (!editingBlog) return;
    const list = [...(editingBlog[subField] as any[] || [])];
    setEditingBlog({ ...editingBlog, [subField]: [...list, initialValue] as any });
  };

  const updateSubItem = (subField: 'media' | 'references', subIndex: number, key: string, value: any) => {
    if (!editingBlog) return;
    const list = [...(editingBlog[subField] as any[] || [])];
    list[subIndex] = { ...list[subIndex], [key]: value };
    setEditingBlog({ ...editingBlog, [subField]: list as any });
  };

  const removeSubItem = (subField: 'media' | 'references', subIndex: number) => {
    if (!editingBlog) return;
    const list = [...(editingBlog[subField] as any[] || [])];
    list.splice(subIndex, 1);
    setEditingBlog({ ...editingBlog, [subField]: list as any });
  };

  if (authLoading || loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>;
  if (!isStaff && !isAdmin) return <div className="p-8 text-center text-red-600 font-bold">Access Denied</div>;

  return (
    <div className="space-y-6">
      <header className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-950 tracking-tight">Blog Management</h1>
          <p className="text-slate-500 text-sm">Create and edit articles for your members.</p>
        </div>
        {editingBlog && (
          <Button onClick={handleSave} disabled={isSaving} className="gap-2 px-8">
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
            Save Post
          </Button>
        )}
      </header>

      <Card className="p-6">
        {!editingBlog ? (
          <>
            <div className="flex justify-end mb-6">
              <Button onClick={() => {
                const newPost: BlogPost = { 
                  id: String(Date.now()), 
                  title: 'New Post', 
                  excerpt: '', 
                  content: '', 
                  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }), 
                  category: 'Financial Literacy', 
                  image: '',
                  authorId: profile?.uid || '',
                  authorName: profile?.displayName || 'Amarach Staff',
                  authorImage: profile?.photoURL || '',
                  authorEmail: profile?.email || '',
                  media: [],
                  references: []
                };
                setEditingBlog(newPost);
              }} className="gap-2">
                <Plus size={18} /> Create New Post
              </Button>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] tracking-widest">
                  <tr>
                    <th className="px-6 py-4">Title</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {blogs.map((blog) => (
                    <tr key={blog.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 font-bold text-slate-950 truncate max-w-[300px]">{blog.title || 'Untitled Post'}</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] font-bold uppercase tracking-wider">
                          {blog.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-slate-500 font-medium">{blog.date}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        <Button variant="outline" size="sm" onClick={() => setEditingBlog(blog)} className="rounded-xl">
                          Edit
                        </Button>
                        <Button variant="outline" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50 border-red-100 rounded-xl" onClick={() => removeBlog(blog.id)}>
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                  {blogs.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-6 py-20 text-center">
                        <div className="flex flex-col items-center gap-4 text-slate-400">
                           <ImageIcon size={48} strokeWidth={1} />
                           <p className="font-medium">No blog posts found. Create your first article today.</p>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between pb-6 border-b border-slate-100">
              <div className="flex items-center gap-4">
                <Button variant="outline" size="sm" onClick={() => setEditingBlog(null)} className="rounded-xl">
                  ← Back to List
                </Button>
                <div>
                  <h3 className="font-black text-slate-950 text-xl">Editing: {editingBlog.title || 'Untitled'}</h3>
                  <p className="text-xs text-slate-500 font-medium">Use the visual editor to build your content.</p>
                </div>
              </div>
            </div>
            
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">English Title</label>
                  <input placeholder="Post Title" className="w-full p-4 rounded-2xl border border-slate-200 text-lg font-bold bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 outline-none transition-all" value={editingBlog.title} onChange={(e) => updateField('title', e.target.value)} />
                </div>
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Amharic Title (Optional)</label>
                  <input placeholder="ርዕስ በአማርኛ" className="w-full p-4 rounded-2xl border border-slate-200 text-lg font-bold bg-slate-50 focus:bg-white focus:ring-4 focus:ring-blue-500/5 outline-none transition-all" value={editingBlog.titleAm || ''} onChange={(e) => updateField('titleAm', e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Category</label>
                  <input placeholder="e.g. Financial Literacy" className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white outline-none transition-all font-bold" value={editingBlog.category} onChange={(e) => updateField('category', e.target.value)} />
                </div>
                <div className="space-y-4">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Publication Date</label>
                  <input placeholder="Date" className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white outline-none transition-all font-bold" value={editingBlog.date} onChange={(e) => updateField('date', e.target.value)} />
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Excerpt (Hero Summary)</label>
                <textarea placeholder="Brief summary for list view..." className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 focus:bg-white outline-none transition-all font-medium resize-none" rows={3} value={editingBlog.excerpt} onChange={(e) => updateField('excerpt', e.target.value)} />
              </div>

              <div className="p-8 bg-slate-50 border border-slate-100 rounded-[32px] space-y-6">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">Main Feature Image</label>
                <div className="flex flex-col md:flex-row gap-8 items-start">
                  <div className="w-full md:w-80 shrink-0">
                    {editingBlog.image ? (
                      <div className="aspect-video rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-slate-100 relative group">
                        <img src={editingBlog.image} alt="Hero preview" className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-700" onError={(e) => (e.currentTarget.src = 'https://archive.org/download/placeholder-image/placeholder-image.jpg')} />
                        <button onClick={() => updateField('image', '')} className="absolute top-2 right-2 p-2 bg-white/90 backdrop-blur rounded-full text-red-500 shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                          <X size={16} />
                        </button>
                      </div>
                    ) : (
                      <div className="aspect-video rounded-3xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-300 bg-white shadow-sm">
                        <ImageIcon size={40} className="mb-2" strokeWidth={1} />
                        <span className="text-[10px] font-black uppercase tracking-widest">No Image Asset</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-4">
                    <p className="text-xs text-slate-400 font-medium leading-relaxed">Provide a direct image URL or upload a physical file.</p>
                    <div className="flex items-center gap-3">
                      <input 
                        type="text"
                        placeholder="https://images.unsplash.com/your-image..." 
                        className="flex-1 p-4 rounded-xl border border-slate-200 bg-white shadow-sm focus:ring-4 focus:ring-blue-500/5 outline-none transition-all text-sm font-medium" 
                        value={editingBlog.image} 
                        onChange={(e) => updateField('image', e.target.value)} 
                      />
                      <div className="relative shrink-0">
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              try {
                                const url = await uploadFile(file, 'blog');
                                updateField('image', url);
                              } catch (err) {
                                console.error('Failed to upload image', err);
                                alert('Failed to upload image');
                              }
                            }
                          }}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                          title="Upload Image"
                        />
                        <Button type="button" variant="outline" className="bg-white hover:bg-slate-50 text-slate-700 border-slate-200">
                          Upload File
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-8 bg-white border border-slate-200 rounded-[32px] space-y-6 shadow-sm">
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h4 className="font-black text-slate-950 text-sm uppercase tracking-tight">Author Information</h4>
                    <p className="text-[10px] text-slate-500 font-medium">These details appear on the public blog post.</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Full Name</label>
                    <input 
                      placeholder="Author's Full Name" 
                      className="w-full p-3.5 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white outline-none transition-all font-bold text-sm" 
                      value={editingBlog.authorName || ''} 
                      onChange={(e) => updateField('authorName', e.target.value)} 
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Email Address</label>
                    <input 
                      placeholder="Author's Email" 
                      className="w-full p-3.5 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white outline-none transition-all font-bold text-sm" 
                      value={editingBlog.authorEmail || ''} 
                      onChange={(e) => updateField('authorEmail', e.target.value)} 
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Profile Image URL</label>
                    <input 
                      placeholder="https://..." 
                      className="w-full p-3.5 rounded-xl border border-slate-100 bg-slate-50 focus:bg-white outline-none transition-all font-bold text-sm" 
                      value={editingBlog.authorImage || ''} 
                      onChange={(e) => updateField('authorImage', e.target.value)} 
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4 flex flex-col min-h-[700px]">
                <label className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center justify-between">
                  <span>Article Content</span>
                  <span className="font-bold normal-case text-[10px] text-brand-primary">Markdown supported</span>
                </label>
                <div className="flex-1 rounded-[32px] overflow-hidden border border-slate-100 shadow-inner bg-slate-50/50">
                  <MarkdownEditor 
                    value={editingBlog.content} 
                    onChange={(val) => updateField('content', val)} 
                  />
                </div>
              </div>

              {/* Media & References */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-8 border-t border-slate-100">
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-black text-slate-950 uppercase tracking-tight">Gallery Media</label>
                    <Button variant="outline" size="sm" className="h-8 rounded-xl px-3 text-[10px] uppercase font-black" onClick={() => addSubItem('media', { type: 'image', url: '', caption: '' })}>
                      <Plus size={14} className="mr-1" /> Add Media
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {(editingBlog.media || []).map((m, mIdx) => (
                      <div key={mIdx} className="bg-white border border-slate-100 p-4 rounded-2xl shadow-sm relative group">
                        <div className="flex flex-col gap-4">
                          <select className="p-2.5 rounded-xl border border-slate-100 text-xs font-bold uppercase tracking-wider bg-slate-50" value={m.type} onChange={(e) => updateSubItem('media', mIdx, 'type', e.target.value as 'image' | 'video')}>
                            <option value="image">Image</option>
                            <option value="video">YouTube</option>
                          </select>
                          <input placeholder="Source URL" className="p-2.5 rounded-xl border border-slate-100 text-xs bg-slate-50 font-medium" value={m.url} onChange={(e) => updateSubItem('media', mIdx, 'url', e.target.value)} />
                          <input placeholder="Caption" className="p-2.5 rounded-xl border border-slate-100 text-xs bg-slate-50" value={m.caption || ''} onChange={(e) => updateSubItem('media', mIdx, 'caption', e.target.value)} />
                        </div>
                        <button onClick={() => removeSubItem('media', mIdx)} className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <label className="text-sm font-black text-slate-950 uppercase tracking-tight">References</label>
                    <Button variant="outline" size="sm" className="h-8 rounded-xl px-3 text-[10px] uppercase font-black" onClick={() => addSubItem('references', { title: '', url: '' })}>
                      <Plus size={14} className="mr-1" /> Add Ref
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {(editingBlog.references || []).map((ref, rIdx) => (
                      <div key={rIdx} className="flex gap-2 relative bg-white border border-slate-100 p-4 rounded-2xl shadow-sm items-center">
                        <input placeholder="Title" className="flex-1 p-2.5 rounded-xl border border-slate-50 bg-slate-50 text-xs font-bold" value={ref.title} onChange={(e) => updateSubItem('references', rIdx, 'title', e.target.value)} />
                        <input placeholder="URL" className="flex-1 p-2.5 rounded-xl border border-slate-50 bg-slate-50 text-xs" value={ref.url} onChange={(e) => updateSubItem('references', rIdx, 'url', e.target.value)} />
                        <button onClick={() => removeSubItem('references', rIdx)} className="p-2 text-red-400 hover:text-red-500 bg-red-50 rounded-lg">
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};
