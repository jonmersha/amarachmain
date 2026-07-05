import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LoanApplication } from '../../types';
import { Card, Button, Badge } from '../../components/ui';
import { doc, setDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { ArrowLeft, CheckCircle, FileText, XCircle, Calendar, User, Banknote, Briefcase, Eye } from 'lucide-react';
import { useAuth } from '../../App';

export const LoanDetailPage = ({ loans }: { loans: LoanApplication[], onLoanStatusChange?: () => Promise<void> }) => {
  const { loanId } = useParams();
  const navigate = useNavigate();
  const { isStaff, isAdmin } = useAuth();
  
  const loan = loans.find(l => l.id === loanId);

  const handleStatusChange = async (status: 'approved' | 'rejected') => {
    if (!loan) return;
    try {
      await setDoc(doc(db, 'loans', loan.id), { status, updatedAt: new Date() }, { merge: true });
      navigate(-1);
    } catch (e) {
      console.error(e);
    }
  };

  if (!loan) {
    return (
      <div className="text-center py-20 space-y-4">
        <p className="text-xl font-bold text-slate-900">Loan Application not found</p>
        <Button onClick={() => navigate(-1)} variant="outline">Go Back</Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors font-medium group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          Back to Loans
        </button>
      </div>

      <div className="flex flex-col gap-8">
        <div className="flex flex-col items-center text-center space-y-6">
          <Card className="p-6 w-full max-w-2xl shadow-sm border-slate-100">
            <div className="flex flex-col items-center gap-6">
              <img 
                src={loan.userPhoto || `https://ui-avatars.com/api/?name=${loan.userName || 'User'}`} 
                className="w-40 h-40 rounded-3xl object-cover border-4 border-white shadow-xl" 
                alt="" 
              />
              <div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">{loan.userName || 'Unknown User'}</h2>
                <div className="flex items-center justify-center gap-3 mt-3">
                  <Badge variant={
                    loan.status === 'approved' ? 'success' : 
                    loan.status === 'rejected' ? 'error' : 'warning'
                  } className="rounded-lg px-6 py-1.5 text-xs font-bold uppercase tracking-wider">
                    {loan.status?.toUpperCase() || 'NONE'}
                  </Badge>
                  <span className="text-slate-400 text-xs font-bold border-l pl-3 border-slate-200">
                    ID: {loan.id.slice(0, 8).toUpperCase()}
                  </span>
                </div>
              </div>
            </div>
          </Card>

          {(isStaff || isAdmin) && loan.status === 'pending' && (
            <Card className="p-6 w-full max-w-md space-y-4 bg-blue-50 border-blue-100 shadow-sm">
              <h3 className="font-bold text-blue-900">Review Application</h3>
              <p className="text-xs text-blue-700">Please review all details before making a decision.</p>
              <div className="flex gap-3">
                <Button 
                  onClick={() => handleStatusChange('rejected')} 
                  variant="outline" 
                  className="flex-1 text-red-600 border-red-100 hover:bg-red-50 rounded-xl font-bold"
                >
                  Reject
                </Button>
                <Button 
                  onClick={() => handleStatusChange('approved')} 
                  className="flex-2 bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-lg shadow-emerald-900/20 font-bold"
                >
                  Approve Loan
                </Button>
              </div>
            </Card>
          )}
        </div>

        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6 space-y-6 shadow-sm border-slate-100 hover:shadow-md transition-shadow">
              <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2">
                <Banknote size={18} className="text-emerald-500" /> Loan Details
              </h4>
              <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                <InfoItem label="Amount" value={`${loan.amount.toLocaleString()} ETB`} />
                <InfoItem label="Duration" value={`${loan.durationMonths} Months`} />
                <InfoItem label="Interest Rate" value={`${loan.interestRate}%`} />
                <InfoItem label="Application Date" value={loan.appliedAt ? (typeof (loan.appliedAt as any).toDate === 'function' ? (loan.appliedAt as any).toDate().toLocaleDateString() : new Date(loan.appliedAt as any).toLocaleDateString()) : 'N/A'} />
              </div>
              <div className="pt-2">
                <InfoItem label="Purpose" value={loan.purpose} />
              </div>
            </Card>
            
            {/* You could add User profile information here if it was fetched, but we only have LoanApplication */}
            <Card className="p-6 space-y-6 shadow-sm border-slate-100 hover:shadow-md transition-shadow">
              <h4 className="font-bold text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2">
                <User size={18} className="text-blue-500" /> User Information
              </h4>
              <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm">
                <InfoItem label="Full Name" value={loan.userName} />
                <InfoItem label="User ID" value={loan.userId.slice(0, 8).toUpperCase()} />
              </div>
              <div className="mt-4 p-4 bg-slate-50 rounded-xl flex items-center gap-4 border border-slate-100">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500">
                  <Eye size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900">View Full Profile</p>
                  <p className="text-xs text-slate-500">Check the complete member directory for details.</p>
                </div>
                <Button 
                  onClick={() => navigate(`/dashboard/management/member/${loan.userId}`)} 
                  variant="outline" 
                  size="sm" 
                  className="ml-auto"
                >
                  View Member
                </Button>
              </div>
            </Card>
          </div>

          <Card className="p-8 space-y-6 shadow-sm border-emerald-100 bg-emerald-50/30">
            <h4 className="font-bold text-slate-900 flex items-center gap-2">
               Application Declaration
            </h4>
            <div className="space-y-4">
              <p className="text-sm text-slate-700 leading-relaxed font-medium">
                I hereby declare that the information provided in this loan application is true and correct to the best of my knowledge. I understand that the SACCO reserves the right to verify the information and that any false statement may result in the rejection of my application.
              </p>
            </div>
            
            <div className="grid grid-cols-2 gap-12 pt-10">
              <div className="space-y-2 text-center">
                <div className="h-16 flex items-end justify-center border-b border-slate-300 px-4">
                  <span className="text-slate-300 text-[10px] italic mb-1">Digitally Signed at Submission</span>
                </div>
                <p className="text-[10px] font-bold text-slate-500 uppercase">Applicant Signature</p>
              </div>
              <div className="space-y-2 text-center">
                <div className="h-16 flex items-end justify-center border-b border-slate-300 px-4">
                </div>
                <p className="text-[10px] font-bold text-slate-500 uppercase">Application Date: {loan.appliedAt ? (typeof (loan.appliedAt as any).toDate === 'function' ? (loan.appliedAt as any).toDate().toLocaleDateString() : new Date(loan.appliedAt as any).toLocaleDateString()) : new Date().toLocaleDateString()}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ label, value }: { label: string, value: any }) => (
  <div className="space-y-1">
    <p className="text-slate-400 text-[10px] font-bold uppercase tracking-wider">{label}</p>
    <p className="font-medium text-slate-900 break-words">{value || 'N/A'}</p>
  </div>
);
