import React, { useState, useEffect } from 'react';
import { ShieldCheck, Loader2, Plus, X, Heart, Users, Target, History, Image as ImageIcon } from 'lucide-react';
import { doc, getDoc, onSnapshot, setDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { SystemConfig, AboutPageConfig, License } from '../../types';
import { Button, Card } from '../../components/ui';
import { useAuth } from '../../App';

export const AboutPageEditor = () => {
  const { isStaff, isAdmin, loading: authLoading } = useAuth();
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isStaff && !isAdmin) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    const fetchConfig = async () => {
      try {
        const snap = await getDoc(doc(db, 'config', 'settings'));
        if (isMounted && snap.exists()) {
          setConfig(snap.data() as SystemConfig);
        }
      } catch (error) {
        console.error('Error in AboutPageEditor config fetch:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    fetchConfig();
    return () => { isMounted = false; };
  }, [authLoading, isStaff, isAdmin]);

  const handleSave = async () => {
    if (!config) return;
    setIsSaving(true);
    try {
      await setDoc(doc(db, 'config', 'settings'), config);
    } catch (e) {
      console.error(e);
    } finally {
      setIsSaving(false);
    }
  };

  const addItem = (field: keyof SystemConfig, initialValue: any) => {
    if (!config) return;
    const currentList = (config[field] as any[]) || [];
    setConfig({ ...config, [field]: [...currentList, initialValue] });
  };

  const updateItem = (field: keyof SystemConfig, index: number, subField: string, value: any) => {
    if (!config) return;
    const list = [...((config[field] as any[]) || [])];
    list[index] = { ...list[index], [subField]: value };
    setConfig({ ...config, [field]: list });
  };

  const removeItem = (field: keyof SystemConfig, index: number) => {
    if (!config) return;
    const list = [...((config[field] as any[]) || [])];
    list.splice(index, 1);
    setConfig({ ...config, [field]: list });
  };

  const updateAboutField = (field: keyof AboutPageConfig, value: any) => {
    if (!config) return;
    setConfig({
      ...config,
      aboutPage: {
        ...(config.aboutPage || {}),
        [field]: value
      }
    });
  };

  const addLicense = () => {
    if (!config) return;
    const about = config.aboutPage || {};
    const licenses = [...(about.licenses || [])];
    licenses.push({ issuingOrgan: '', subject: '', imageUrl: '', uniqueNumber: '' });
    updateAboutField('licenses', licenses);
  };

  const updateLicense = (index: number, key: keyof License, value: string) => {
    if (!config) return;
    const about = config.aboutPage || {};
    const licenses = [...(about.licenses || [])];
    licenses[index] = { ...licenses[index], [key]: value };
    updateAboutField('licenses', licenses);
  };

  const removeLicense = (index: number) => {
    if (!config) return;
    const about = config.aboutPage || {};
    const licenses = [...(about.licenses || [])];
    licenses.splice(index, 1);
    updateAboutField('licenses', licenses);
  };

  if (authLoading || loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>;
  if (!isStaff && !isAdmin) return <div className="p-8 text-center text-red-600 font-bold">Access Denied</div>;
  if (!config) return null;

  const about = config.aboutPage || {};

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <header className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-slate-950 tracking-tight">Full Page Content Editor</h1>
          <p className="text-slate-500 text-sm font-medium">Control every text and image on your About page.</p>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2 px-8 rounded-xl shadow-lg shadow-blue-500/20">
          {isSaving ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
          Publish All Changes
        </Button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Section 1: Hero & Story */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 text-blue-600">
            <ImageIcon size={24} strokeWidth={2.5} />
            <h3 className="font-black text-slate-950 text-lg uppercase tracking-tight">Hero & Global Story</h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Story Title</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-100 bg-slate-50 outline-none font-bold text-sm"
                  value={about.storyTitle || ''}
                  placeholder="e.g. Building Digital Trust"
                  onChange={(e) => updateAboutField('storyTitle', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Story Image URL</label>
                <input 
                  className="w-full p-3 rounded-xl border border-slate-100 bg-slate-50 outline-none font-medium text-xs"
                  value={about.storyImage || ''}
                  placeholder="Image URL referenced in the Story section"
                  onChange={(e) => updateAboutField('storyImage', e.target.value)}
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Our Story (History Description)</label>
              <textarea 
                className="w-full p-4 rounded-2xl border border-slate-100 bg-slate-50 outline-none min-h-[160px] text-sm leading-relaxed"
                value={about.storyDescription || config.history || ''}
                placeholder="Full history text..."
                onChange={(e) => updateAboutField('storyDescription', e.target.value)}
              />
            </div>
          </div>
        </Card>

        {/* Section 2: Regulatory & Licensing */}
        <Card className="p-8 space-y-6 lg:col-span-2">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 text-emerald-600">
              <ShieldCheck size={24} strokeWidth={2.5} />
              <h3 className="font-black text-slate-950 text-lg uppercase tracking-tight">Regulated Licenses</h3>
            </div>
            <Button variant="outline" size="sm" onClick={addLicense} className="rounded-xl font-bold h-8 px-3 text-[10px] uppercase">
              <Plus size={14} className="mr-1" /> Add License
            </Button>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Section Badge</label>
                <input className="w-full p-2.5 rounded-xl border border-slate-100 bg-slate-50 outline-none font-bold" value={about.regulatoryBadge || ''} onChange={(e) => updateAboutField('regulatoryBadge', e.target.value)} />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Section Title</label>
                <input className="w-full p-2.5 rounded-xl border border-slate-100 bg-slate-50 outline-none font-bold" value={about.regulatoryTitle || ''} onChange={(e) => updateAboutField('regulatoryTitle', e.target.value)} />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {(about.licenses || []).map((lic, idx) => (
              <div key={idx} className="p-6 rounded-3xl bg-slate-50 border border-slate-200 space-y-4 relative group hover:bg-white hover:shadow-xl transition-all duration-300">
                <button 
                  onClick={() => removeLicense(idx)}
                  className="absolute -top-3 -right-3 p-2 bg-red-500 text-white rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <X size={14} />
                </button>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Licensing Organ</label>
                    <input className="w-full p-2.5 rounded-xl bg-white border border-slate-100 outline-none text-xs font-bold" value={lic.issuingOrgan} onChange={(e) => updateLicense(idx, 'issuingOrgan', e.target.value)} placeholder="e.g. Federal Cooperative Agency" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Unique Number</label>
                    <input className="w-full p-2.5 rounded-xl bg-white border border-slate-100 outline-none text-xs font-bold font-mono" value={lic.uniqueNumber} onChange={(e) => updateLicense(idx, 'uniqueNumber', e.target.value)} placeholder="e.g. SACCO/ETH/001" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">About Subject (What is the license for?)</label>
                  <input className="w-full p-2.5 rounded-xl bg-white border border-slate-100 outline-none text-xs font-bold" value={lic.subject} onChange={(e) => updateLicense(idx, 'subject', e.target.value)} placeholder="e.g. National Financial Compliance Certificate" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Image URL</label>
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center">
                       {lic.imageUrl ? <img src={lic.imageUrl} className="w-full h-full object-contain" /> : <ImageIcon size={20} className="text-slate-300" />}
                    </div>
                    <input className="flex-1 p-2.5 rounded-xl bg-white border border-slate-100 outline-none text-[10px]" value={lic.imageUrl} onChange={(e) => updateLicense(idx, 'imageUrl', e.target.value)} placeholder="https://..." />
                  </div>
                </div>
              </div>
            ))}
            {(about.licenses || []).length === 0 && (
              <div className="py-12 border-2 border-dashed border-slate-100 rounded-3xl text-center">
                <p className="text-xs text-slate-400 font-medium italic">No licenses added yet. Click 'Add License' to start.</p>
              </div>
            )}
          </div>
        </Card>

        {/* Mission & Vision titles */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 text-brand-primary">
            <Target size={24} strokeWidth={2.5} />
            <h3 className="font-black text-slate-950 text-lg uppercase tracking-tight">Mission & Vision</h3>
          </div>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Mission Title</label>
                  <input className="w-full p-2 border-b font-bold outline-none" value={about.missionTitle || ''} onChange={(e) => updateAboutField('missionTitle', e.target.value)} />
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vision Title</label>
                  <input className="w-full p-2 border-b font-bold outline-none" value={about.visionTitle || ''} onChange={(e) => updateAboutField('visionTitle', e.target.value)} />
               </div>
            </div>
            <textarea 
              className="w-full p-3 rounded-xl bg-slate-50 outline-none min-h-[80px] text-xs"
              placeholder="Mission Description..."
              value={config.mission}
              onChange={(e) => setConfig({ ...config, mission: e.target.value })}
            />
            <textarea 
              className="w-full p-3 rounded-xl bg-slate-50 outline-none min-h-[80px] text-xs"
              placeholder="Vision Description..."
              value={config.vision}
              onChange={(e) => setConfig({ ...config, vision: e.target.value })}
            />
          </div>
        </Card>

        {/* Other Titles */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 text-orange-500">
            <Plus size={24} strokeWidth={2.5} />
            <h3 className="font-black text-slate-950 text-lg uppercase tracking-tight">Section Management</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Core Values Title', field: 'valuesTitle' },
              { label: 'Management Title', field: 'managementTitle' },
              { label: 'Board Title', field: 'boardTitle' },
              { label: 'Success Stories Title', field: 'testimonialsTitle' },
              { label: 'Org Structure Title', field: 'orgStructureTitle' },
            ].map((item) => (
              <div key={item.field} className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{item.label}</label>
                <input 
                  className="w-full p-2 rounded-lg bg-slate-50 outline-none border border-slate-100 text-xs font-bold"
                  value={(about as any)[item.field] || ''}
                  onChange={(e) => updateAboutField(item.field as any, e.target.value)}
                />
              </div>
            ))}
          </div>
        </Card>

        {/* Team Members */}
        <Card className="p-8 lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 text-green-500">
              <Users size={24} strokeWidth={2.5} />
              <h3 className="font-black text-slate-950 text-lg uppercase tracking-tight">Management Team</h3>
            </div>
            <Button variant="outline" size="sm" onClick={() => addItem('teamMembers', { name: '', role: '', img: '' })} className="gap-2 rounded-xl border-slate-200 font-bold">
              <Plus size={16} /> Add Member
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {(config.teamMembers || []).map((member, index) => (
              <div key={index} className="p-6 rounded-[24px] border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all relative group">
                <button 
                  onClick={() => removeItem('teamMembers', index)}
                  className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <X size={14} />
                </button>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-slate-100 overflow-hidden border border-slate-100">
                      {member.img ? (
                        <img src={member.img} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <ImageIcon size={20} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <input placeholder="Member Name" className="w-full p-2 rounded-lg border-none bg-slate-50 focus:bg-slate-100 outline-none text-sm font-bold" value={member.name} onChange={(e) => updateItem('teamMembers', index, 'name', e.target.value)} />
                      <input placeholder="Job Title / Role" className="w-full p-2 rounded-lg border-none bg-white focus:bg-slate-50 outline-none text-[11px] text-slate-500 font-bold uppercase tracking-wider" value={member.role} onChange={(e) => updateItem('teamMembers', index, 'role', e.target.value)} />
                    </div>
                  </div>
                  <input placeholder="Photo URL" className="w-full p-2 rounded-lg border border-slate-100 text-xs bg-slate-50" value={member.img} onChange={(e) => updateItem('teamMembers', index, 'img', e.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Board Members */}
        <Card className="p-8 lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 text-indigo-500">
              <Users size={24} strokeWidth={2.5} />
              <h3 className="font-black text-slate-950 text-lg uppercase tracking-tight">Board of Directors</h3>
            </div>
            <Button variant="outline" size="sm" onClick={() => addItem('boardMembers', { name: '', role: '', img: '' })} className="gap-2 rounded-xl border-slate-200 font-bold">
              <Plus size={16} /> Add Member
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {(config.boardMembers || []).map((member, index) => (
              <div key={index} className="p-6 rounded-[24px] border border-slate-100 bg-white shadow-sm hover:shadow-md transition-all relative group">
                <button 
                  onClick={() => removeItem('boardMembers', index)}
                  className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <X size={14} />
                </button>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 overflow-hidden border border-indigo-100">
                      {member.img ? (
                        <img src={member.img} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-indigo-300">
                          <ImageIcon size={20} />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <input placeholder="Member Name" className="w-full p-2 rounded-lg border-none bg-indigo-50/50 focus:bg-indigo-50 outline-none text-sm font-bold" value={member.name} onChange={(e) => updateItem('boardMembers', index, 'name', e.target.value)} />
                      <input placeholder="Job Title / Role" className="w-full p-2 rounded-lg border-none bg-white focus:bg-indigo-50/30 outline-none text-[11px] text-slate-500 font-bold uppercase tracking-wider" value={member.role} onChange={(e) => updateItem('boardMembers', index, 'role', e.target.value)} />
                    </div>
                  </div>
                  <input placeholder="Photo URL" className="w-full p-2 rounded-lg border border-slate-100 text-xs bg-slate-50" value={member.img} onChange={(e) => updateItem('boardMembers', index, 'img', e.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Testimonials */}
        <Card className="p-8 lg:col-span-2 space-y-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3 text-purple-500">
              <Heart size={24} strokeWidth={2.5} />
              <h3 className="font-black text-slate-950 text-lg uppercase tracking-tight">Success Stories</h3>
            </div>
            <Button variant="outline" size="sm" onClick={() => addItem('testimonials', { name: '', role: '', quote: '', img: '' })} className="gap-2 rounded-xl border-slate-200 font-bold">
              <Plus size={16} /> Add Story
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {(config.testimonials || []).map((testi, index) => (
              <div key={index} className="flex gap-6 p-6 rounded-[32px] border border-slate-100 bg-white shadow-sm relative group items-start">
                <button 
                  onClick={() => removeItem('testimonials', index)}
                  className="absolute -top-3 -right-3 bg-red-500 text-white p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <X size={14} />
                </button>
                <div className="w-24 h-24 shrink-0 rounded-[28px] bg-slate-100 overflow-hidden border-4 border-white shadow-sm">
                   {testi.img ? (
                    <img src={testi.img} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ImageIcon size={32} strokeWidth={1} />
                    </div>
                  )}
                </div>
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="Member Name" className="w-full p-2.5 rounded-xl bg-slate-50 text-sm font-bold border-none" value={testi.name} onChange={(e) => updateItem('testimonials', index, 'name', e.target.value)} />
                    <input placeholder="Occupation" className="w-full p-2.5 rounded-xl bg-slate-50 text-[11px] font-black uppercase tracking-wider text-slate-400 border-none" value={testi.role} onChange={(e) => updateItem('testimonials', index, 'role', e.target.value)} />
                  </div>
                  <textarea placeholder="Their success story or testimonial quote..." className="w-full p-4 rounded-2xl bg-slate-50 text-[13px] font-medium leading-relaxed resize-none border-none" rows={3} value={testi.quote} onChange={(e) => updateItem('testimonials', index, 'quote', e.target.value)} />
                  <input placeholder="Member Image URL" className="w-full p-2 rounded-lg border border-slate-50 text-[10px] bg-slate-50/50" value={testi.img} onChange={(e) => updateItem('testimonials', index, 'img', e.target.value)} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
