import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, collection, query, where, getDocs, updateDoc, addDoc, Timestamp } from '../../lib/db';
import { db } from '../../lib/db';
import { getImageUrl } from '../../lib/api';
import { UserProfile } from '../../types';
import { Card, Button, Badge } from '../../components/ui';
import { 
  User as UserIcon, Mail, CheckCircle, XCircle, FileText, 
  Phone, MapPin, Briefcase, Users as UsersIcon, ArrowLeft, 
  Download, Loader2, Calendar, Shield, Activity, PiggyBank, Printer, MessageSquare
} from 'lucide-react';
import jsPDF from 'jspdf';
import { useAuth } from '../../App';

export const MemberDetailPage = () => {
  const { uid } = useParams();
  const navigate = useNavigate();
  const { isStaff, isAdmin } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [application, setApplication] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  const [messageOpen, setMessageOpen] = useState(false);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!uid) return;
      try {
        setLoading(true);
        const userDoc = await getDoc(doc(db, 'users', uid));
        let fetchedProfile = null;
        if (userDoc.exists()) {
          fetchedProfile = userDoc.data() as UserProfile;
          setProfile(fetchedProfile);
        }

        const q = query(collection(db, 'membershipApplications'), where('userId', '==', uid));
        const snap = await getDocs(q);
        if (!snap.empty) {
          const appData = snap.docs[0].data();
          setApplication(appData);
          
          if (!fetchedProfile) {
            setProfile({
              uid: uid,
              displayName: appData.fullName || 'Unknown',
              email: appData.email || '',
              photoURL: appData.photoURL || '',
              role: 'visitor',
              kycStatus: 'pending',
              isMember: false,
              membershipStatus: 'pending',
              totalVisits: 0,
              createdAt: appData.appliedAt || new Date().toISOString(),
              lastLogin: new Date().toISOString() as any
            } as unknown as UserProfile);
          }
        }
      } catch (err) {
        console.error("Error fetching member details:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [uid]);

  const handleAction = async (status: 'approved' | 'rejected') => {
    if (!uid) return;
    try {
      setActionLoading(true);
      await updateDoc(doc(db, 'users', uid), {
        membershipStatus: status,
        isMember: status === 'approved'
      });
      setProfile(prev => prev ? { ...prev, membershipStatus: status, isMember: status === 'approved' } : null);
    } catch (err) {
      console.error("Error updating membership status:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSendMessage = async () => {
    if (!uid || !messageTitle.trim() || !messageBody.trim()) return;
    try {
      setSendingMessage(true);
      await addDoc(collection(db, 'user_notifications'), {
        userId: uid,
        title: messageTitle,
        message: messageBody,
        type: 'correction',
        isRead: false,
        createdAt: Timestamp.now()
      });
      setMessageOpen(false);
      setMessageTitle('');
      setMessageBody('');
      alert('Message sent successfully!');
    } catch (err) {
      console.error("Error sending message:", err);
      alert('Failed to send message.');
    } finally {
      setSendingMessage(false);
    }
  };

  const exportPDF = async () => {
    if (!profile) return;
    setExporting(true);
    // Give React time to re-render the view with export-specific UI (like showing print headers)
    await new Promise(resolve => setTimeout(resolve, 100));
    try {
      const content = document.getElementById('printable-area');
      if (!content) throw new Error("Printable content not found");

      // We use html-to-image because html2canvas struggles with Tailwind v4 okclh colors
      const { toJpeg } = await import('html-to-image');
      
      const imgData = await toJpeg(content, { 
        quality: 0.95, 
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        filter: (node) => {
          const excludeClasses = ['print:hidden'];
          if (node.classList && typeof node.classList.contains === 'function') {
            for (const cls of excludeClasses) {
              if (node.classList.contains(cls)) return false;
            }
          }
          return true;
        }
      });
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      // Calculate aspect ratio height based on original DOM element dimensions
      const canvasWidth = content.offsetWidth * 2;
      const canvasHeight = content.offsetHeight * 2;
      const pdfHeight = (canvasHeight * pdfWidth) / canvasWidth;

      // Handle multi-page if the content is taller than one A4 page
      let heightLeft = pdfHeight;
      let position = 0;
      const pageHeight = pdf.internal.pageSize.getHeight();

      pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - pdfHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'JPEG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(`Member_${profile.displayName.replace(/\s+/g, '_')}_${profile.uid.slice(0, 5)}.pdf`);
    } catch (err) {
      console.error("Error exporting PDF:", err);
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4">
        <Loader2 size={48} className="animate-spin text-blue-600" />
        <p className="text-slate-500 font-medium">Loading member details...</p>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-xl font-bold text-slate-900">Member not found</p>
        <Button onClick={() => navigate(-1)} variant="outline">Go Back</Button>
      </div>
    );
  }

  return (
    <div id="printable-area" className="space-y-8 pb-10 print:space-y-0 print:pb-0 bg-white">
      {/* Print only header */}
      <div className={`${exporting ? '' : 'hidden print:block'} mb-8 border-b-2 border-slate-900 pb-6`}>
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black tracking-tighter text-slate-900">AMARACH SACCO</h1>
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-xs">Official Membership Record</p>
          <div className="flex justify-center gap-4 text-[10px] text-slate-400 font-medium">
            <span>Date: {new Date().toLocaleDateString()}</span>
            <span>Ref: {profile.uid.slice(0, 8).toUpperCase()}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      {!exporting && (
        <div className="flex items-center justify-between print:hidden">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-medium group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Back to Directory
          </button>
          <div className="flex gap-2">
            {(isStaff || isAdmin) && (
              <Button
                onClick={() => setMessageOpen(true)}
                variant="outline"
                className="rounded-xl gap-2 h-10 border-orange-200 text-orange-600 hover:bg-orange-50 hover:text-orange-700"
              >
                <MessageSquare size={18} />
                Send Message
              </Button>
            )}
            <Button 
              onClick={handlePrint}
              variant="outline"
              className="rounded-xl gap-2 h-10"
            >
              <Printer size={18} />
              Print Document
            </Button>
            <Button 
              onClick={exportPDF} 
              disabled={exporting}
              className="rounded-xl gap-2 h-10 shadow-lg shadow-blue-900/10"
            >
              <Download size={18} />
              Export PDF
            </Button>
          </div>
        </div>
      )}

      {/* Amharic Declaration - put back original text since it works now */}

      <div className="flex flex-col gap-8 print:block print:space-y-6">
        {/* Top: Profile Overview - Centered */}
        <div className="flex flex-col items-center text-center space-y-6">
          <Card className="p-6 w-full max-w-2xl shadow-sm border-slate-100 print:shadow-none print:border-0 print:p-0">
            <div className="flex flex-col items-center gap-6">
              <div className="relative">
                <img 
                  src={getImageUrl(application?.photoURL) || profile.photoURL || `https://ui-avatars.com/api/?name=${profile.displayName}`} 
                  className="w-40 h-40 rounded-3xl object-cover border-4 border-white shadow-xl print:w-32 print:h-32" 
                  alt="" 
                />
                <div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white p-1.5 rounded-full border-4 border-white shadow-lg print:hidden">
                  <CheckCircle size={20} />
                </div>
              </div>
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">{profile.displayName}</h2>
                <div className="flex items-center justify-center gap-3 mt-3">
                  <Badge variant={
                    (application?.status || profile.membershipStatus) === 'approved' ? 'success' : 
                    (application?.status || profile.membershipStatus) === 'pending' ? 'warning' : 
                    (application?.status || profile.membershipStatus) === 'rejected' ? 'destructive' : 
                    'default'
                  } className="rounded-lg px-6 py-1.5 text-xs font-bold uppercase tracking-wider">
                    {(application?.status || profile.membershipStatus || 'NONE').toUpperCase()}
                  </Badge>
                  <span className="text-slate-400 text-xs font-bold border-l pl-3 border-slate-200">
                    ID: {profile.uid.slice(0, 8).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {(isStaff || isAdmin) && application?.status === 'pending' && (
            <Card className="p-6 w-full max-w-md space-y-4 bg-blue-50 border-blue-100 shadow-sm print:hidden">
              <h3 className="font-bold text-blue-900">Review Application</h3>
              <p className="text-xs text-blue-700">Please verify all uploaded documents before making a decision.</p>
              <div className="flex gap-3">
                <Button 
                  onClick={() => handleAction('rejected')} 
                  disabled={actionLoading}
                  variant="outline" 
                  className="flex-1 text-red-600 border-red-100 hover:bg-red-50 rounded-xl font-bold"
                >
                  {actionLoading ? <Loader2 className="animate-spin" /> : 'Reject'}
                </Button>
                <Button 
                  onClick={() => handleAction('approved')} 
                  disabled={actionLoading}
                  className="flex-2 bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-lg shadow-emerald-900/20 font-bold"
                >
                  {actionLoading ? <Loader2 className="animate-spin" /> : 'Approve Application'}
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Main Content: Details */}
        <div className="space-y-8 print:space-y-4">
          {!application ? (
            <Card className="p-20 text-center space-y-4 border-dashed border-2 border-slate-200 print:p-10">
              <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300 print:hidden">
                <FileText size={32} />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-900">No Application Data found</p>
                <p className="text-slate-500 text-sm max-w-xs mx-auto">This user has not yet submitted the full membership application form.</p>
              </div>
            </Card>
          ) : (
            <>
              {/* Information Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:grid-cols-2 print:gap-4 print:text-xs">
                {/* Personal Info */}
                <Card className="p-6 space-y-6 shadow-sm border-slate-100 hover:shadow-md transition-shadow print:shadow-none print:border print:p-4 print:space-y-3">
                  <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2 print:border-slate-200">
                    <UserIcon size={18} className="text-blue-500 print:hidden" /> Personal Identity
                  </h4>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm print:text-[10px] print:gap-y-2">
                    <InfoItem label="Full Name" value={application.fullName} />
                    <InfoItem label="Gender" value={application.gender} />
                    <InfoItem label="Birth Date" value={application.birthDate || 'N/A'} />
                    <InfoItem label="Age" value={application.age} />
                    <InfoItem label="Marital Status" value={application.maritalStatus} />
                    <InfoItem label="Education" value={application.educationLevel} />
                    <InfoItem label="Family (M/F)" value={`${application.familySizeMale} / ${application.familySizeFemale}`} />
                  </div>
                </Card>

                {/* Contact Info */}
                <Card className="p-6 space-y-6 shadow-sm border-slate-100 hover:shadow-md transition-shadow print:shadow-none print:border print:p-4 print:space-y-3">
                  <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2 print:border-slate-200">
                    <Phone size={18} className="text-orange-500 print:hidden" /> Contact & Residence
                  </h4>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm print:text-[10px] print:gap-y-2">
                    <InfoItem label="Email" value={application.email} />
                    <InfoItem label="Phone" value={application.phone} />
                    <InfoItem label="Address" value={application.address} />
                    <InfoItem label="Sub-city" value={application.addressSubCity} />
                    <InfoItem label="Woreda" value={application.addressWoreda} />
                    <InfoItem label="Kebele" value={application.addressKebele} />
                    <InfoItem label="House No" value={application.addressHouseNo} />
                    <InfoItem label="Landmark" value={application.addressLandmark} />
                  </div>
                </Card>

                {/* Professional Info */}
                <Card className="p-6 space-y-6 shadow-sm border-slate-100 hover:shadow-md transition-shadow print:shadow-none print:border print:p-4 print:space-y-3">
                  <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2 print:border-slate-200">
                    <Briefcase size={18} className="text-indigo-500 print:hidden" /> Professional Status
                  </h4>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm print:text-[10px] print:gap-y-2">
                    <InfoItem label="Occupation" value={application.occupation} />
                    <InfoItem label="Office" value={application.office} />
                    <InfoItem label="Position" value={application.position} />
                    <InfoItem label="Experience" value={application.workExperience} />
                    <InfoItem label="Income" value={`${application.monthlyIncome?.toLocaleString()} ETB`} />
                  </div>
                </Card>

                {/* Financial Goals */}
                <Card className="p-6 space-y-6 shadow-sm border-slate-100 hover:shadow-md transition-shadow print:shadow-none print:border print:p-4 print:space-y-3">
                  <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2 print:border-slate-200">
                    <PiggyBank size={18} className="text-emerald-500 print:hidden" /> SACCO Commitments
                  </h4>
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm print:text-[10px] print:gap-y-2">
                    <InfoItem label="Shares" value={`${application.sharesToBuy} Shares`} />
                    <InfoItem label="Shares Value" value={`${(application.sharesToBuy * 1000).toLocaleString()} ETB`} />
                    <InfoItem label="Target Savings" value={`${application.monthlySavingsGoal?.toLocaleString()} ETB`} />
                  </div>
                </Card>

                {/* Emergency & Heir */}
                <Card className="p-6 space-y-6 shadow-sm border-slate-100 md:col-span-2 hover:shadow-md transition-shadow print:shadow-none print:border print:p-4 print:space-y-3 print:col-span-2">
                  <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2 print:border-slate-200">
                    <UsersIcon size={18} className="text-red-500 print:hidden" /> Heir & Emergency Contacts
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-sm print:grid-cols-2 print:gap-4 print:text-[10px]">
                    <div className="space-y-4 print:space-y-2">
                      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-wider print:text-[8px]">Beneficiary Heir</p>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 print:bg-transparent print:p-0 print:border-0">
                        <p className="font-bold text-slate-900">{application.heirName}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 print:text-[10px]">
                          <MapPin size={10} className="print:hidden" /> {application.heirArea}, Woreda {application.heirWoreda}, Kebele {application.heirKebele} {application.heirHouseNo ? `, House No: ${application.heirHouseNo}` : ''}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-4 print:space-y-2">
                      <p className="text-slate-400 font-bold text-[10px] uppercase tracking-wider print:text-[8px]">Emergency Contact</p>
                      <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 print:bg-transparent print:p-0 print:border-0">
                        <p className="font-bold text-slate-900">{application.emergencyName}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 print:text-[10px]">
                          <Phone size={10} className="print:hidden" /> {application.emergencyPhone}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 print:text-[10px]">
                          <MapPin size={10} className="print:hidden" /> {application.emergencySubCity ? `Sub-city: ${application.emergencySubCity}, ` : ''}Woreda {application.emergencyWoreda}, Kebele {application.emergencyKebele} {application.emergencyHouseNo ? `, House No: ${application.emergencyHouseNo}` : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Guarantors Section */}
              {application.guarantors && application.guarantors.length > 0 && (
                <Card className="p-6 space-y-4 shadow-sm border-slate-100 hover:shadow-md transition-shadow print:shadow-none print:border print:p-4 print:space-y-3">
                  <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2 print:border-slate-200">
                    <UsersIcon size={18} className="text-purple-500 print:hidden" /> Guarantors
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm print:grid-cols-2 print:gap-4 print:text-[10px]">
                    {application.guarantors.map((guarantor: any, index: number) => (
                      <div key={index} className="p-3 bg-slate-50 rounded-xl border border-slate-100 print:bg-transparent print:p-0 print:border-0 space-y-1">
                        <p className="font-bold text-slate-900">{guarantor.name || 'N/A'}</p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 mt-1 print:text-[10px]">
                          <Phone size={10} className="print:hidden" /> {guarantor.phone || 'N/A'}
                        </p>
                        <p className="text-xs text-slate-500 flex items-center gap-1 print:text-[10px]">
                          <span className="font-semibold">Relationship:</span> {guarantor.relationship || 'N/A'}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {/* Declaration Section */}
              <Card className="p-8 space-y-6 shadow-sm border-emerald-100 bg-emerald-50/30 print:bg-transparent print:border print:p-4 print:shadow-none">
                <h4 className="font-bold text-slate-900 flex items-center gap-2">
                  <Shield size={18} className="text-emerald-500 print:hidden" /> Applicant Declaration
                </h4>
                <div className="space-y-4">
                  <p className="text-sm text-slate-700 leading-relaxed font-medium print:text-[9px]">
                    እኔ ስሜ ከላይ የተመለከተዉ አመልካች የኅብረት ስራ ማህበሩን አላማ ተግባር በትክክል የተገነዘብኩ እና በመተዳደርያ ደንቡ የተዘረዘሩትን ድንጋጌዎች ለመተግበር የተስማማሁ ስለሆነ ማህበሩ በአባልነት እንዲቀበለኝ በትህትና እጠይቃለሁ፡፡
                  </p>
                  <p className="text-[10px] text-slate-400 italic print:text-[8px]">
                    (Translation: I, the above-mentioned applicant, have correctly understood the mission and functions of the cooperative and have agreed to apply the provisions listed in the bylaws, so I kindly request the association to accept me as a member.)
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-12 pt-10">
                  <div className="space-y-2 text-center">
                    <div className="h-16 flex items-end justify-center border-b border-slate-300 px-4">
                      {application.signatureURL ? (
                        <img src={getImageUrl(application.signatureURL)} className="max-h-full object-contain" alt="Signature" />
                      ) : (
                        <span className="text-slate-300 text-[10px] italic mb-1">Digitally Signed at Submission</span>
                      )}
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Applicant Signature</p>
                  </div>
                  <div className="space-y-2 text-center">
                    <div className="h-16 flex items-end justify-center border-b border-slate-300 px-4">
                    </div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase">Application Date: {application.appliedAt ? (typeof (application.appliedAt as any).toDate === 'function' ? (application.appliedAt as any).toDate().toLocaleDateString() : new Date(application.appliedAt as any).toLocaleDateString()) : new Date().toLocaleDateString()}</p>
                  </div>
                </div>
              </Card>

              {/* ID Cards Section - Moved to Bottom */}
              <div className="space-y-6">
                <h4 className="font-bold text-slate-900 flex items-center gap-2 px-2">
                  <FileText size={18} className="text-slate-500 print:hidden" /> Identification Documents
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                      ID Front Side
                    </label>
                    <div className="relative group overflow-hidden rounded-2xl border-4 border-white shadow-lg print:shadow-none print:border-2">
                      <img src={getImageUrl(application.idCardURL)} className="w-full aspect-[4/3] object-cover transition-transform group-hover:scale-105 duration-500" alt="ID Card Front" />
                      <a href={getImageUrl(application.idCardURL)} target="_blank" rel="noreferrer" className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm print:hidden">
                        <Button variant="outline" className="bg-white border-0">View Full Resolution</Button>
                      </a>
                    </div>
                  </div>
                  {application.idCardBackURL && (
                    <div className="space-y-3">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                        ID Back Side
                      </label>
                      <div className="relative group overflow-hidden rounded-2xl border-4 border-white shadow-lg print:shadow-none print:border-2">
                        <img src={getImageUrl(application.idCardBackURL)} className="w-full aspect-[4/3] object-cover transition-transform group-hover:scale-105 duration-500" alt="ID Card Back" />
                        <a href={getImageUrl(application.idCardBackURL)} target="_blank" rel="noreferrer" className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm print:hidden">
                          <Button variant="outline" className="bg-white border-0">View Full Resolution</Button>
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Print only footer for signatures */}
              <div className="hidden print:grid grid-cols-2 gap-20 pt-20">
                <div className="border-t border-slate-900 pt-3 text-center">
                  <p className="text-[10px] font-bold">SACCO Officer Signature</p>
                  <p className="text-[8px] text-slate-400 mt-1">Status: {profile.membershipStatus?.toUpperCase()}</p>
                </div>
                <div className="border-t border-slate-900 pt-3 text-center">
                  <p className="text-[10px] font-bold">Official Stamp</p>
                  <p className="text-[8px] text-slate-400 mt-1">Amarach SACCO Management</p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {messageOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-lg p-6 space-y-4 rounded-2xl shadow-xl shadow-slate-900/10">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <h3 className="text-xl font-bold text-slate-900">Send Message</h3>
              <button onClick={() => setMessageOpen(false)} className="text-slate-400 hover:text-slate-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Subject</label>
                <input 
                  type="text" 
                  value={messageTitle}
                  onChange={(e) => setMessageTitle(e.target.value)}
                  placeholder="e.g. Needs ID photo correction"
                  className="w-full rounded-xl border border-slate-200 p-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">Message</label>
                <textarea 
                  value={messageBody}
                  onChange={(e) => setMessageBody(e.target.value)}
                  placeholder="Explain what the member needs to do..."
                  className="w-full rounded-xl border border-slate-200 p-3 h-32 resize-none outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button onClick={() => setMessageOpen(false)} variant="outline" className="rounded-xl">Cancel</Button>
              <Button onClick={handleSendMessage} disabled={sendingMessage || !messageTitle.trim() || !messageBody.trim()} className="rounded-xl bg-blue-600 hover:bg-blue-700">
                {sendingMessage ? <Loader2 size={16} className="animate-spin mr-2" /> : <MessageSquare size={16} className="mr-2" />}
                Send to Member
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

const InfoItem = ({ label, value }: { label: string, value: any }) => (
  <div className="space-y-1 print:space-y-0">
    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider print:text-slate-500 print:text-[8px]">{label}</p>
    <p className="font-medium text-slate-900 break-words print:text-[10px]">{value || 'N/A'}</p>
  </div>
);
