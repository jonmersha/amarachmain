import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { collection, addDoc, serverTimestamp, doc, getDoc } from '../../lib/db';
import { db } from '../../lib/db';
import { useAuth } from '../../App';
import { Card, Button, Input } from '../../components/ui';
import { CheckCircle2, ArrowLeft, Loader2, Info } from 'lucide-react';
import { SystemConfig } from '../../types';

export const LoanApplicationPage = () => {
  const { profile, isMember } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [loanProducts, setLoanProducts] = useState<{name: string, interestRate: string}[]>([]);

  useEffect(() => {
    getDoc(doc(db, 'config', 'settings')).then(snap => {
      if (snap.exists()) {
        const config = snap.data() as SystemConfig;
        if (config.loanProducts) {
          setLoanProducts(config.loanProducts);
        }
      }
    }).catch(err => {
      console.warn("Failed to fetch custom loan products, using default fallback (offline?):", err);
      // Fallback to static fallback products if Firestore is completely offline or unavailable
      setLoanProducts([
        { name: 'የመኪና ግዢ ብድር', interestRate: '12%' },
        { name: 'የቤት ግዢ ወይም ማደሻ ብድር', interestRate: '10%' },
        { name: 'የንግድ ማስጀመሪያ ወይም ማስፋፊያ ብድር', interestRate: '14%' },
        { name: 'ማህበራዊ አገልግሎቶች ብድር', interestRate: '8%' }
      ]);
    });
  }, []);

  const [formData, setFormData] = useState({
    amount: '',
    durationMonths: '12',
    purpose: '',
  });

  // Parse product from URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const productParam = params.get('product');
    if (productParam) {
      setFormData(prev => ({ ...prev, purpose: productParam }));
    }
  }, [location]);

  // Handle case where user is not a member
  if (!isMember) {
    return (
      <div className="max-w-2xl mx-auto mt-10">
        <Card className="p-8 text-center space-y-6 border-slate-100 shadow-sm rounded-2xl">
          <div className="w-16 h-16 bg-amber-50 text-amber-500 rounded-full flex items-center justify-center mx-auto">
            <Info size={32} />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-800">Membership Required</h2>
            <p className="text-slate-600">You must be an approved SACCO member to apply for a loan.</p>
          </div>
          <div className="pt-4 flex items-center justify-center gap-4">
            <Button variant="outline" onClick={() => navigate('/dashboard')} className="rounded-xl">
              Back to Dashboard
            </Button>
            <Button onClick={() => navigate('/membership')} className="rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white">
              Apply for Membership
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    
    setLoading(true);
    try {
      // Find interest rate from predefined product or default to 10
      const matchedProduct = loanProducts.find(p => p.name === formData.purpose);
      const interestRate = matchedProduct ? parseFloat(matchedProduct.interestRate.replace('%', '')) : 10;

      await addDoc(collection(db, 'loans'), {
        userId: profile.uid,
        userName: profile.displayName,
        amount: parseFloat(formData.amount),
        durationMonths: parseInt(formData.durationMonths, 10),
        purpose: formData.purpose,
        interestRate,
        status: 'pending',
        appliedAt: serverTimestamp(),
      });
      setSuccess(true);
    } catch (error) {
      console.error("Error submitting loan application:", error);
      alert("Failed to submit loan application. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="max-w-xl mx-auto mt-10">
        <Card className="p-8 text-center space-y-6 border-slate-100 shadow-sm rounded-2xl">
          <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 size={40} />
          </div>
          <h2 className="text-3xl font-bold text-slate-800">Application Submitted!</h2>
          <p className="text-slate-600">
            Your loan application for <strong>{parseFloat(formData.amount).toLocaleString()} ETB</strong> has been submitted successfully and is currently under review by our team.
          </p>
          <div className="pt-6">
            <Button onClick={() => navigate('/dashboard')} className="rounded-xl w-full sm:w-auto bg-brand-primary hover:bg-brand-primary/90 px-8 h-12 text-md">
              Return to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-12">
      <button 
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-slate-500 hover:text-brand-primary transition-colors mb-6 font-medium group"
      >
        <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
        Back
      </button>

      <Card className="p-6 sm:p-8 rounded-3xl border-slate-100 shadow-sm">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Loan Application</h1>
          <p className="text-slate-500 mt-2">Fill out the details below to complete your loan request.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Loan Purpose / Product / የብድር ዓይነት</label>
            <select
              required
              className="flex h-12 w-full rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm ring-offset-white file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/20 focus-visible:border-brand-primary disabled:cursor-not-allowed disabled:opacity-50 transition-all font-medium text-slate-700"
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
            >
              <option value="" disabled>Select a loan product</option>
              {loanProducts.map((p, idx) => (
                 <option key={idx} value={p.name}>{p.name} ({p.interestRate} Interest)</option>
              ))}
              <option value="Other">Other Personal Loan</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Requested Amount (ETB) / የተጠየቀው የብድር መጠን (በብር)</label>
            <Input
              type="number"
              required
              min="1000"
              placeholder="e.g. 50000"
              className="h-12 rounded-xl text-lg bg-slate-50 border-slate-200"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Repayment Duration (Months) / የመክፈያ ጊዜ (በወር)</label>
            <Input
              type="number"
              required
              min="1"
              max="120"
              placeholder="e.g. 12"
              className="h-12 rounded-xl text-lg bg-slate-50 border-slate-200"
              value={formData.durationMonths}
              onChange={(e) => setFormData({ ...formData, durationMonths: e.target.value })}
            />
            <p className="text-xs text-slate-500">Maximum duration depends on the loan type.</p>
          </div>

          <Button 
            type="submit" 
            disabled={loading}
            className="w-full h-14 rounded-xl text-lg font-bold bg-brand-primary hover:bg-brand-primary/90 text-white mt-8"
          >
            {loading ? <Loader2 className="animate-spin" size={24} /> : 'Submit Application'}
          </Button>
        </form>
      </Card>
    </div>
  );
};
