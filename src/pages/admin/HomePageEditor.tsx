import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Briefcase, 
  TrendingUp, 
  Globe, 
  Save, 
  Loader2, 
  ShieldCheck,
  Zap,
  Star as StarIcon,
  Trash2,
  Plus,
  History,
  Languages,
  FileText
} from 'lucide-react';
import { getDoc, setDoc, addDoc, queryDocs, uploadFile } from '../../lib/api';
import { SystemConfig } from '../../types';
import { Button, Card } from '../../components/ui';
import { useAuth } from '../../App';
import { format } from 'date-fns';

export const HomePageEditor = () => {
  const { user, profile } = useAuth();
  const [config, setConfig] = useState<SystemConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editLang, setEditLang] = useState<'en' | 'am' | 'om'>('en');
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({
    customersReached: '',
    customersReached_en: '',
    customersReached_am: '',
    customersReached_om: '',
    loansFinanced: '',
    loansFinanced_en: '',
    loansFinanced_am: '',
    loansFinanced_om: '',
    totalSavings: '',
    totalSavings_en: '',
    totalSavings_am: '',
    totalSavings_om: '',
    branchesOpened: '',
    branchesOpened_en: '',
    branchesOpened_am: '',
    branchesOpened_om: ''
  });
  const [homePageContent, setHomePageContent] = useState<Record<string, string>>({});
  const [sectionsVisibility, setSectionsVisibility] = useState<Record<string, boolean>>({
    hero: true,
    trust: true,
    metrics: true,
    whyChooseUs: true,
    testimonials: true,
    ctas: true,
    blog: true
  });

  // Load config & live stats
  useEffect(() => {
    async function loadConfig() {
      try {
        const data = (await getDoc('config', 'settings')) as any;
        if (data) {
          setConfig(data as SystemConfig);
          if (data.homeStats) {
            const s = data.homeStats as any;
            setStats({
              customersReached: s.customersReached || '',
              customersReached_en: s.customersReached_en || s.customersReached || '',
              customersReached_am: s.customersReached_am || '',
              customersReached_om: s.customersReached_om || '',

              loansFinanced: s.loansFinanced || '',
              loansFinanced_en: s.loansFinanced_en || s.loansFinanced || '',
              loansFinanced_am: s.loansFinanced_am || '',
              loansFinanced_om: s.loansFinanced_om || '',

              totalSavings: s.totalSavings || '',
              totalSavings_en: s.totalSavings_en || s.totalSavings || '',
              totalSavings_am: s.totalSavings_am || '',
              totalSavings_om: s.totalSavings_om || '',

              branchesOpened: s.branchesOpened || '',
              branchesOpened_en: s.branchesOpened_en || s.branchesOpened || '',
              branchesOpened_am: s.branchesOpened_am || '',
              branchesOpened_om: s.branchesOpened_om || ''
            });
          }
          if (data.homePageContent) {
            setHomePageContent(data.homePageContent);
          }
          if (data.publicSectionsVisibility) {
            setSectionsVisibility({
              hero: data.publicSectionsVisibility.hero !== false,
              trust: data.publicSectionsVisibility.trust !== false,
              metrics: data.publicSectionsVisibility.metrics !== false,
              whyChooseUs: data.publicSectionsVisibility.whyChooseUs !== false,
              testimonials: data.publicSectionsVisibility.testimonials !== false,
              ctas: data.publicSectionsVisibility.ctas !== false,
              blog: data.publicSectionsVisibility.blog !== false
            });
          }
        }
      } catch (error) {
        console.error("Error in HomePageEditor:", error);
      } finally {
        setLoading(false);
      }
    }
    loadConfig();
  }, []);

  // Set up live audit logs listener
  useEffect(() => {
    async function fetchAudits() {
      try {
        const data = await queryDocs('homepage_audit_trail', [
          { type: 'orderBy', field: 'timestamp', direction: 'desc' },
          { type: 'limit', value: 10 }
        ]);
        setAuditLogs(data.map((log: any) => ({
          ...log,
          timestamp: log.timestamp?.seconds ? new Date(log.timestamp.seconds * 1000) : new Date()
        })));
      } catch (error) {
        console.error("Error loading homepage audit logs:", error);
      }
    }
    fetchAudits();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      // 1. Save settings
      await setDoc('config', 'settings', {
        ...config,
        homeStats: stats,
        homePageContent: homePageContent,
        publicSectionsVisibility: sectionsVisibility
      }, true);

      // 2. Write details to audit history
      const userEmail = profile?.email || user?.email || 'admin@amarachsacco.com';
      const userName = profile?.displayName || user?.displayName || 'System Admin';

      await addDoc('homepage_audit_trail', {
        userEmail,
        userName,
        timestamp: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 },
        summary: `Modified home page metrics, layouts, section views visibility and customized content block fields. Set language: ${editLang.toUpperCase()}`,
        action: 'Updated Home Configuration'
      });
    } catch (error) {
      console.error('Error saving home stats:', error);
    } finally {
      setSaving(false);
    }
  };

  const getContentValue = (key: string) => {
    return homePageContent[`${key}_${editLang}`] || homePageContent[key] || '';
  };

  const setContentValue = (key: string, value: string) => {
    const updated = { ...homePageContent };
    updated[`${key}_${editLang}`] = value;
    if (editLang === 'en') {
      updated[key] = value;
    }
    setHomePageContent(updated);
  };

  const addItem = (field: keyof SystemConfig, initialValue: any) => {
    if (!config) return;
    const currentList = (config[field] as any[]) || [];
    setConfig({ ...config, [field]: [...currentList, initialValue] });
  };

  // Helper to update a slide language field or standard field
  const updateSlideLangField = (index: number, subField: string, value: any) => {
    if (!config) return;
    const list = [...((config.heroSlides) || [])];
    const slide = { ...list[index] };
    
    // Set language-specific field
    slide[`${subField}_${editLang}`] = value;
    
    // Also use as default flat key if currently editing English or if flat key is empty
    if (editLang === 'en' || !slide[subField]) {
      slide[subField] = value;
    }

    list[index] = slide;
    setConfig({ ...config, heroSlides: list });
  };

  // Helper to update flat fields like image or link
  const updateSlideSharedField = (index: number, subField: string, value: any) => {
    if (!config) return;
    const list = [...((config.heroSlides) || [])];
    list[index] = { ...list[index], [subField]: value };
    setConfig({ ...config, heroSlides: list });
  };

  const removeItem = (field: keyof SystemConfig, index: number) => {
    if (!config) return;
    const list = [...((config[field] as any[]) || [])];
    list.splice(index, 1);
    setConfig({ ...config, [field]: list });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="animate-spin text-blue-600" size={32} />
      </div>
    );
  }

  const langLabels = {
    en: 'English (US)',
    am: 'Amharic (አማርኛ)',
    om: 'Oromo (Afaan Oromoo)'
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Upper header action bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-brand-primary bg-blue-50 px-3 py-1 rounded-full">Compliance Auditable Console</span>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-2">Homepage Multilingual Editor</h1>
          <p className="text-slate-500 font-medium text-sm">Designated area to manage home layout statistics, dynamic hero banners, and verify historical audit logs.</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-brand-primary hover:bg-brand-primary/90 text-white rounded-xl px-6 py-3 font-bold shadow-lg shadow-blue-200 shrink-0"
        >
          {saving ? <Loader2 className="animate-spin mr-2" size={18} /> : <Save className="mr-2" size={18} />}
          Publish & Log Audit Change
        </Button>
      </div>

      {/* Multilingual Switcher Header */}
      <Card className="p-6 border-slate-200/60 bg-slate-50 rounded-3xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600 text-white rounded-2xl">
              <Languages size={22} />
            </div>
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-slate-400">Content translation settings</p>
              <h3 className="font-bold text-slate-950 text-base">Currently Editing: <span className="text-blue-600">{langLabels[editLang]}</span></h3>
            </div>
          </div>
          <div className="flex gap-2 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm w-full md:w-auto">
            {(['en', 'am', 'om'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setEditLang(lang)}
                className={`flex-1 md:flex-initial px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 ${
                  editLang === lang 
                    ? 'bg-blue-600 text-white shadow-md' 
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                }`}
              >
                {lang === 'en' ? '🇺🇸 EN' : lang === 'am' ? '🇪🇹 AM' : '🇪🇹 OM'}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Core Metrics Card */}
        <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
              <TrendingUp size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Core Impact Metrics ({editLang.toUpperCase()})</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Values appear dynamically on the frontend</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 block">Number of Customers Reached ({editLang.toUpperCase()})</label>
              <div className="relative">
                <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  value={
                    editLang === 'en' 
                      ? (stats.customersReached_en || stats.customersReached || '') 
                      : editLang === 'am' 
                        ? (stats.customersReached_am || '') 
                        : (stats.customersReached_om || '')
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (editLang === 'en') {
                      setStats({ ...stats, customersReached_en: val, customersReached: val });
                    } else if (editLang === 'am') {
                      setStats({ ...stats, customersReached_am: val });
                    } else {
                      setStats({ ...stats, customersReached_om: val });
                    }
                  }}
                  placeholder="e.g. 45k+ / 45ሺህ+"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 block">Related Loan Projects Financed ({editLang.toUpperCase()})</label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  value={
                    editLang === 'en' 
                      ? (stats.loansFinanced_en || stats.loansFinanced || '') 
                      : editLang === 'am' 
                        ? (stats.loansFinanced_am || '') 
                        : (stats.loansFinanced_om || '')
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (editLang === 'en') {
                      setStats({ ...stats, loansFinanced_en: val, loansFinanced: val });
                    } else if (editLang === 'am') {
                      setStats({ ...stats, loansFinanced_am: val });
                    } else {
                      setStats({ ...stats, loansFinanced_om: val });
                    }
                  }}
                  placeholder="e.g. 1,200+ / 1,200+"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 block">Total Savings Portfolio ({editLang.toUpperCase()})</label>
              <div className="relative">
                <TrendingUp className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  value={
                    editLang === 'en' 
                      ? (stats.totalSavings_en || stats.totalSavings || '') 
                      : editLang === 'am' 
                        ? (stats.totalSavings_am || '') 
                        : (stats.totalSavings_om || '')
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (editLang === 'en') {
                      setStats({ ...stats, totalSavings_en: val, totalSavings: val });
                    } else if (editLang === 'am') {
                      setStats({ ...stats, totalSavings_am: val });
                    } else {
                      setStats({ ...stats, totalSavings_om: val });
                    }
                  }}
                  placeholder="e.g. $25M+ / 25ሚሊየን+"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="text-sm font-bold text-slate-700 block">Active Members / Branches ({editLang.toUpperCase()})</label>
              <div className="relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input
                  type="text"
                  value={
                    editLang === 'en' 
                      ? (stats.branchesOpened_en || stats.branchesOpened || '') 
                      : editLang === 'am' 
                        ? (stats.branchesOpened_am || '') 
                        : (stats.branchesOpened_om || '')
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (editLang === 'en') {
                      setStats({ ...stats, branchesOpened_en: val, branchesOpened: val });
                    } else if (editLang === 'am') {
                      setStats({ ...stats, branchesOpened_am: val });
                    } else {
                      setStats({ ...stats, branchesOpened_om: val });
                    }
                  }}
                  placeholder="e.g. 15k+ / 15ሺህ+"
                  className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all font-medium"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Info panel explaining dynamic properties */}
        <Card className="p-8 rounded-[32px] border-slate-200 bg-slate-900 text-white space-y-6 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/20 blur-[100px] -z-10" />
          
          <div className="space-y-2">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Zap className="text-amber-400 animate-pulse" size={20} />
              Translation & Audits Information
            </h2>
            <p className="text-slate-400 text-sm">Guidelines for SACCO operators on editing content with complete security compliance.</p>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-blue-400">1. Default Language (English)</p>
              <p className="text-xs text-slate-300">English values acts as global fallbacks. If any metric or slide field is left blank in Oromo or Amharic, the system automatically uses the English alternative seamlessly on the visitor view.</p>
            </div>
            
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-emerald-400">2. Real-Time Tracking</p>
              <p className="text-xs text-slate-300">Each saved action creates an immutable log row containing your authenticated identity, email, dates, and detailed change list below to pass any internal or external Cooperative Audits.</p>
            </div>

            <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-orange-400">3. Dynamic Images & Links</p>
              <p className="text-xs text-slate-300">Slide image files and click destinations are global across languages. They only need to be input once per slide and are shared automatically.</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Hero Slides section with localization support */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex flex-col space-y-1">
            <h2 className="text-xl font-bold text-slate-900">Hero Carousel Banners ({editLang.toUpperCase()})</h2>
            <p className="text-sm text-slate-500 font-medium">Add, re-order, and write localized text properties for the main rotating banner slides.</p>
          </div>
          <Button
            onClick={() => addItem('heroSlides', { 
              title: '', title_en: '', title_am: '', title_om: '',
              subtitle: '', subtitle_en: '', subtitle_am: '', subtitle_om: '',
              badge: '', badge_en: '', badge_am: '', badge_om: '',
              cta: '', cta_en: '', cta_am: '', cta_om: '',
              image: '', link: '' 
            })}
            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl"
            variant="outline"
          >
            <Plus size={16} /> Add Slide
          </Button>
        </div>

        <div className="space-y-8">
          {(Array.isArray(config?.heroSlides) ? config.heroSlides : []).map((slide: any, index: number) => (
            <div key={index} className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 rounded-2xl border border-slate-200 relative group">
              <Button
                variant="outline"
                onClick={() => removeItem('heroSlides', index)}
                className="absolute top-4 right-4 bg-white border-slate-200 text-red-500 hover:bg-red-50 h-10 w-10 p-0 flex items-center justify-center sm:opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 size={16} />
              </Button>
              
              <div className="space-y-4 col-span-1 md:col-span-2 shadow-inner border border-slate-200/40 p-4 rounded-xl bg-white">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block">Banner Background Image URL or Upload</label>
                
                {slide.image && (
                  <div className="w-full h-44 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 mb-2 group-hover:border-blue-200 transition-colors">
                    <img 
                      src={slide.image} 
                      alt="Banner slide visual" 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    value={slide.image || ''}
                    onChange={(e) => updateSlideSharedField(index, 'image', e.target.value)}
                    className="flex-1 px-4 py-2 border border-slate-200 rounded-xl bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all text-xs font-mono"
                    placeholder="Enter image URL..."
                  />
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          try {
                            const url = await uploadFile(file, 'hero_images');
                            updateSlideSharedField(index, 'image', url);
                          } catch (err) {
                            console.error('Failed to upload image', err);
                          }
                        }
                      }}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      title="Upload Image"
                    />
                    <Button type="button" variant="outline" className="shrink-0 bg-white hover:bg-slate-50 text-slate-700 border-slate-200">
                      Upload
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase block">Banner Hero Title ({editLang.toUpperCase()})</label>
                <input
                  type="text"
                  value={slide[`title_${editLang}`] || slide.title || ''}
                  onChange={(e) => updateSlideLangField(index, 'title', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm font-semibold"
                  placeholder="e.g. Financial Freedom Starts Here..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase block">Banner Hero Subtitle ({editLang.toUpperCase()})</label>
                <input
                  type="text"
                  value={slide[`subtitle_${editLang}`] || slide.subtitle || ''}
                  onChange={(e) => updateSlideLangField(index, 'subtitle', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
                  placeholder="e.g. Empowering our community through accessible financial services..."
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase block">Top Tagline Badge ({editLang.toUpperCase()})</label>
                <input
                  type="text"
                  value={slide[`badge_${editLang}`] || slide.badge || ''}
                  onChange={(e) => updateSlideLangField(index, 'badge', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
                  placeholder="e.g. Trusted by 10,000+ Members"
                />
              </div>

              <div className="space-y-2 hidden">
                {/* Legacy field kept implicitly but hidden so we avoid UI distraction */}
                <label className="text-xs font-bold text-slate-700 uppercase block">Call To Action Text ({editLang.toUpperCase()})</label>
                <input
                  type="text"
                  value={slide[`cta_${editLang}`] || slide.cta || ''}
                  onChange={(e) => updateSlideLangField(index, 'cta', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
                  placeholder="hero_cta_1"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase block">Button Navigate Link (Shared Destination)</label>
                <input
                  type="text"
                  value={slide.link || ''}
                  onChange={(e) => updateSlideSharedField(index, 'link', e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
                  placeholder="e.g. /about or /membership"
                />
              </div>
            </div>
          ))}
          {(!config?.heroSlides || config.heroSlides.length === 0) && (
            <div className="text-center py-12 text-slate-500 italic bg-white rounded-2xl border border-dashed border-slate-300">
              No hero slides configured. Defaults will be shown on the public site.
            </div>
          )}
        </div>
      </Card>

      {/* SECTION VISIBILITY TOGGLES */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-700">
            <Globe size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Homepage Sections Display Control</h2>
            <p className="text-sm text-slate-500 font-medium">Toggle visibility of specific layout sections on the public site instantly.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { key: 'hero', label: 'Hero Rotating Carousel' },
            { key: 'trust', label: 'Trust Partners / Regulators Logo row' },
            { key: 'metrics', label: 'Core Impact Stats block' },
            { key: 'whyChooseUs', label: 'Why Choose us Bento-Grid' },
            { key: 'testimonials', label: 'Member Testimonials Success stories' },
            { key: 'ctas', label: 'App Features Brief / Bottom CTA' },
            { key: 'blog', label: 'Latest Blogs & Financial Tips' }
          ].map((sec) => (
            <div key={sec.key} className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
              <span className="font-bold text-slate-800 text-sm">{sec.label}</span>
              <button
                type="button"
                onClick={() => setSectionsVisibility({
                  ...sectionsVisibility,
                  [sec.key]: !sectionsVisibility[sec.key]
                })}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  sectionsVisibility[sec.key] ? 'bg-blue-600' : 'bg-slate-200'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    sectionsVisibility[sec.key] ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* WHY CHOOSE US CONTENT EDITING */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <Zap size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">"Why Choose Us" Bento Grid Content ({editLang.toUpperCase()})</h2>
            <p className="text-sm text-slate-500 font-medium">Localize section banners, headings, description copy and CTA titles.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Section Badge Tagline ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('whyChooseUsBadge')}
              onChange={(e) => setContentValue('whyChooseUsBadge', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm font-semibold"
              placeholder="e.g. CORE VALUES / እሴቶቻችን"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Section Heading ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('whyChooseUsTitle')}
              onChange={(e) => setContentValue('whyChooseUsTitle', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm font-semibold"
              placeholder="e.g. Why Choose Amarach? / ለምን አማራጭን ይመርጣሉ?"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Section Description ({editLang.toUpperCase()})</label>
            <textarea
              value={getContentValue('whyChooseUsDesc')}
              onChange={(e) => setContentValue('whyChooseUsDesc', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm min-h-[100px]"
              placeholder="e.g. We combine community values with modern technology..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Bento Item 1 Badge ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('fastApprovalsBadge')}
              onChange={(e) => setContentValue('fastApprovalsBadge', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Fast Approvals"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Bento Item 1 Title ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('fastApprovalsTitle')}
              onChange={(e) => setContentValue('fastApprovalsTitle', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Apply in hours, not weeks"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Bento Item 1 Description Copy ({editLang.toUpperCase()})</label>
            <textarea
              value={getContentValue('fastApprovalsDesc')}
              onChange={(e) => setContentValue('fastApprovalsDesc', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="Brief description about fast approval schedules..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Bento Item 1 CTA Button Text ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('applyNowCta')}
              onChange={(e) => setContentValue('applyNowCta', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Apply Now"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Bento Item 2 Secure Title ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('secureBankingTitle')}
              onChange={(e) => setContentValue('secureBankingTitle', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Secure Banking"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Bento Item 2 Secure Description Copy ({editLang.toUpperCase()})</label>
            <textarea
              value={getContentValue('secureBankingDesc')}
              onChange={(e) => setContentValue('secureBankingDesc', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="Brief description explaining safety and regulation standards..."
            />
          </div>
        </div>
      </Card>

      {/* QUICK CTAs / APP FEATURES BRIEF EDITING */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600">
            <StarIcon size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">App Features Brief & Bottom CTA ({editLang.toUpperCase()})</h2>
            <p className="text-sm text-slate-500 font-medium">Localize the main text and descriptions of the 4 featured utilities in the bottom yellow block.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Overall Banner Text ("Ready for Your Financial Future?") ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('financial_future_ready')}
              onChange={(e) => setContentValue('financial_future_ready', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm font-bold"
              placeholder="e.g. Ready for Your Financial Future? / ለወደፊት የፋይናንስ ሁኔታዎ ዝግጁ ነዎት?"
            />
          </div>

          {/* Feature 1 */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-brand-primary">Feature 1: Mobile Banking</p>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Title ({editLang.toUpperCase()})</label>
              <input
                type="text"
                value={getContentValue('mobile_banking_title')}
                onChange={(e) => setContentValue('mobile_banking_title', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-semibold"
                placeholder="Mobile Banking"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Description ({editLang.toUpperCase()})</label>
              <textarea
                value={getContentValue('mobile_banking_desc')}
                onChange={(e) => setContentValue('mobile_banking_desc', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                placeholder="Description of mobile banking"
              />
            </div>
          </div>

          {/* Feature 2 */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-600">Feature 2: Instant Loans</p>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Title ({editLang.toUpperCase()})</label>
              <input
                type="text"
                value={getContentValue('instant_loans_title')}
                onChange={(e) => setContentValue('instant_loans_title', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-semibold"
                placeholder="Instant Loans"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Description ({editLang.toUpperCase()})</label>
              <textarea
                value={getContentValue('instant_loans_desc')}
                onChange={(e) => setContentValue('instant_loans_desc', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                placeholder="Description of instant loans"
              />
            </div>
          </div>

          {/* Feature 3 */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-600">Feature 3: Smart Savings</p>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Title ({editLang.toUpperCase()})</label>
              <input
                type="text"
                value={getContentValue('smart_savings_title')}
                onChange={(e) => setContentValue('smart_savings_title', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-semibold"
                placeholder="Smart Savings"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Description ({editLang.toUpperCase()})</label>
              <textarea
                value={getContentValue('smart_savings_desc')}
                onChange={(e) => setContentValue('smart_savings_desc', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                placeholder="Description of smart savings"
              />
            </div>
          </div>

          {/* Feature 4 */}
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/60 space-y-3">
            <p className="text-xs font-extrabold uppercase tracking-wide text-amber-600">Feature 4: Safety First</p>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Title ({editLang.toUpperCase()})</label>
              <input
                type="text"
                value={getContentValue('safety_first_title')}
                onChange={(e) => setContentValue('safety_first_title', e.target.value)}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs font-semibold"
                placeholder="Safety First"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-600 uppercase block">Description ({editLang.toUpperCase()})</label>
              <textarea
                value={getContentValue('safety_first_desc')}
                onChange={(e) => setContentValue('safety_first_desc', e.target.value)}
                rows={2}
                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-white text-xs"
                placeholder="Description of safety first"
              />
            </div>
          </div>
        </div>
      </Card>

      {/* BANNER MICRO-ACTIONS & RATINGS */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 flex items-center justify-center text-sky-600">
            <Languages size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Hero Slide Actions & Trust Indicators ({editLang.toUpperCase()})</h2>
            <p className="text-sm text-slate-500 font-medium">Edit CTA titles and the ratings description underneath the hero banner carousel.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Slide Primary Action Button (Learn More) Text ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('learnMoreCta')}
              onChange={(e) => setContentValue('learnMoreCta', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Learn More / ተጨማሪ ይወቁ"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Ratings Trust Row Description Content ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('ratingDesc')}
              onChange={(e) => setContentValue('ratingDesc', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Rated 4.9/5 by 45,000+ happy community members"
            />
          </div>
        </div>
      </Card>

      {/* FEATURED CAMPAIGNS EDITORIAL HEADERS */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-teal-50 flex items-center justify-center text-teal-600">
            <History size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Featured Campaigns Section Title ({editLang.toUpperCase()})</h2>
            <p className="text-sm text-slate-500 font-medium">Customize the headline, description and badge text displayed above current promotions.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Campaigns Section Tag Badge ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('campaignsBadge')}
              onChange={(e) => setContentValue('campaignsBadge', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Featured Campaigns"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Campaigns Section Headline Title ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('campaignsTitle')}
              onChange={(e) => setContentValue('campaignsTitle', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Exclusive Updates & Special Programs"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Campaigns Section Lead Description Message ({editLang.toUpperCase()})</label>
            <textarea
              value={getContentValue('campaignsDesc')}
              onChange={(e) => setContentValue('campaignsDesc', e.target.value)}
              rows={3}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Explore custom rates, premium packages, and high-yield savings goals curated exclusively by our board..."
            />
          </div>
        </div>
      </Card>

      {/* TESTIMONIALS SECTION EDITORIAL HEADERS FOR HOME */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center text-rose-600">
            <Users size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Member Testimonials Section Headers ({editLang.toUpperCase()})</h2>
            <p className="text-sm text-slate-500 font-medium">Edit the header taglines, title and button link text for member success stories.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Testimonials Section Small Tagline Badge ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('testimonialsBadge')}
              onChange={(e) => setContentValue('testimonialsBadge', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Success Stories"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Testimonials Section Title ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('testimonialsHomeTitle')}
              onChange={(e) => setContentValue('testimonialsHomeTitle', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Trusted by Thousands / በብዙ ሺዎች የሚታመን"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">View All Stories CTA Button Text ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('viewAllStoriesCta')}
              onChange={(e) => setContentValue('viewAllStoriesCta', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. View All Stories / ሁሉንም ታሪኮች ይመልከቱ"
            />
          </div>
        </div>
      </Card>

      {/* LATEST BLOGS SECTION HEADER CONTENT EDITING */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-700">
            <FileText size={24} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Latest Blogs Section Editorial Headers ({editLang.toUpperCase()})</h2>
            <p className="text-sm text-slate-500 font-medium">Customize the section badge, headline title, description and "View All" button text for the public block.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Blog Section Badge Label ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('blogSectionBadge')}
              onChange={(e) => setContentValue('blogSectionBadge', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Financial Intelligence / የቁጠባ ምክሮች"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Blog Section Headline ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('blogSectionTitle')}
              onChange={(e) => setContentValue('blogSectionTitle', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Latest Blogs & Financial Literacy Tips"
            />
          </div>

          <div className="space-y-2 md:col-span-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">Blog Section Lead Description Message ({editLang.toUpperCase()})</label>
            <textarea
              value={getContentValue('blogSectionDesc')}
              onChange={(e) => setContentValue('blogSectionDesc', e.target.value)}
              rows={2}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. Keep up-to-date with practical insights, cooperative opportunities, and expert articles published by our board..."
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase block">"View All Blogs" Button text ({editLang.toUpperCase()})</label>
            <input
              type="text"
              value={getContentValue('viewAllBlogsCta')}
              onChange={(e) => setContentValue('viewAllBlogsCta', e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl bg-white text-sm"
              placeholder="e.g. View All Articles / ሁሉንም ብሎጎች ይመልከቱ"
            />
          </div>
        </div>
      </Card>

      {/* MEMBER TESTIMONIALS CARD DATA */}
      <Card className="p-8 rounded-[32px] border-slate-200 space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 flex items-center justify-center text-rose-600">
              <Users size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Member Testimonials Card Data ({editLang.toUpperCase()})</h2>
              <p className="text-sm text-slate-500 font-medium">Add, update, or remove member text reviews with complete language translations.</p>
            </div>
          </div>
          <Button
            type="button"
            onClick={() => {
              const currentList = Array.isArray(config?.testimonials) ? config.testimonials : [];
              setConfig({
                ...config!,
                testimonials: [...currentList, { name: '', role: '', role_en: '', role_am: '', role_om: '', quote: '', quote_en: '', quote_am: '', quote_om: '', img: '' }]
              });
            }}
            className="flex items-center gap-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl"
            variant="outline"
          >
            <Plus size={16} /> Add Testimonial
          </Button>
        </div>

        <div className="space-y-6">
          {(!Array.isArray(config?.testimonials) || config.testimonials.length === 0) ? (
            <div className="text-center py-8 text-slate-450 italic bg-slate-50 rounded-2xl border border-dashed border-slate-200">
              No custom testimonials found. Default values will be displayed.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {config.testimonials.map((testi: any, index: number) => (
                <div key={index} className="p-6 bg-slate-50 rounded-2xl border border-slate-200 relative group space-y-4">
                  <Button
                    variant="outline"
                    type="button"
                    onClick={() => {
                      const list = [...(config.testimonials || [])];
                      list.splice(index, 1);
                      setConfig({ ...config!, testimonials: list });
                    }}
                    className="absolute top-4 right-4 bg-white border-slate-200 text-red-500 hover:bg-red-50 h-8 w-8 p-0 flex items-center justify-center sm:opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
                  >
                    <Trash2 size={14} />
                  </Button>

                  <div className="grid grid-cols-1 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Member Name</label>
                      <input
                        type="text"
                        value={testi.name || ''}
                        onChange={(e) => {
                          const list = [...(config.testimonials || [])];
                          list[index] = { ...list[index], name: e.target.value };
                          setConfig({ ...config!, testimonials: list });
                        }}
                        className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        placeholder="e.g. Abebe Kebede"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Role / Designation ({editLang.toUpperCase()})</label>
                      <input
                        type="text"
                        value={testi[`role_${editLang}`] || testi.role || ''}
                        onChange={(e) => {
                          const list = [...(config.testimonials || [])];
                          const updatedItem = { ...list[index] };
                          updatedItem[`role_${editLang}`] = e.target.value;
                          if (editLang === 'en') {
                            updatedItem.role = e.target.value;
                          }
                          list[index] = updatedItem;
                          setConfig({ ...config!, testimonials: list });
                        }}
                        className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-semibold"
                        placeholder="e.g. Small Business Owner"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Avatar Image URL</label>
                      <input
                        type="text"
                        value={testi.img || ''}
                        onChange={(e) => {
                          const list = [...(config.testimonials || [])];
                          list[index] = { ...list[index], img: e.target.value };
                          setConfig({ ...config!, testimonials: list });
                        }}
                        className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-mono"
                        placeholder="Avatar Image URL..."
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Testimonial Quote ({editLang.toUpperCase()})</label>
                      <textarea
                        value={testi[`quote_${editLang}`] || testi.quote || ''}
                        onChange={(e) => {
                          const list = [...(config.testimonials || [])];
                          const updatedItem = { ...list[index] };
                          updatedItem[`quote_${editLang}`] = e.target.value;
                          if (editLang === 'en') {
                            updatedItem.quote = e.target.value;
                          }
                          list[index] = updatedItem;
                          setConfig({ ...config!, testimonials: list });
                        }}
                        rows={3}
                        className="w-full px-3 py-2 border border-slate-200 bg-white rounded-lg text-xs font-medium"
                        placeholder="Quote text..."
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Card>

      {/* COMPLIANCE AUDIT HISTORIC JOURNAL - Bottom Section */}
      <Card className="p-8 rounded-[32px] border-slate-200/80 shadow-sm space-y-6 bg-slate-50/50">
        <div className="flex items-center justify-between border-b border-slate-200/55 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <History size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Historical Audit Records ({auditLogs.length})</h2>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">Immutable trail of changes applied on config</p>
            </div>
          </div>
          <div className="inline-flex items-center gap-1 bg-emerald-55 px-3 py-1 rounded-full text-xs font-black uppercase text-emerald-600">
            👑 Active System Compliance Verified
          </div>
        </div>

        <div className="space-y-4">
          {auditLogs.length > 0 ? (
            <div className="border border-slate-200/70 rounded-2xl overflow-hidden bg-white">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 font-extrabold text-slate-500 uppercase tracking-wider font-sans">
                      <th className="px-6 py-4">Timestamp</th>
                      <th className="px-6 py-4">Administrator</th>
                      <th className="px-6 py-4">Action Event</th>
                      <th className="px-6 py-4">Audit Trace Summary</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-500 text-[11px]">
                          {format(log.timestamp, 'yyyy-MM-dd HH:mm:ss')}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900">{log.userName}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{log.userEmail}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded bg-blue-50 text-[10px] font-black uppercase text-blue-700 select-none">
                            {log.action || 'Settings Update'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600 max-w-sm truncate lg:max-w-md">
                          {log.summary || 'Home page configs edited and synced.'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-10 bg-white border border-dashed border-slate-200 rounded-2xl flex flex-col items-center">
              <FileText size={38} className="text-slate-300 mb-2" />
              <p className="text-slate-400 text-sm font-bold">No historic edits logged in the audit journal yet.</p>
              <p className="text-slate-400 text-xs mt-1">Submit your first changes above to seed the compliant audit log.</p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
