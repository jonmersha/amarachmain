import React, { useState, useEffect, useRef } from 'react';
import { queryDocs, addDoc, updateDoc, deleteDoc, uploadFile } from '../../lib/api';
import { Plus, Edit, Trash2, Save, X, Megaphone, ExternalLink, Sparkles, Check, Play, AlertCircle, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui';
import { Advertisement } from '../../types';

const COLOR_PRESETS = [
  {
    name: 'Royal Blue (Default)',
    bg: 'bg-gradient-to-r from-blue-700 via-indigo-600 to-blue-800',
    text: 'text-white'
  },
  {
    name: 'Emerald Green',
    bg: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700',
    text: 'text-white'
  },
  {
    name: 'Sunset Glow',
    bg: 'bg-gradient-to-r from-amber-500 via-orange-600 to-red-600',
    text: 'text-white'
  },
  {
    name: 'Cosmic Purple',
    bg: 'bg-gradient-to-r from-purple-700 via-violet-600 to-indigo-800',
    text: 'text-white'
  },
  {
    name: 'Sleek Dark',
    bg: 'bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700',
    text: 'text-slate-100'
  }
];

export const AdManagement = () => {
  const [ads, setAds] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Advertisement>>({
    title: '',
    content: '',
    active: true,
    link: '',
    linkText: 'Learn More',
    imageUrl: '',
    backgroundColor: COLOR_PRESETS[0].bg,
    textColor: COLOR_PRESETS[0].text,
    placement: 'top'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Removed base64 compressImage in favor of backend file uploads

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsUploading(true);
      setUploadError(null);
      try {
        const uploadedUrl = await uploadFile(file, 'ads');
        setFormData(prev => ({ ...prev, imageUrl: uploadedUrl }));
      } catch (err) {
        console.error("Error processing banner image:", err);
        setUploadError("Failed to process image. Please try a different photo.");
      } finally {
        setIsUploading(false);
        if (e.target) e.target.value = '';
      }
    }
  };

  useEffect(() => {
    async function fetchAds() {
      try {
        const data = await queryDocs('ads', [
          { type: 'orderBy', field: 'createdAt', direction: 'desc' }
        ]);
        setAds(data as Advertisement[]);
      } catch (err) {
        console.error("Error fetching advertisements:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchAds();
  }, []);

  const handleSave = async () => {
    if (!formData.title || !formData.content) return;
    setIsSubmitting(true);
    try {
      if (editingId && editingId !== 'new') {
        await updateDoc('ads', editingId, {
          ...formData,
        });
      } else {
        await addDoc('ads', {
          ...formData,
          createdAt: { seconds: Math.floor(Date.now() / 1000), nanoseconds: 0 }
        });
      }
      setEditingId(null);
      setFormData({
        title: '',
        content: '',
        active: true,
        link: '',
        linkText: 'Learn More',
        imageUrl: '',
        backgroundColor: COLOR_PRESETS[0].bg,
        textColor: COLOR_PRESETS[0].text,
        placement: 'top'
      });
    } catch (e) {
      console.error("Error saving advertisement", e);
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Are you sure you want to delete this advertisement?")) {
      try {
        await deleteDoc('ads', id);
      } catch (e) {
        console.error("Error deleting advertisement", e);
      }
    }
  };

  const startEdit = (item: Advertisement) => {
    setEditingId(item.id);
    setFormData(item);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '',
      content: '',
      active: true,
      link: '',
      linkText: 'Learn More',
      imageUrl: '',
      backgroundColor: COLOR_PRESETS[0].bg,
      textColor: COLOR_PRESETS[0].text,
      placement: 'top'
    });
  };

  const toggleActive = async (item: Advertisement) => {
    try {
      await updateDoc('ads', item.id, {
        active: !item.active
      });
    } catch (e) {
      console.error("Error toggling advertisement status", e);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-slate-500">Loading Ads...</div>;
  }

  return (
    <div className="space-y-8 bg-white p-6 rounded-2xl border border-slate-200">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Megaphone className="text-indigo-600" size={24} />
            Advertisement Banner ads
          </h2>
          <p className="text-slate-500">Manage promotional banners displayed at the absolute top of the homepage</p>
        </div>
        {!editingId && (
          <Button onClick={() => setEditingId('new')} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
            <Plus size={18} /> Add New Ad
          </Button>
        )}
      </div>

      {editingId && (
        <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-slate-900">
              {editingId === 'new' ? 'Create New Advertisement Banner' : 'Edit Advertisement Banner'}
            </h3>
            <button onClick={cancelEdit} className="p-1 hover:bg-slate-200 rounded-full transition-colors">
              <X size={18} />
            </button>
          </div>

          {/* Real-time Visual Preview */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Live Banner Ad Preview</span>
            <div className={`p-4 rounded-xl ${formData.backgroundColor || 'bg-blue-600'} ${formData.textColor || 'text-white'} flex flex-col md:flex-row items-center justify-between gap-4 transition-all duration-300 relative shadow-md`}>
              <div className="flex items-center gap-3">
                {formData.imageUrl ? (
                  <img 
                    src={formData.imageUrl} 
                    alt="Uploaded Logo" 
                    className="w-12 h-12 rounded-lg object-cover flex-shrink-0 shadow border border-white/20" 
                  />
                ) : (
                  <div className="bg-white/20 p-2 rounded-lg flex-shrink-0 animate-pulse">
                    <Megaphone size={18} />
                  </div>
                )}
                <div className="text-left">
                  <h4 className="font-bold text-sm md:text-base">{formData.title || 'Special Promotion!'}</h4>
                  <p className="text-xs md:text-sm opacity-90">{formData.content || 'Create awesome advertising banners here.'}</p>
                </div>
              </div>
              {formData.link && (
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="px-4 py-1.5 bg-white text-slate-900 font-bold rounded-full text-xs hover:bg-opacity-90 flex items-center gap-1">
                    {formData.linkText || 'Learn More'}
                    <ExternalLink size={12} />
                  </span>
                </div>
              )}
              {formData.active ? (
                <span className="absolute -top-2.5 -right-2.5 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Active preview
                </span>
              ) : (
                <span className="absolute -top-2.5 -right-2.5 bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Draft preview
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Ad Campaign Title</label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="E.g., 20% Extra Interest Rate!"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Link URL (Optional)</label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                placeholder="E.g., /products, /dashboard/savings, or external URL"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700">Promo Information / Content</label>
              <textarea
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                rows={2}
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="Describe your promotion. Keep it clear, engaging, and under two lines."
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Link CTA Button Text</label>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                value={formData.linkText}
                onChange={(e) => setFormData({ ...formData, linkText: e.target.value })}
                placeholder="E.g., Get Started"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-slate-700">Select Banner Color Preset</label>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {COLOR_PRESETS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setFormData({ ...formData, backgroundColor: preset.bg, textColor: preset.text })}
                    className={`h-11 rounded-lg border-2 transition-all flex items-center justify-center ${preset.bg} ${
                      formData.backgroundColor === preset.bg ? 'border-indigo-600 scale-105 shadow-md' : 'border-transparent'
                    }`}
                    title={preset.name}
                  >
                    {formData.backgroundColor === preset.bg && <Check className="text-white mix-blend-difference" size={16} />}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700 block">Ad Placement Position</label>
              <p className="text-xs text-slate-500">Configure separate sources by assigning which banner segment this campaign is displayed in.</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-1.5">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, placement: 'top' })}
                  className={`px-4 py-3 rounded-xl border-2 text-left transition-all h-20 flex flex-col justify-between ${
                    formData.placement === 'top' || !formData.placement
                      ? "border-indigo-600 bg-indigo-50/40 text-indigo-950"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="font-extrabold text-xs">Top Notification Banner</span>
                  <span className="text-[10px] opacity-75 leading-tight">Displayed in thin alert strip above menu bar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, placement: 'featured' })}
                  className={`px-4 py-3 rounded-xl border-2 text-left transition-all h-20 flex flex-col justify-between ${
                    formData.placement === 'featured'
                      ? "border-indigo-600 bg-indigo-50/40 text-indigo-950"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="font-extrabold text-xs">Featured Campaigns Showcase</span>
                  <span className="text-[10px] opacity-75 leading-tight">Displayed in large half-image banner section</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, placement: 'both' })}
                  className={`px-4 py-3 rounded-xl border-2 text-left transition-all h-20 flex flex-col justify-between ${
                    formData.placement === 'both'
                      ? "border-indigo-600 bg-indigo-50/40 text-indigo-950"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <span className="font-extrabold text-xs">Both Placements</span>
                  <span className="text-[10px] opacity-75 leading-tight">Visible in both the top bar and middle grid spaces</span>
                </button>
              </div>
            </div>

            {/* Custom Banner Graphic / Image Upload Field */}
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-bold text-slate-700 block">Banner Accent Image / Logo (Optional)</label>
              <p className="text-xs text-slate-500">Upload a small photo, badge, product logo, or promotional graphic to replace the default megaphone icon.</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center mt-2">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDrop={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      setIsUploading(true);
                      setUploadError(null);
                      try {
                        const uploadedUrl = await uploadFile(file, 'ads');
                        setFormData(prev => ({ ...prev, imageUrl: uploadedUrl }));
                      } catch (err) {
                        setUploadError("Could not process dragged image.");
                      } finally {
                        setIsUploading(false);
                      }
                    }
                  }}
                  className="md:col-span-2 border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-white hover:bg-slate-50 p-4 rounded-xl text-center cursor-pointer transition-colors flex flex-col items-center justify-center gap-2 group min-h-[110px]"
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleFileChange} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  {isUploading ? (
                    <div className="flex flex-col items-center gap-1.5 text-slate-500 text-xs">
                      <Loader2 className="animate-spin text-indigo-600" size={24} />
                      <span className="font-semibold">Processing image...</span>
                    </div>
                  ) : (
                    <>
                      <Upload className="text-slate-400 group-hover:text-indigo-500 transition-colors" size={24} />
                      <div className="text-xs text-slate-600">
                        <span className="font-bold text-indigo-600 group-hover:underline">Click to upload</span> or drag & drop image here
                      </div>
                      <span className="text-[10px] text-slate-400">Supports JPG, PNG, WebP</span>
                    </>
                  )}
                </div>

                <div className="flex flex-col items-center justify-center p-3 bg-white rounded-xl border border-slate-200 min-h-[110px]">
                  {formData.imageUrl ? (
                    <div className="space-y-2 text-center w-full">
                      <img 
                        src={formData.imageUrl} 
                        alt="Ad Thumbnail" 
                        className="w-16 h-16 rounded-lg object-cover mx-auto shadow border border-slate-200" 
                      />
                      <button 
                        type="button" 
                        onClick={() => setFormData({ ...formData, imageUrl: '' })}
                        className="text-[10px] text-red-600 font-bold hover:underline"
                      >
                        Remove Image
                      </button>
                    </div>
                  ) : (
                    <div className="text-center text-slate-400 text-xs py-4">
                      <ImageIcon className="mx-auto mb-1 opacity-50" size={24} />
                      <span>No image uploaded</span>
                    </div>
                  )}
                </div>
              </div>
              
              {uploadError && <p className="text-xs text-red-600 mt-1">{uploadError}</p>}
            </div>

            <div className="flex items-center gap-4 pt-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4.5 w-4.5"
                  checked={formData.active}
                  onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                />
                <span className="text-sm font-bold text-slate-700">Active (Visible to users)</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="outline" onClick={cancelEdit}>
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={isSubmitting || !formData.title || !formData.content}
              className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2"
            >
              <Save size={16} />
              {isSubmitting ? 'Saving...' : 'Save Ad Banner'}
            </Button>
          </div>
        </div>
      )}

      {/* Existing Ads List */}
      <div className="space-y-4">
        <h3 className="font-bold text-lg text-slate-900 border-b pb-2">Active & Drafted Ad Banners</h3>
        {ads.length === 0 ? (
          <div className="p-8 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50 text-slate-400">
            <Megaphone size={40} className="mx-auto mb-2 opacity-55" />
            <p className="font-medium">No advertisements found</p>
            <p className="text-xs">Create your first ad campaign to capture visitors' attention at the top of the Home page.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {ads.map((ad) => (
              <div key={ad.id} className="flex flex-col md:flex-row items-stretch md:items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl gap-4">
                <div className="flex items-start gap-4 flex-1">
                  {ad.imageUrl ? (
                    <img 
                      src={ad.imageUrl} 
                      alt="Banner Image" 
                      className="w-12 h-12 rounded-lg object-cover flex-shrink-0 shadow border border-slate-200" 
                    />
                  ) : (
                    <div className={`p-3 rounded-xl flex-shrink-0 ${ad.backgroundColor || 'bg-blue-600'} ${ad.textColor || 'text-white'}`}>
                      <Megaphone size={20} />
                    </div>
                  )}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-900">{ad.title}</h4>
                      {ad.active ? (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Active
                        </span>
                      ) : (
                        <span className="bg-slate-200 text-slate-600 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Draft (Off)
                        </span>
                      )}

                      {ad.placement === 'featured' ? (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Featured Promo Only
                        </span>
                      ) : ad.placement === 'both' ? (
                        <span className="bg-blue-100 text-blue-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Both Placements
                        </span>
                      ) : (
                        <span className="bg-indigo-100 text-indigo-800 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                          Top Banner Only
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2">{ad.content}</p>
                    {ad.link && (
                      <div className="flex items-center gap-1.5 text-xs text-indigo-600 font-bold">
                        <span>CTA Link: {ad.link}</span>
                        <span className="text-slate-400">({ad.linkText || 'Learn More'})</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 border-t md:border-t-0 pt-3 md:pt-0 justify-end">
                  <button
                    onClick={() => toggleActive(ad)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      ad.active 
                        ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' 
                        : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    }`}
                  >
                    {ad.active ? 'Draft' : 'Activate'}
                  </button>
                  <button
                    onClick={() => startEdit(ad)}
                    className="p-2 text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                    title="Edit Advertisement"
                  >
                    <Edit size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(ad.id)}
                    className="p-2 text-red-600 hover:bg-red-50 hover:text-red-700 rounded-lg transition-colors"
                    title="Delete Advertisement"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
