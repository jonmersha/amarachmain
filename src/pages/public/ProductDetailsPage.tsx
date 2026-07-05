import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useOutletContext } from 'react-router-dom';
import { SystemConfig } from '../../types';
import { Button, Card, Badge } from '../../components/ui';
import { ChevronLeft, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../App';

const getProductImage = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('personal') || lowerName.includes('ግል')) return "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=1200";
  if (lowerName.includes('business') || lowerName.includes('ንግድ')) return "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=1200";
  if (lowerName.includes('emergency') || lowerName.includes('ማህበራዊ')) return "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200";
  return "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=1200";
};

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { config } = useOutletContext<{ config: SystemConfig | null }>();
  const { t, language } = useLanguage();

  const productIndex = parseInt(id || '0', 10);
  const product = config?.loanProducts?.[productIndex];

  if (!product) {
    return (
      <div className="py-32 px-6 max-w-7xl mx-auto min-h-[60vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-bold text-slate-800 mb-4">Product not found</h2>
        <Button onClick={() => navigate('/products')} variant="outline">Back to Products</Button>
      </div>
    );
  }

  const handleApply = () => {
    // Navigate to a loan application page or dashboard
    navigate('/dashboard/apply-loan?product=' + encodeURIComponent(product.name));
  };

  const handleInterested = () => {
    // Maybe just go to contact page or show a toast
    navigate('/contact?subject=' + encodeURIComponent('Interested in ' + product.name));
  };

  return (
    <div className="py-32 px-6 max-w-7xl mx-auto">
      <button 
        onClick={() => navigate('/products')}
        className="flex items-center gap-2 text-slate-500 hover:text-brand-primary transition-colors mb-10 font-medium"
      >
        <ChevronLeft size={20} />
        Back to Products
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* Left Column: Image & Quick Stats */}
        <div className="space-y-8">
          <div className="rounded-[40px] overflow-hidden rounded-br-[100px] shadow-sm relative">
            <img 
              src={product.image || getProductImage(product.name)} 
              alt={product.name} 
              className="w-full h-[500px] object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute top-6 left-6 flex flex-wrap gap-2">
              <Badge className="bg-white/90 backdrop-blur-md text-brand-primary border-none font-bold px-4 py-2 rounded-full text-xs uppercase tracking-widest leading-none">
                {product.interestRate} Interest
              </Badge>
              {product.maxDuration && (
                <Badge className="bg-white/90 backdrop-blur-md text-brand-accent border-none font-bold px-4 py-2 rounded-full text-xs uppercase tracking-widest leading-none">
                  Up to {product.maxDuration} Months
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Details & Actions */}
        <div className="flex flex-col justify-center space-y-10">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-slate-950 leading-[1.1] mb-6">
              {product.name}
            </h1>
            <p className="text-xl text-slate-500 leading-relaxed">
              {product.description}
            </p>
          </div>

          <div className="bg-blue-50/50 rounded-3xl p-8 border border-blue-100 space-y-6 shadow-sm hover:shadow-md transition-shadow">
            <h3 className="text-2xl font-black text-blue-600 border-b border-blue-200 pb-4 animate-pulse">{language === 'am' ? 'የብድር ዝርዝሮች' : language === 'om' ? 'Bal\'ina Liqii' : 'Loan Details'}</h3>
            <div className="flex flex-wrap items-center gap-8 md:gap-12">
              <div className="flex-1 group">
                <p className="text-lg font-black text-blue-600 tracking-wider uppercase mb-2 group-hover:text-blue-500 transition-colors">{language === 'am' ? 'ወለድ' : language === 'om' ? 'Dhala' : 'Interest Rate'}</p>
                <p className="text-4xl font-black text-blue-600 group-hover:scale-110 transition-transform duration-300 origin-left">{product.interestRate}</p>
              </div>
              <div className="flex-1 group">
                <p className="text-lg font-black text-blue-600 tracking-wider uppercase mb-2 group-hover:text-blue-500 transition-colors">{language === 'am' ? 'ከፍተኛ ቆይታ' : language === 'om' ? 'Yeroo Dheeraa' : 'Max Duration'}</p>
                <p className="text-4xl font-black text-blue-600 group-hover:scale-110 transition-transform duration-300 origin-left">{product.maxDuration} <span className="text-2xl font-bold text-blue-500/80">{t('months')}</span></p>
              </div>
              {product.surcharge && (
                <div className="flex-1 group">
                  <p className="text-lg font-black text-blue-600 tracking-wider uppercase mb-2 group-hover:text-blue-500 transition-colors">{language === 'am' ? 'አገልግሎት ክፍያ' : language === 'om' ? 'Kaffaltii Tajaajilaa' : 'Service Charge'}</p>
                  <p className="text-4xl font-black text-blue-600 group-hover:scale-110 transition-transform duration-300 origin-left">{product.surcharge}</p>
                </div>
              )}
            </div>
          </div>

          {product.features && (
            <div className="space-y-6 mt-8">
              <h3 className="text-2xl font-black text-blue-600 animate-pulse">{language === 'am' ? 'ባህሪያት እና መስፈርቶች' : language === 'om' ? 'Amaloota fi Ulaagaalee' : 'Features & Requirements'}</h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {product.features.split('፤').filter(f => f.trim()).map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all group">
                    <CheckCircle2 className="text-blue-500 shrink-0 mt-0.5 group-hover:scale-125 transition-transform" size={24} />
                    <span className="text-lg font-bold text-slate-700 leading-relaxed group-hover:text-blue-900 transition-colors">{feature.trim()}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-slate-100">
            <Button 
              size="lg" 
              onClick={handleApply}
              className="rounded-full shadow-lg hover:shadow-xl transition-all font-bold gap-2 text-base px-8 py-6 flex-1 bg-brand-primary hover:bg-brand-primary/90 text-white"
            >
              Apply for Loan <ArrowRight size={20} />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={handleInterested}
              className="rounded-full border-2 border-slate-200 hover:border-brand-primary hover:text-brand-primary transition-all font-bold text-base px-8 py-6 flex-1 text-slate-700"
            >
              Interested
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
