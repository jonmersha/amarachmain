import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Loader2, Plus, X, Settings, Users, 
  Image as ImageIcon, Briefcase, Mail, MessageSquare, Megaphone, Store 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { PartnerManagement } from './PartnerManagement';
import { ContactMessages } from './ContactMessages';
import { AiChatHistory } from './AiChatHistory';
import { NewsManagement } from './NewsManagement';
import { AdManagement } from './AdManagement';
import { MarketplaceRequestsManagement } from './MarketplaceRequestsManagement';
import { DatabaseManagement } from './DatabaseManagement';
import { doc, getDoc, onSnapshot, setDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { SystemConfig, LoanProduct } from '../../types';
import { Button, Card } from '../../components/ui';
import { UserManagement } from './UserManagement';
import { useAuth } from '../../App';
import { JobManagement } from './JobManagement';
import { useLocation } from 'react-router-dom';

const ALL_TABS = [
  { id: 'config', label: 'Products & Settings', icon: Settings, desc: 'Manage loan parameters and general cooperative profile info', roles: ['super admin'] },
  { id: 'marketplace', label: 'Marketplace Requests', icon: Store, desc: 'Review member marketplace product demands and supplier requests', roles: ['super admin', 'admin', 'staff'] },
  { id: 'partners', label: 'Partners', icon: Briefcase, desc: 'Add, update or remove SACCO partnership alignments', roles: ['super admin', 'admin'] },
  { id: 'inbox', label: 'Messages', icon: Mail, desc: 'Check visitor submissions and external contact inquiries', roles: ['super admin', 'admin'] },
  { id: 'chat', label: 'AI History', icon: MessageSquare, desc: 'Review member helper chatbot conversations', roles: ['super admin', 'admin'] },
  { id: 'users', label: 'User Management', icon: Users, desc: 'Change security roles, approve KYC and membership tasks', roles: ['super admin', 'admin', 'staff'] },
  { id: 'news', label: 'News & Updates', icon: MessageSquare, desc: 'Publish public press releases and SACCO milestones', roles: ['super admin', 'admin', 'blogger'] },
  { id: 'jobs', label: 'Jobs', icon: Briefcase, desc: 'List active career postings and internship intakes', roles: ['super admin', 'admin'] },
  { id: 'ads', label: 'Banner Ads', icon: Megaphone, desc: 'Control public website top banners and featured promotions', roles: ['super admin', 'admin'] },
  { id: 'db', label: 'Database', icon: Store, desc: 'Update schema and restore data from SQL and CSV files', roles: ['super admin'] }
] as const;

import { MarkdownEditor } from '../../components/MarkdownEditor';

export const AdminPanel = ({ defaultTab = 'config' }: { defaultTab?: 'config' | 'users' | 'blogs' | 'news' | 'jobs' | 'partners' | 'inbox' | 'chat' | 'ads' | 'marketplace' | 'db' }) => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const tabFromUrl = queryParams.get('tab') as any;

  const { isStaff, isAdmin, isSuperAdmin, isBlogger, loading: authLoading } = useAuth();

  const adminTabs = React.useMemo(() => {
    return ALL_TABS.filter(tab => {
      if (isSuperAdmin) return true; // Super admin sees everything
      if (isAdmin && tab.roles.includes('admin')) return true;
      if (isStaff && tab.roles.includes('staff')) return true;
      if (isBlogger && tab.roles.includes('blogger')) return true;
      return false;
    });
  }, [isSuperAdmin, isAdmin, isStaff, isBlogger]);

  const defaultAllowedTab = adminTabs.length > 0 ? adminTabs[0].id : defaultTab;

  const [activeTab, setActiveTab] = useState<'config' | 'users' | 'blogs' | 'news' | 'jobs' | 'partners' | 'inbox' | 'chat' | 'ads' | 'marketplace' | 'db'>(tabFromUrl || defaultAllowedTab);
  const [editingBlogIndex, setEditingBlogIndex] = useState<number | null>(null);

  // Sync state if URL changes, but don't override user clicks
  useEffect(() => {
    if (tabFromUrl && tabFromUrl !== activeTab && adminTabs.some(t => t.id === tabFromUrl)) {
      setActiveTab(tabFromUrl);
    }
  }, [tabFromUrl]);

  // Ensure the activeTab is always one of the allowed tabs
  useEffect(() => {
    if (adminTabs.length > 0 && !adminTabs.some(t => t.id === activeTab)) {
      setActiveTab(adminTabs[0].id as any);
    }
  }, [adminTabs, activeTab]);
  
  const [config, setConfig] = useState<SystemConfig>({
    mission: '',
    vision: '',
    loanProducts: [],
    footerInfo: {
      address: '',
      phone: '',
      email: '',
      socials: {
        facebook: '',
        twitter: '',
        linkedin: ''
      }
    }
  });
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!isSuperAdmin && !isAdmin && !isStaff && !isBlogger) {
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
        console.error('Error in AdminPanel config fetch:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    
    fetchConfig();
    return () => { isMounted = false; };
  }, [authLoading, isStaff, isAdmin]);

  const updateVisibility = async (key: string, value: boolean) => {
    const fallback = config.publicSectionsVisibility || {} as any;
    const newConfig = {
      ...config,
      publicSectionsVisibility: {
        ...fallback,
        hero: fallback.hero !== false,
        trust: fallback.trust !== false,
        [key]: value
      }
    };
    setConfig(newConfig);
    try {
      await setDoc(doc(db, 'config', 'settings'), newConfig);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async () => {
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
    const currentList = (config[field] as any[]) || [];
    setConfig({ ...config, [field]: [...currentList, initialValue] });
  };

  const updateItem = (field: keyof SystemConfig, index: number, subField: string, value: any) => {
    const list = [...((config[field] as any[]) || [])];
    list[index] = { ...list[index], [subField]: value };
    setConfig({ ...config, [field]: list });
  };

  const removeItem = (field: keyof SystemConfig, index: number) => {
    const list = [...((config[field] as any[]) || [])];
    list.splice(index, 1);
    setConfig({ ...config, [field]: list });
  };


  const addProduct = () => {
    const loanProducts = [...(config.loanProducts || [])];
    loanProducts.push({ name: '', description: '', interestRate: '', surcharge: '', maxDuration: 12, features: '', image: '' });
    setConfig({ ...config, loanProducts });
  };

  const updateProduct = (index: number, field: keyof LoanProduct, value: any) => {
    const loanProducts = [...(config.loanProducts || [])];
    loanProducts[index] = { ...loanProducts[index], [field]: value };
    setConfig({ ...config, loanProducts });
  };

  const removeProduct = (index: number) => {
    const loanProducts = [...(config.loanProducts || [])];
    loanProducts.splice(index, 1);
    setConfig({ ...config, loanProducts });
  };
    // ...
  
  if (authLoading || loading) return <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-blue-600" /></div>;
  if (!isAdmin) return <div className="p-8 text-center text-red-600 font-bold">Access Denied: Only administrators can access this panel.</div>;

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Admin Dashboard</h1>
          <p className="text-slate-500">Manage system settings, loan products, and user permissions.</p>
        </div>
        {activeTab !== 'users' && (
          <Button onClick={handleSave} disabled={isSaving} className="gap-2">
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}
            Save Changes
          </Button>
        )}
      </header>

      {/* Main Layout Container with Sidebar */}
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Vertical Sidebar Navigation */}
        <div className="bg-slate-50 border border-slate-200/70 p-2 rounded-2xl flex flex-col gap-1 w-full lg:w-64 shrink-0 shadow-sm z-10 sticky top-24">
          {adminTabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            const IconComp = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all w-full text-left cursor-pointer",
                  isSelected 
                    ? "bg-white text-blue-600 border border-slate-100 shadow-md shadow-blue-500/5 font-extrabold" 
                    : "text-slate-500 hover:text-slate-950 border border-transparent hover:bg-slate-100/60"
                )}
              >
                <IconComp size={16} className={cn("shrink-0", isSelected ? "text-blue-600" : "text-slate-400")} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="flex-1 w-full min-w-0 overflow-x-auto space-y-8">
          {activeTab === 'users' && <UserManagement />}
          {activeTab === 'news' && <NewsManagement />}
          {activeTab === 'jobs' && <JobManagement />}
          {activeTab === 'partners' && <PartnerManagement />}
          {activeTab === 'inbox' && <ContactMessages />}
          { activeTab === 'chat' && <AiChatHistory /> }
          { activeTab === 'ads' && <AdManagement /> }
          { activeTab === 'marketplace' && <MarketplaceRequestsManagement /> }
          { activeTab === 'db' && <DatabaseManagement /> }
          
          { activeTab === 'config' && (
            <div className="grid grid-cols-1 gap-8">
            <Card className="p-6 space-y-4">
          <h3 className="font-bold text-slate-950">Public Homepage Section Visibility</h3>
          {(() => {
            const visibilityObj = config.publicSectionsVisibility || { 
              hero: true, trust: true, metrics: true, whyChooseUs: true, testimonials: true, ctas: true,
              pageProducts: true, pageBlog: true, pageAbout: true, pageFaq: true, pageContact: true
            };
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {['hero', 'trust', 'metrics', 'whyChooseUs', 'testimonials', 'ctas'].map((key) => (
                <div key={key} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-sm font-bold text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={(visibilityObj as any)[key] !== false} 
                      onChange={(e) => updateVisibility(key, e.target.checked)} 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
                  </label>
                </div>
              ))}
              </div>
            );
          })()}
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-slate-950">Public Navigation Pages Visibility</h3>
          {(() => {
            const ObjectFallback = config.publicSectionsVisibility || { 
              hero: true, trust: true, metrics: true, whyChooseUs: true, testimonials: true, ctas: true,
              pageProducts: true, pageBlog: true, pageAbout: true, pageFaq: true, pageContact: true, pageEqub: true, pageMarketplace: true
            };
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {['pageProducts', 'pageEqub', 'pageMarketplace', 'pageBlog', 'pageAbout', 'pageFaq', 'pageContact'].map((key) => (
                <div key={key} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-sm font-bold text-slate-700 capitalize">{key.replace(/^page/, '')}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={(ObjectFallback as any)[key] !== false} 
                      onChange={(e) => updateVisibility(key, e.target.checked)} 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
                  </label>
                </div>
              ))}
              </div>
            );
          })()}
        </Card>
        
        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-slate-950">About Page Sections Visibility</h3>
          {(() => {
            const ObjectFallback = config.publicSectionsVisibility || {} as any;
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {['aboutHero', 'aboutRegulatory', 'aboutValues', 'aboutStructure', 'aboutManagement', 'aboutBoard', 'aboutTestimonials'].map((key) => (
                <div key={key} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-sm font-bold text-slate-700 capitalize">{key.replace(/^about/, '').replace(/([A-Z])/g, ' $1').trim()}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={(ObjectFallback as any)[key] !== false} 
                      onChange={(e) => updateVisibility(key, e.target.checked)} 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
                  </label>
                </div>
              ))}
              </div>
            );
          })()}
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-slate-950">Other Pages Sections Visibility</h3>
          {(() => {
            const ObjectFallback = config.publicSectionsVisibility || {} as any;
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {['productsHero', 'productsList', 'blogHero', 'blogList', 'faqHero', 'faqList', 'contactInfo', 'contactForm'].map((key) => (
                <div key={key} className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl">
                  <span className="text-sm font-bold text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input 
                      type="checkbox" 
                      className="sr-only peer" 
                      checked={(ObjectFallback as any)[key] !== false} 
                      onChange={(e) => updateVisibility(key, e.target.checked)} 
                    />
                    <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-primary"></div>
                  </label>
                </div>
              ))}
              </div>
            );
          })()}
        </Card>

        <Card className="p-6 space-y-4">
          <h3 className="font-bold text-slate-950">Footer Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Address</label>
              <input 
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.address}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: e.target.value } })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Phone</label>
              <input 
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.phone}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, phone: e.target.value } })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Email</label>
              <input 
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.email}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, email: e.target.value } })}
              />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Social Links</label>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2">
              <input 
                placeholder="Facebook"
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.socials?.facebook || ''}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: config.footerInfo?.address || '', phone: config.footerInfo?.phone || '', email: config.footerInfo?.email || '', socials: { ...(config.footerInfo?.socials || {}), facebook: e.target.value } } })}
              />
              <input 
                placeholder="Twitter (X)"
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.socials?.twitter || ''}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: config.footerInfo?.address || '', phone: config.footerInfo?.phone || '', email: config.footerInfo?.email || '', socials: { ...(config.footerInfo?.socials || {}), twitter: e.target.value } } })}
              />
              <input 
                placeholder="LinkedIn"
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.socials?.linkedin || ''}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: config.footerInfo?.address || '', phone: config.footerInfo?.phone || '', email: config.footerInfo?.email || '', socials: { ...(config.footerInfo?.socials || {}), linkedin: e.target.value } } })}
              />
              <input 
                placeholder="Google+"
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.socials?.googlePlus || ''}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: config.footerInfo?.address || '', phone: config.footerInfo?.phone || '', email: config.footerInfo?.email || '', socials: { ...(config.footerInfo?.socials || {}), googlePlus: e.target.value } } })}
              />
              <input 
                placeholder="Instagram"
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.socials?.instagram || ''}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: config.footerInfo?.address || '', phone: config.footerInfo?.phone || '', email: config.footerInfo?.email || '', socials: { ...(config.footerInfo?.socials || {}), instagram: e.target.value } } })}
              />
              <input 
                placeholder="Telegram"
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.socials?.telegram || ''}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: config.footerInfo?.address || '', phone: config.footerInfo?.phone || '', email: config.footerInfo?.email || '', socials: { ...(config.footerInfo?.socials || {}), telegram: e.target.value } } })}
              />
              <input 
                placeholder="WhatsApp"
                className="w-full p-2 rounded-lg border border-slate-200 text-sm"
                value={config.footerInfo?.socials?.whatsapp || ''}
                onChange={(e) => setConfig({ ...config, footerInfo: { ...config.footerInfo!, address: config.footerInfo?.address || '', phone: config.footerInfo?.phone || '', email: config.footerInfo?.email || '', socials: { ...(config.footerInfo?.socials || {}), whatsapp: e.target.value } } })}
              />
            </div>
          </div>
        </Card>

        <Card className="p-6 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-950 text-lg">Loan Products</h3>
            <Button variant="outline" size="sm" onClick={addProduct} className="gap-1 rounded-xl">
              <Plus size={14} /> Add Product
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {(Array.isArray(config.loanProducts) ? config.loanProducts : []).map((product, index) => (
              <div key={index} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/30 space-y-3 relative group">
                <button 
                  onClick={() => removeProduct(index)}
                  className="absolute top-2 right-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X size={16} />
                </button>
                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Product Name</label>
                    <input 
                      placeholder="Product Name"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-sm font-bold shadow-sm"
                      value={product.name}
                      onChange={(e) => updateProduct(index, 'name', e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Description</label>
                    <textarea 
                      placeholder="Short summary..."
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs shadow-sm"
                      rows={2}
                      value={product.description}
                      onChange={(e) => updateProduct(index, 'description', e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Rate (%)</label>
                      <input 
                        type="text"
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs shadow-sm"
                        value={product.interestRate}
                        onChange={(e) => updateProduct(index, 'interestRate', e.target.value)}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Charge</label>
                      <input 
                        type="text"
                        className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs shadow-sm"
                        value={product.surcharge}
                        onChange={(e) => updateProduct(index, 'surcharge', e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Max Mo.</label>
                    <input 
                      type="number"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs shadow-sm"
                      value={product.maxDuration}
                      onChange={(e) => updateProduct(index, 'maxDuration', Number(e.target.value))}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 block">Display Image URL</label>
                    <input 
                      placeholder="https://..."
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs shadow-sm"
                      value={product.image || ''}
                      onChange={(e) => updateProduct(index, 'image', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
      )}
        </div>
      </div>
    </div>
  );
};
