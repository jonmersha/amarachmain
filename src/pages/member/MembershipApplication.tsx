import React, { useState, useRef, useEffect } from 'react';
import { Loader2, Upload, User, CreditCard, Users, DollarSign, MapPin, Briefcase, Phone, Mail, Trash2, Plus, PiggyBank, ShieldCheck, Ban } from 'lucide-react';
import { setDoc, addDoc, queryDocs, updateDoc, uploadFile, getImageUrl } from '../../lib/api';
import { Timestamp } from '../../lib/db';
import { useAuth, useLanguage } from '../../App';
import { Button, Card, Badge } from '../../components/ui';
import { cn } from '../../lib/utils';
import { ImageCropperModal } from '../../components/ImageCropperModal';

export const MembershipApplication = ({ onCancel, onSuccess, staffMode = false }: { onCancel: () => void, onSuccess: () => void, staffMode?: boolean }) => {
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [processingImage, setProcessingImage] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [applicationId, setApplicationId] = useState<string | null>(null);
  const [duplicateField, setDuplicateField] = useState<'email' | 'phone' | null>(null);
  
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropperFile, setCropperFile] = useState<File | null>(null);
  const [cropperField, setCropperField] = useState<'photoURL' | 'idCardURL' | 'idCardBackURL' | 'signatureURL' | null>(null);

  const [formData, setFormData] = useState({
    fullName: !staffMode ? (profile?.displayName || '') : '',
    gender: '',
    birthDate: '',
    maritalStatus: '',
    familySizeMale: '',
    familySizeFemale: '',
    educationLevel: '',
    email: staffMode ? '' : (profile?.email || ''),
    phone: '',
    address: '',
    addressSubCity: '',
    addressWoreda: '',
    addressKebele: '',
    addressLandmark: '',
    addressHouseNo: '',
    occupation: '',
    workExperience: '',
    office: '',
    position: '',
    monthlyIncome: '',
    monthlySavingsGoal: '',
    sharesToBuy: '2',
    emergencyName: '',
    emergencySubCity: '',
    emergencyWoreda: '',
    emergencyKebele: '',
    emergencyHouseNo: '',
    emergencyPhone: '',
    heirName: '',
    heirWoreda: '',
    heirKebele: '',
    heirHouseNo: '',
    heirArea: '',
    photoURL: '',
    idCardURL: '',
    idCardBackURL: '',
    signatureURL: '',
    guarantors: [
      { name: '', phone: '', relationship: '' }
    ]
  });

  useEffect(() => {
    const fetchExistingData = async () => {
      if (staffMode) {
        setFetching(false);
        return;
      }
      if (!profile) return;
      try {
        const data = await queryDocs('membershipApplications', [
            { type: 'where', field: 'userId', op: '==', value: profile.uid }
        ]);
        if (data.length > 0) {
          const appDoc = data[0];
          setApplicationId(appDoc.id);
          setFormData({
            fullName: appDoc.fullName || profile.displayName || '',
            gender: appDoc.gender || '',
            birthDate: appDoc.birthDate || '',
            maritalStatus: appDoc.maritalStatus || '',
            familySizeMale: appDoc.familySizeMale || '',
            familySizeFemale: appDoc.familySizeFemale || '',
            educationLevel: appDoc.educationLevel || '',
            email: appDoc.email || profile.email || '',
            phone: appDoc.phone || '',
            address: appDoc.address || '',
            addressSubCity: appDoc.addressSubCity || '',
            addressWoreda: appDoc.addressWoreda || '',
            addressKebele: appDoc.addressKebele || '',
            addressLandmark: appDoc.addressLandmark || '',
            addressHouseNo: appDoc.addressHouseNo || '',
            occupation: appDoc.occupation || '',
            workExperience: appDoc.workExperience || '',
            office: appDoc.office || '',
            position: appDoc.position || '',
            monthlyIncome: String(appDoc.monthlyIncome || ''),
            monthlySavingsGoal: String(appDoc.monthlySavingsGoal || ''),
            sharesToBuy: String(appDoc.sharesToBuy || '2'),
            emergencyName: appDoc.emergencyName || '',
            emergencySubCity: appDoc.emergencySubCity || '',
            emergencyWoreda: appDoc.emergencyWoreda || '',
            emergencyKebele: appDoc.emergencyKebele || '',
            emergencyHouseNo: appDoc.emergencyHouseNo || '',
            emergencyPhone: appDoc.emergencyPhone || '',
            heirName: appDoc.heirName || '',
            heirWoreda: appDoc.heirWoreda || '',
            heirKebele: appDoc.heirKebele || '',
            heirHouseNo: appDoc.heirHouseNo || '',
            heirArea: appDoc.heirArea || '',
            photoURL: appDoc.photoURL || '',
            idCardURL: appDoc.idCardURL || '',
            idCardBackURL: appDoc.idCardBackURL || '',
            signatureURL: appDoc.signatureURL || '',
            guarantors: appDoc.guarantors || [{ name: '', phone: '', relationship: '' }]
          });
        }
      } catch (err) {
        console.error("Error fetching existing application:", err);
      } finally {
        setFetching(false);
      }
    };
    fetchExistingData();
  }, [profile]);

  const photoInputRef = useRef<HTMLInputElement>(null);
  const idCardInputRef = useRef<HTMLInputElement>(null);
  const idCardBackInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);

  // Removed base64 compressImage in favor of backend file uploads

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: 'photoURL' | 'idCardURL' | 'idCardBackURL' | 'signatureURL') => {
    const file = e.target.files?.[0];
    if (file) {
      if (!formData.email) {
        alert("Please enter your email address first before uploading files.");
        if (e.target) e.target.value = '';
        return;
      }

      setCropperFile(file);
      setCropperField(field);
      setCropperOpen(true);
      
      // Reset input
      if (e.target) e.target.value = '';
    }
  };

  const handleCropComplete = async (croppedFile: File) => {
    if (!cropperField) return;
    
    setProcessingImage(true);
    setError(null);
    try {
      let category = 'misc';
      if (cropperField === 'photoURL') category = 'memberphoto';
      else if (cropperField === 'idCardURL' || cropperField === 'idCardBackURL') category = 'id_card';
      else if (cropperField === 'signatureURL') category = 'signature';
      
      const originalName = cropperFile?.name.replace(/\.[^/.]+$/, "") || "cropped";
      const identifier = `${formData.email}-${cropperField}-${originalName}`;
      const uploadedUrl = await uploadFile(croppedFile, category, identifier);
      
      setFormData(prev => ({ ...prev, [cropperField]: uploadedUrl }));
    } catch (err) {
      console.error("Error processing image:", err);
      setError("Failed to process image. Please try again.");
    } finally {
      setProcessingImage(false);
      setCropperOpen(false);
      setCropperFile(null);
      setCropperField(null);
    }
  };

  const handleGuarantorChange = (index: number, field: string, value: string) => {
    const newGuarantors = [...formData.guarantors];
    newGuarantors[index] = { ...newGuarantors[index], [field]: value };
    setFormData({ ...formData, guarantors: newGuarantors });
  };

  const addGuarantor = () => {
    setFormData({
      ...formData,
      guarantors: [...formData.guarantors, { name: '', phone: '', relationship: '' }]
    });
  };

  const removeGuarantor = (index: number) => {
    if (formData.guarantors.length <= 1) return;
    const newGuarantors = formData.guarantors.filter((_, i) => i !== index);
    setFormData({ ...formData, guarantors: newGuarantors });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    if (Number(formData.sharesToBuy) < 2) {
      setError("The minimum number of shares you can purchase is 2.");
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      // Enforce email and phone uniqueness
      const [emailCheck, phoneCheck] = await Promise.all([
        queryDocs('membershipApplications', [
          { type: 'where', field: 'email', op: '==', value: formData.email }
        ]),
        queryDocs('membershipApplications', [
          { type: 'where', field: 'phone', op: '==', value: formData.phone }
        ])
      ]);

      const isDuplicateEmail = emailCheck.some(doc => doc.id !== applicationId);
      const isDuplicatePhone = phoneCheck.some(doc => doc.id !== applicationId);

      if (isDuplicateEmail) {
        setDuplicateField('email');
        window.alert("A membership application with this email address already exists. Please use a different email.");
        setLoading(false);
        return;
      }

      if (isDuplicatePhone) {
        setDuplicateField('phone');
        window.alert("A membership application with this phone number already exists. Please use a different phone number.");
        setLoading(false);
        return;
      }

      setDuplicateField(null);

      const appData: any = {
        fullName: formData.fullName,
        gender: formData.gender,
        birthDate: formData.birthDate,
        age: (() => {
          if (!formData.birthDate) return 0;
          const birth = new Date(formData.birthDate);
          const today = new Date();
          let calculatedAge = today.getFullYear() - birth.getFullYear();
          const m = today.getMonth() - birth.getMonth();
          if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) {
            calculatedAge--;
          }
          return calculatedAge;
        })(),
        maritalStatus: formData.maritalStatus,
        familySizeMale: Number(formData.familySizeMale),
        familySizeFemale: Number(formData.familySizeFemale),
        educationLevel: formData.educationLevel,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        addressSubCity: formData.addressSubCity,
        addressWoreda: formData.addressWoreda,
        addressKebele: formData.addressKebele,
        addressLandmark: formData.addressLandmark,
        addressHouseNo: formData.addressHouseNo,
        occupation: formData.occupation,
        workExperience: formData.workExperience,
        office: formData.office,
        position: formData.position,
        monthlyIncome: Number(formData.monthlyIncome),
        monthlySavingsGoal: Number(formData.monthlySavingsGoal),
        sharesToBuy: Number(formData.sharesToBuy),
        emergencyName: formData.emergencyName,
        emergencySubCity: formData.emergencySubCity,
        emergencyWoreda: formData.emergencyWoreda,
        emergencyKebele: formData.emergencyKebele,
        emergencyHouseNo: formData.emergencyHouseNo,
        emergencyPhone: formData.emergencyPhone,
        heirName: formData.heirName,
        heirWoreda: formData.heirWoreda,
        heirKebele: formData.heirKebele,
        heirHouseNo: formData.heirHouseNo,
        heirArea: formData.heirArea,
        photoURL: formData.photoURL,
        idCardURL: formData.idCardURL,
        idCardBackURL: formData.idCardBackURL,
        signatureURL: formData.signatureURL,
        guarantors: formData.guarantors,
        updatedAt: Timestamp.now()
      };

      let existingUserId = profile.uid;
      
      if (staffMode) {
        existingUserId = 'unlinked';
        if (formData.email) {
          const userSnap = await queryDocs('users', [
            { type: 'where', field: 'email', op: '==', value: formData.email }
          ]);
          if (userSnap.length > 0) {
            existingUserId = userSnap[0].id;
          }
        }
      }

      if (applicationId) {
        await setDoc('membershipApplications', applicationId, appData, true);
      } else {
        await addDoc('membershipApplications', {
          ...appData,
          userId: existingUserId,
          status: staffMode ? 'approved' : 'pending',
          appliedAt: Timestamp.now()
        });
      }

      if (!staffMode) {
        await setDoc('users', profile.uid, { 
          membershipStatus: profile.membershipStatus || 'pending',
          kycStatus: profile.kycStatus || 'pending',
          photoURL: formData.photoURL
        }, true);
      } else if (existingUserId !== 'unlinked') {
        // If we found an existing user in staff mode, update their status to approved
        await setDoc('users', existingUserId, {
          membershipStatus: 'approved',
          isMember: true,
          photoURL: formData.photoURL || ''
        }, true);
      }

      onSuccess();
    } catch (err: any) {
      console.error(err);
      setError("Failed to submit application. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={32} className="animate-spin text-brand-primary" />
      </div>
    );
  }

  if (!staffMode && profile?.isMember && profile?.canEditProfile === false) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center space-y-8">
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-red-100">
          <Ban size={48} />
        </div>
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-slate-950">Profile Editing Locked</h2>
          <p className="text-slate-600 leading-relaxed">
            Your profile has been locked by an administrator. You cannot edit your information at this time. Please contact support if you need to make changes.
          </p>
        </div>
        <Button variant="outline" onClick={onCancel} className="rounded-xl px-8">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  if (!staffMode && profile?.membershipStatus === 'suspended') {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center space-y-8">
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-red-100">
          <Ban size={48} />
        </div>
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-slate-950">Membership Suspended</h2>
          <p className="text-slate-600 leading-relaxed">
            Your Amarach SACCO membership is currently suspended. Please contact the administration for more information or to resolve any pending issues.
          </p>
        </div>
        <Button variant="outline" onClick={onCancel} className="rounded-xl px-8">
          Back to Dashboard
        </Button>
      </div>
    );
  }

  if (!staffMode && profile?.membershipStatus === 'pending') {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4 text-center space-y-8">
        <div className="w-24 h-24 bg-orange-50 text-orange-500 rounded-full flex items-center justify-center mx-auto shadow-lg shadow-orange-100">
          <Loader2 size={48} className="animate-spin" />
        </div>
        <div className="space-y-4">
          <h2 className="text-3xl font-bold text-slate-950">Application Under Review</h2>
          <p className="text-slate-600 leading-relaxed">
            Thank you for applying for Amarach SACCO membership! Our team is currently reviewing your documents and financial information. 
            This process typically takes 24-48 hours.
          </p>
        </div>
        <Card className="p-6 bg-slate-50 border-slate-100">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500 font-medium">Application Status</span>
            <Badge variant="warning" className="px-3 py-1">Pending Approval</Badge>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between text-sm">
            <span className="text-slate-500 font-medium">Applied On</span>
            <span className="text-slate-900 font-bold">Just now</span>
          </div>
        </Card>
        <Button variant="outline" onClick={onCancel} className="rounded-xl px-8">
          Back to Home
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-20">
      <header className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-slate-950 tracking-tight">
          {profile?.isMember ? "Update Membership Information" : "Membership Registration"}
        </h1>
        <p className="text-slate-600 max-w-2xl mx-auto">
          {profile?.isMember 
            ? "Keep your records up to date. Update your personal, professional, or financial information below."
            : "Join Amarach SACCO today. Complete the form below with your personal and financial details to begin your journey toward financial freedom."
          }
        </p>
      </header>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 text-red-600 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-2">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Document Uploads */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="p-6 border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors group relative overflow-hidden">
            <input 
              type="file" 
              ref={photoInputRef}
              onChange={(e) => handleFileChange(e, 'photoURL')}
              accept="image/*"
              className="hidden"
            />
            <div 
              onClick={() => !processingImage && photoInputRef.current?.click()}
              className={cn(
                "flex flex-col items-center justify-center gap-3 cursor-pointer py-4",
                processingImage && "opacity-50 cursor-not-allowed"
              )}
            >
              {formData.photoURL ? (
                <img src={getImageUrl(formData.photoURL)} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-xl" />
              ) : (
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all">
                  {processingImage ? <Loader2 size={40} className="animate-spin" /> : <User size={40} />}
                </div>
              )}
              <div className="text-center">
                <p className="text-sm font-bold text-slate-900">Personal Photo</p>
                <p className="text-xs text-slate-500 mt-1">Passport-size photo</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors group relative overflow-hidden">
            <input 
              type="file" 
              ref={idCardInputRef}
              onChange={(e) => handleFileChange(e, 'idCardURL')}
              accept="image/*"
              className="hidden"
            />
            <div 
              onClick={() => !processingImage && idCardInputRef.current?.click()}
              className={cn(
                "flex flex-col items-center justify-center gap-3 cursor-pointer py-4",
                processingImage && "opacity-50 cursor-not-allowed"
              )}
            >
              {formData.idCardURL ? (
                <img src={getImageUrl(formData.idCardURL)} alt="ID Card Front" className="w-full h-32 object-contain rounded-lg border border-slate-100 shadow-sm" />
              ) : (
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all">
                  {processingImage ? <Loader2 size={40} className="animate-spin" /> : <CreditCard size={40} />}
                </div>
              )}
              <div className="text-center">
                <p className="text-sm font-bold text-slate-900">ID Front Side</p>
                <p className="text-xs text-slate-500 mt-1">Clear image of your ID front</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors group relative overflow-hidden">
            <input 
              type="file" 
              ref={idCardBackInputRef}
              onChange={(e) => handleFileChange(e, 'idCardBackURL')}
              accept="image/*"
              className="hidden"
            />
            <div 
              onClick={() => !processingImage && idCardBackInputRef.current?.click()}
              className={cn(
                "flex flex-col items-center justify-center gap-3 cursor-pointer py-4",
                processingImage && "opacity-50 cursor-not-allowed"
              )}
            >
              {formData.idCardBackURL ? (
                <img src={getImageUrl(formData.idCardBackURL)} alt="ID Card Back" className="w-full h-32 object-contain rounded-lg border border-slate-100 shadow-sm" />
              ) : (
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all">
                  {processingImage ? <Loader2 size={40} className="animate-spin" /> : <CreditCard size={40} />}
                </div>
              )}
              <div className="text-center">
                <p className="text-sm font-bold text-slate-900">ID Back Side</p>
                <p className="text-xs text-slate-500 mt-1">(Optional) Back of your ID</p>
              </div>
            </div>
          </Card>

          <Card className="p-6 border-2 border-dashed border-slate-200 hover:border-blue-400 transition-colors group relative overflow-hidden">
            <input 
              type="file" 
              ref={signatureInputRef}
              onChange={(e) => handleFileChange(e, 'signatureURL')}
              accept="image/*"
              className="hidden"
            />
            <div 
              onClick={() => !processingImage && signatureInputRef.current?.click()}
              className={cn(
                "flex flex-col items-center justify-center gap-3 cursor-pointer py-4",
                processingImage && "opacity-50 cursor-not-allowed"
              )}
            >
              {formData.signatureURL ? (
                <img src={getImageUrl(formData.signatureURL)} alt="Signature" className="w-full h-32 object-contain rounded-lg border border-slate-100 shadow-sm" />
              ) : (
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-500 transition-all">
                  {processingImage ? <Loader2 size={40} className="animate-spin" /> : <ShieldCheck size={40} />}
                </div>
              )}
              <div className="text-center">
                <p className="text-sm font-bold text-slate-900">Your Signature</p>
                <p className="text-xs text-slate-500 mt-1">Upload an image of your signature</p>
              </div>
            </div>
          </Card>
        </section>

        {/* Personal Information */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
              <User size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Personal Information</h2>
              <p className="text-xs text-slate-500">Your basic identity details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Full Name (including grandfather's name) / ሙሉ ስም (ከአያት ስም ጋር) <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  required
                  type="text" 
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Full name with grandfather's name"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Gender / ጾታ <span className="text-red-500 ml-1">*</span></label>
              <select 
                value={formData.gender}
                onChange={(e) => setFormData({...formData, gender: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
              >
                <option value="">Select Gender (ጾታ ይምረጡ)</option>
                <option value="Male">Male (ወንድ)</option>
                <option value="Female">Female (ሴት)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Birth Date / የልደት ቀን <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="date" 
                value={formData.birthDate}
                onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Marital Status / የጋብቻ ሁኔታ <span className="text-red-500 ml-1">*</span></label>
              <select 
                value={formData.maritalStatus}
                onChange={(e) => setFormData({...formData, maritalStatus: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all bg-white"
              >
                <option value="">Select Status (ሁኔታ ይምረጡ)</option>
                <option value="Single">Single (ያላገባ/ች)</option>
                <option value="Married">Married (ያገባ/ች)</option>
                <option value="Divorced">Divorced (የፈታ/ች)</option>
                <option value="Widowed">Widowed (ባለቤቱ የሞተበት/ባት)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Education Level / የትምህርት ደረጃ</label>
              <input 
                type="text" 
                value={formData.educationLevel}
                onChange={(e) => setFormData({...formData, educationLevel: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. Degree, Diploma, Master's"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Family Size (Female) / የቤተሰብ ብዛት (ሴት)</label>
              <input 
                type="number" 
                value={formData.familySizeFemale}
                onChange={(e) => setFormData({...formData, familySizeFemale: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Female members"
                min="0"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Family Size (Male) / የቤተሰብ ብዛት (ወንድ)</label>
              <input 
                type="number" 
                value={formData.familySizeMale}
                onChange={(e) => setFormData({...formData, familySizeMale: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Male members"
                min="0"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Email Address / ኢሜይል <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all ${duplicateField === 'email' ? 'border-red-500 bg-red-50 ring-2 ring-red-500/20 text-red-900' : 'border-slate-200 focus:ring-2 focus:ring-blue-500'}`}
                  placeholder="email@example.com"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Phone Number / ስልክ ቁጥር <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  required
                  type="tel" 
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all ${duplicateField === 'phone' ? 'border-red-500 bg-red-50 ring-2 ring-red-500/20 text-red-900' : 'border-slate-200 focus:ring-2 focus:ring-blue-500'}`}
                  placeholder="+251 ..."
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Residential Address */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-orange-50 rounded-xl flex items-center justify-center text-orange-600">
              <MapPin size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Residential Address</h2>
              <p className="text-xs text-slate-500">Where do you live currently?</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Sub-city / ክፍለ ከተማ <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.addressSubCity}
                onChange={(e) => setFormData({...formData, addressSubCity: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. Bole"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Woreda / ወረዳ <span className="text-red-500 ml-1">*</span></label>
                <input 
                  type="text" 
                  value={formData.addressWoreda}
                  onChange={(e) => setFormData({...formData, addressWoreda: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Woreda"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Kebele / ቀበሌ <span className="text-red-500 ml-1">*</span></label>
                <input 
                  type="text" 
                  value={formData.addressKebele}
                  onChange={(e) => setFormData({...formData, addressKebele: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Kebele"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">House Number / የቤት ቁጥር <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.addressHouseNo}
                onChange={(e) => setFormData({...formData, addressHouseNo: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="House No."
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Special Area / Landmark / ልዩ ቦታ / መለያ</label>
              <input 
                type="text" 
                value={formData.addressLandmark}
                onChange={(e) => setFormData({...formData, addressLandmark: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Near e.g. ABC Plaza"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Full Postal Address (Optional) / ፖስታ ቁጥር (አማራጭ)</label>
              <textarea 
                value={formData.address}
                onChange={(e) => setFormData({...formData, address: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all h-20 resize-none"
                placeholder="Detailed address with block, villa number, etc."
              />
            </div>
          </div>
        </Card>

        {/* Professional Background */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <Briefcase size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Professional Background</h2>
              <p className="text-xs text-slate-500">Your career and employment details</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Profession Type / የሙያ ዓይነት <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.occupation}
                onChange={(e) => setFormData({...formData, occupation: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. Software Engineer, Trader"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Years of Experience / የስራ ልምድ በዓመት</label>
              <input 
                type="text" 
                value={formData.workExperience}
                onChange={(e) => setFormData({...formData, workExperience: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. 5 Years"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Office / Working Place / መስሪያ ቤት/የስራ ቦታ</label>
              <input 
                type="text" 
                value={formData.office}
                onChange={(e) => setFormData({...formData, office: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Company Name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Job Position / የስራ መደብ</label>
              <input 
                type="text" 
                value={formData.position}
                onChange={(e) => setFormData({...formData, position: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Current Role"
              />
            </div>
          </div>
        </Card>

        {/* Emergency Contact */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-red-50 rounded-xl flex items-center justify-center text-red-600">
              <Phone size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Emergency Contact</h2>
              <p className="text-xs text-slate-500">In case of any emergency, who should we contact?</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Emergency Contact Full Name / የድንገተኛ ጊዜ ተጠሪ ሙሉ ስም <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.emergencyName}
                onChange={(e) => setFormData({...formData, emergencyName: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Full Name"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Sub-city / ክፍለ ከተማ <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.emergencySubCity}
                onChange={(e) => setFormData({...formData, emergencySubCity: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Sub-city"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Woreda / ወረዳ <span className="text-red-500 ml-1">*</span></label>
                <input 
                  type="text" 
                  value={formData.emergencyWoreda}
                  onChange={(e) => setFormData({...formData, emergencyWoreda: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Woreda"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Kebele / ቀበሌ <span className="text-red-500 ml-1">*</span></label>
                <input 
                  type="text" 
                  value={formData.emergencyKebele}
                  onChange={(e) => setFormData({...formData, emergencyKebele: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Kebele"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">House Number / የቤት ቁጥር <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.emergencyHouseNo}
                onChange={(e) => setFormData({...formData, emergencyHouseNo: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="House No."
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Emergency Phone Number / የድንገተኛ ጊዜ ተጠሪ ስልክ ቁጥር <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="tel" 
                value={formData.emergencyPhone}
                onChange={(e) => setFormData({...formData, emergencyPhone: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="+251 ..."
              />
            </div>
          </div>
        </Card>

        {/* Heir / Beneficiary Information */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-pink-50 rounded-xl flex items-center justify-center text-pink-600">
              <Users size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Heir (Beneficiary) Information</h2>
              <p className="text-xs text-slate-500">Who should inherit your shares according to the by-laws?</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Heir Full Name / የህጋዊ ወራሽ ሙሉ ስም <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.heirName}
                onChange={(e) => setFormData({...formData, heirName: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Full Name"
              />
            </div>
            <div className="grid grid-cols-3 gap-4 md:col-span-2">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Woreda / ወረዳ <span className="text-red-500 ml-1">*</span></label>
                <input 
                  type="text" 
                  value={formData.heirWoreda}
                  onChange={(e) => setFormData({...formData, heirWoreda: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Woreda"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Kebele / ቀበሌ <span className="text-red-500 ml-1">*</span></label>
                <input 
                  type="text" 
                  value={formData.heirKebele}
                  onChange={(e) => setFormData({...formData, heirKebele: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Kebele"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">House No. / የቤት ቁጥር</label>
                <input 
                  type="text" 
                  value={formData.heirHouseNo}
                  onChange={(e) => setFormData({...formData, heirHouseNo: e.target.value})}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="H.No"
                />
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Area Name / የሰፈር ስም <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="text" 
                value={formData.heirArea}
                onChange={(e) => setFormData({...formData, heirArea: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Area/Neighborhood Name"
              />
            </div>
          </div>
        </Card>

        {/* Membership Shares */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <Plus size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Membership Shares</h2>
              <p className="text-xs text-slate-500">Number of shares you want to purchase</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Number of Shares / የእጣ ብዛት <span className="text-red-500 ml-1">*</span></label>
              <input 
                type="number" 
                value={formData.sharesToBuy}
                onChange={(e) => setFormData({...formData, sharesToBuy: e.target.value})}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="e.g. 10"
                min="2"
              />
              <p className="text-[10px] text-slate-400 italic">One share price is 1000 ETB.</p>
            </div>
            <div className="bg-emerald-50 p-4 rounded-xl flex flex-col justify-center">
              <span className="text-xs text-emerald-700 font-bold uppercase tracking-wider">Total Investment</span>
              <span className="text-2xl font-bold text-emerald-900">{(Number(formData.sharesToBuy) * 1000).toLocaleString()} ETB</span>
            </div>
          </div>
        </Card>

        {/* Financial Information */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center text-green-600">
              <DollarSign size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-950">Financial Commitment</h2>
              <p className="text-xs text-slate-500">Income and savings goals</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Estimated Monthly Income (ETB) / የወር ገቢ በብር <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="number" 
                  value={formData.monthlyIncome}
                  onChange={(e) => setFormData({...formData, monthlyIncome: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Guaranteed Monthly Savings (ETB) / በየወሩ ለመቆጠብ ቃል የሚገቡት መጠን በብር <span className="text-red-500 ml-1">*</span></label>
              <div className="relative">
                <PiggyBank className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="number" 
                  value={formData.monthlySavingsGoal}
                  onChange={(e) => setFormData({...formData, monthlySavingsGoal: e.target.value})}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  placeholder="Minimum commitment"
                />
              </div>
              <p className="text-[10px] text-slate-400 italic">This is the amount you commit to save every month.</p>
            </div>
          </div>
        </Card>

        {/* Guarantors */}
        <Card className="p-8 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-50">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-50 rounded-xl flex items-center justify-center text-purple-600">
                <Users size={20} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-950">Guarantors</h2>
                <p className="text-xs text-slate-500">Existing members who can vouch for you</p>
              </div>
            </div>
            <Button 
              type="button" 
              variant="outline" 
              size="sm" 
              onClick={addGuarantor}
              className="rounded-full text-xs gap-1"
            >
              <Plus size={14} /> Add Guarantor
            </Button>
          </div>

          <div className="space-y-4">
            {formData.guarantors.map((guarantor, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl relative group">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Name / ስም <span className="text-red-500 ml-1">*</span></label>
                  <input 
                    type="text" 
                    value={guarantor.name}
                    onChange={(e) => handleGuarantorChange(index, 'name', e.target.value)}
                    className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Full Name"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Phone / ስልክ <span className="text-red-500 ml-1">*</span></label>
                  <input 
                    type="tel" 
                    value={guarantor.phone}
                    onChange={(e) => handleGuarantorChange(index, 'phone', e.target.value)}
                    className="w-full bg-white px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="+251 ..."
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase">Relationship / ዝምድና <span className="text-red-500 ml-1">*</span></label>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={guarantor.relationship}
                      onChange={(e) => handleGuarantorChange(index, 'relationship', e.target.value)}
                      className="flex-1 bg-white px-3 py-2 rounded-lg border border-slate-200 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g. Colleague"
                    />
                    {formData.guarantors.length > 1 && (
                      <button 
                        type="button" 
                        onClick={() => removeGuarantor(index)}
                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-8">
          <div className="flex-1 space-y-4">
            <p className="text-xs text-slate-600 leading-relaxed max-w-2xl">
              እኔ ስሜ ከላይ የተመለከተዉ አመልካች የኅብረት ስራ ማህበሩን አላማ ተግባር በትክክል የተገነዘብኩ እና በመተዳደርያ ደንቡ የተዘረዘሩትን ድንጋጌዎች ለመተግበር የተስማማሁ ስለሆነ ማህበሩ በአባልነት እንዲቀበለኝ በትህትና እጠይቃለሁ፡፡
            </p>
            <p className="text-[10px] text-slate-400 italic">
              By submitting this application, you agree to Amarach SACCO's terms and conditions and authorize us to verify the information provided.
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Button type="button" variant="ghost" onClick={onCancel} className="flex-1 sm:flex-none rounded-xl">
              Cancel
            </Button>
            <Button type="submit" disabled={loading || processingImage} className="flex-1 sm:flex-none rounded-xl bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-900/20">
              {loading || processingImage ? (
                <Loader2 size={18} className="animate-spin mr-2" />
              ) : (
                <ShieldCheck size={18} className="mr-2" />
              )}
              {processingImage ? "Processing..." : (profile?.isMember ? "Update Information" : "Submit Application")}
            </Button>
          </div>
        </div>
      </form>

      <ImageCropperModal
        isOpen={cropperOpen}
        onClose={() => {
          setCropperOpen(false);
          setCropperFile(null);
          setCropperField(null);
        }}
        imageFile={cropperFile}
        onCropComplete={handleCropComplete}
        aspectRatio={
          cropperField === 'photoURL' ? 1 : 
          cropperField === 'signatureURL' ? 3 / 1 : 
          cropperField === 'idCardURL' || cropperField === 'idCardBackURL' ? 1.586 : 
          undefined
        }
      />
    </div>
  );
};
