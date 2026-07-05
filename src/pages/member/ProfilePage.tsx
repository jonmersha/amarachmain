import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Activity, Loader2, User as UserIcon } from 'lucide-react';
import { doc, setDoc, Timestamp } from '../../lib/db';
import { db } from '../../lib/db';
import { useAuth } from '../../App';
import { Button, Card, Badge } from '../../components/ui';
import { format } from 'date-fns';
import { queryDocs } from '../../lib/api';
import { MembershipApplication } from '../../types';

export const ProfilePage = () => {
  const { profile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [loading, setLoading] = useState(false);
  const [membershipData, setMembershipData] = useState<MembershipApplication | null>(null);
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'profile' | 'membership'>(
    searchParams.get('tab') === 'membership' ? 'membership' : 'profile'
  );

  React.useEffect(() => {
    if (searchParams.get('tab') === 'membership') {
      setActiveTab('membership');
    }
  }, [searchParams]);

  React.useEffect(() => {
    if (profile?.uid) {
      queryDocs('membershipApplications', [
        { type: 'where', field: 'userId', op: '==', value: profile.uid }
      ]).then(docs => {
        if (docs.length > 0) {
          setMembershipData(docs[0] as MembershipApplication);
        }
      }).catch(err => console.error(err));
    }
  }, [profile?.uid]);

  const handleUpdate = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', profile.uid), { displayName }, { merge: true });
      setIsEditing(false);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header>
        <h1 className="text-2xl font-bold text-slate-950">My Profile</h1>
        <p className="text-slate-600">Manage your personal information and account settings.</p>
      </header>

      {membershipData && (
        <div className="flex border-b border-slate-200 gap-8">
          <button
            onClick={() => setActiveTab('profile')}
            className={`pb-3 font-bold text-sm transition-colors relative ${activeTab === 'profile' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Personal Profile
            {activeTab === 'profile' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-md" />}
          </button>
          <button
            onClick={() => setActiveTab('membership')}
            className={`pb-3 font-bold text-sm transition-colors relative ${activeTab === 'membership' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
          >
            Membership Details
            {activeTab === 'membership' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-t-md" />}
          </button>
        </div>
      )}

      {(!membershipData || activeTab === 'profile') && (
        <>
          <Card className="p-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex flex-col items-center text-center space-y-4 mb-8">
          <div className="relative">
            <img src={profile?.photoURL} alt="" className="w-24 h-24 rounded-full border-4 border-white shadow-lg" />
            <div className="absolute bottom-0 right-0 w-6 h-6 bg-green-500 border-2 border-white rounded-full" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-950">{profile?.displayName}</h2>
            <p className="text-slate-500 text-sm">{profile?.email}</p>
            <Badge variant={profile?.isMember ? 'success' : 'warning'}>
              {profile?.isMember ? 'Full Member' : 'Joined User'}
            </Badge>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Display Name</label>
              {isEditing ? (
                <input 
                  type="text" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full p-2 rounded-lg border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"
                />
              ) : (
                <p className="p-2 bg-slate-50 rounded-lg text-slate-900">{profile?.displayName}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Email Address</label>
              <p className="p-2 bg-slate-50 rounded-lg text-slate-500">{profile?.email}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Role</label>
              <p className="p-2 bg-slate-50 rounded-lg text-slate-900 capitalize">{profile?.role}</p>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Member Since</label>
              <p className="p-2 bg-slate-50 rounded-lg text-slate-900">
                {profile?.createdAt ? format(typeof profile.createdAt.toDate === 'function' ? profile.createdAt.toDate() : new Date((profile.createdAt as any).seconds ? (profile.createdAt as any).seconds * 1000 : (profile.createdAt as any)), 'MMMM d, yyyy') : 'N/A'}
              </p>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-end gap-2">
            {isEditing ? (
              <>
                <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button onClick={handleUpdate} disabled={loading}>
                  {loading && <Loader2 size={16} className="animate-spin mr-2" />}
                  Save Changes
                </Button>
              </>
            ) : (
              <Button 
                onClick={() => setIsEditing(true)} 
                disabled={profile?.isMember && profile?.canEditProfile === false}
              >
                {profile?.isMember && profile?.canEditProfile === false ? 'Editing Locked' : 'Edit Profile'}
              </Button>
            )}
          </div>
        </div>
      </Card>
      
      <Card className="p-6 border-blue-100 bg-blue-50/30 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-100 fill-mode-both">
        <h3 className="font-bold text-slate-950 mb-2 flex items-center gap-2">
          <Activity size={18} className="text-blue-600" />
          Account Activity
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Total Visits</p>
            <p className="text-xl font-bold text-slate-950">{profile?.totalVisits || 0}</p>
          </div>
          <div className="text-center">
            <p className="text-xs text-slate-500 uppercase tracking-wider font-bold">Last Login</p>
            <p className="text-sm font-bold text-slate-950">
              {profile?.lastLogin ? format(typeof profile.lastLogin.toDate === 'function' ? profile.lastLogin.toDate() : new Date((profile.lastLogin as any).seconds ? (profile.lastLogin as any).seconds * 1000 : (profile.lastLogin as any)), 'MMM d, HH:mm') : 'N/A'}
            </p>
          </div>
        </div>
      </Card>
      </>
      )}

      {membershipData && activeTab === 'membership' && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
          <Card className="p-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-950 flex items-center gap-2">
                <Activity size={20} className="text-emerald-600" />
                Membership Application Details
              </h3>
              <Link to="/membership">
                <Button variant="outline" size="sm">Edit Application</Button>
              </Link>
            </div>

            <div className="space-y-8">
              {/* Personal Information */}
              <div>
                <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Personal Information</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Full Name</label>
                    <p className="text-sm font-bold text-slate-900">{membershipData.fullName || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Gender</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).gender || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Birth Date</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).birthDate || 'N/A'} ({(membershipData as any).age ? `${(membershipData as any).age} years` : 'N/A'})</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Marital Status</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).maritalStatus || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Family Size</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).familySizeMale || 0} Male, {(membershipData as any).familySizeFemale || 0} Female</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Education Level</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).educationLevel || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Contact & Address */}
              <div className="pt-6 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Contact & Residential Address</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Email</label>
                    <p className="text-sm font-bold text-slate-900">{membershipData.email || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Phone</label>
                    <p className="text-sm font-bold text-slate-900">{membershipData.phoneNumber || (membershipData as any).phone || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Sub-city / Woreda</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).addressSubCity || 'N/A'} / {(membershipData as any).addressWoreda || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Kebele / House No</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).addressKebele || 'N/A'} / {(membershipData as any).addressHouseNo || 'N/A'}</p>
                  </div>
                  <div className="space-y-1 md:col-span-2">
                    <label className="text-xs font-medium text-slate-500">Special Area / Full Address</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).addressLandmark || 'N/A'} - {membershipData.address || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Professional Background */}
              <div className="pt-6 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Professional & Financial Details</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Occupation / Position</label>
                    <p className="text-sm font-bold text-slate-900">{membershipData.occupation || 'N/A'} / {(membershipData as any).position || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Office / Workplace</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).office || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Experience</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).workExperience || 'N/A'}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Monthly Income</label>
                    <p className="text-sm font-bold text-slate-900">{membershipData.monthlyIncome || 0} ETB</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Monthly Savings Goal</label>
                    <p className="text-sm font-bold text-slate-900">{membershipData.monthlySavingsGoal || 0} ETB</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-500">Shares Subscribed</label>
                    <p className="text-sm font-bold text-slate-900">{(membershipData as any).sharesToBuy || 0} Shares</p>
                  </div>
                </div>
              </div>

              {/* Emergency & Heir Contacts */}
              <div className="pt-6 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Emergency & Heir Contacts</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-4 bg-orange-50/50 rounded-xl border border-orange-100">
                    <p className="text-xs font-bold text-orange-600 mb-2 uppercase">Emergency Contact</p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs text-slate-500">Name:</span>
                        <span className="text-sm font-bold text-slate-900">{(membershipData as any).emergencyName || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-slate-500">Phone:</span>
                        <span className="text-sm font-bold text-slate-900">{(membershipData as any).emergencyPhone || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-right">
                        <span className="text-xs text-slate-500">Address:</span>
                        <span className="text-xs font-bold text-slate-900">
                          {[(membershipData as any).emergencySubCity, (membershipData as any).emergencyWoreda, (membershipData as any).emergencyKebele].filter(Boolean).join(', ')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 bg-purple-50/50 rounded-xl border border-purple-100">
                    <p className="text-xs font-bold text-purple-600 mb-2 uppercase">Legal Heir (ወራሽ)</p>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-xs text-slate-500">Name:</span>
                        <span className="text-sm font-bold text-slate-900">{(membershipData as any).heirName || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-right">
                        <span className="text-xs text-slate-500">Address:</span>
                        <span className="text-xs font-bold text-slate-900">
                          {[(membershipData as any).heirWoreda, (membershipData as any).heirKebele, (membershipData as any).heirHouseNo].filter(Boolean).join(', ')}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-xs text-slate-500">Special Area:</span>
                        <span className="text-xs font-bold text-slate-900">{(membershipData as any).heirArea || 'N/A'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Guarantors */}
              {membershipData.guarantors && membershipData.guarantors.length > 0 && (
                <div className="pt-6 border-t border-slate-100">
                  <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Guarantors</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    {membershipData.guarantors.map((g, i) => (
                      <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                        <p className="font-bold text-slate-900 text-sm">{g.name || 'Unnamed'}</p>
                        <p className="text-slate-500 text-xs">{g.phone || 'No phone'} • {g.relationship || 'No relation'}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Documents */}
              <div className="pt-6 border-t border-slate-100">
                <h4 className="text-sm font-bold text-slate-800 mb-3 uppercase tracking-wider">Submitted Documents</h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-medium text-slate-500">Photo</p>
                    {membershipData.photoURL ? (
                      <img src={membershipData.photoURL} alt="Photo" className="w-full aspect-square object-cover rounded-xl border border-slate-200 bg-slate-50" />
                    ) : <div className="w-full aspect-square bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400">Missing</div>}
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-medium text-slate-500">ID Front</p>
                    {membershipData.idCardURL ? (
                      <img src={membershipData.idCardURL} alt="ID Front" className="w-full aspect-square object-cover rounded-xl border border-slate-200 bg-slate-50" />
                    ) : <div className="w-full aspect-square bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400">Missing</div>}
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-medium text-slate-500">ID Back</p>
                    {membershipData.idCardBackURL ? (
                      <img src={membershipData.idCardBackURL} alt="ID Back" className="w-full aspect-square object-cover rounded-xl border border-slate-200 bg-slate-50" />
                    ) : <div className="w-full aspect-square bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400">Optional</div>}
                  </div>
                  <div className="flex flex-col gap-2">
                    <p className="text-xs font-medium text-slate-500">Signature</p>
                    {(membershipData as any).signatureURL ? (
                      <img src={(membershipData as any).signatureURL} alt="Signature" className="w-full aspect-[2/1] object-contain rounded-xl border border-slate-200 bg-slate-50 p-2" />
                    ) : <div className="w-full aspect-[2/1] bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400">Missing</div>}
                  </div>
                </div>
              </div>

            </div>
          </Card>
        </div>
      )}

      {!membershipData && (
        <Card className="p-8 flex flex-col items-center justify-center text-center space-y-4 border-dashed border-2 animate-in fade-in slide-in-from-bottom-2 duration-300 delay-200 fill-mode-both">
          <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center text-blue-500">
             <Activity size={32} />
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-950">Not a Member Yet?</h3>
            <p className="text-slate-500 text-sm max-w-md mx-auto mt-1">Join Amarach SACCO today to access exclusive benefits, low-interest loans, and high-yield savings accounts.</p>
          </div>
          <Link to="/membership">
            <Button>Apply for Membership</Button>
          </Link>
        </Card>
      )}
    </div>
  );
};
