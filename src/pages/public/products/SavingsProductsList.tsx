import React from 'react';
import { motion } from 'motion/react';
import { Percent, CircleDollarSign, Calendar } from 'lucide-react';
import { Card, Badge } from '../../../components/ui';
import { useLanguage } from '../../../App';

export const SavingsProductsList = ({ savingsProducts }: { savingsProducts: any[] }) => {
  const { language, t } = useLanguage();

  const getSavingsImage = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('መደበኛ') || lowerName.includes('regular')) return "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200";
    if (lowerName.includes('ጊዜ') || lowerName.includes('fixed') || lowerName.includes('deposit')) return "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=1200";
    return "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?auto=format&fit=crop&q=80&w=1200";
  };

  return (
    <motion.div
      key="savings-list"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-16"
    >
      {savingsProducts.map((product, i) => (
        <div 
          key={i} 
          className="group focus:outline-none rounded-[40px] transition-all duration-500"
        >
          <Card className={`relative overflow-hidden border-none bg-[#f5f5f7] rounded-[40px] flex flex-col ${i % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} items-stretch min-h-[400px]`}>
            {/* Card Image */}
            <div className="relative h-64 md:h-auto md:w-1/2 overflow-hidden shrink-0">
              <img 
                src={product.image || getSavingsImage(product.name)} 
                alt={product.name} 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-60" />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                <Badge className="bg-emerald-600 text-white border-none font-extrabold px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest leading-none shadow-md flex items-center gap-1">
                  <Percent size={11} />
                  {product.rate} {t('return_rate_label')}
                </Badge>
              </div>
            </div>
            
            {/* Card Content */}
            <div className="flex flex-col justify-between p-8 md:p-12 md:w-1/2">
              {/* Info details */}
              <div className="space-y-4 mb-8">
                <h3 className="text-3xl lg:text-4xl font-black text-slate-950 tracking-tight leading-tight group-hover:text-emerald-600 transition-colors">
                  {product.name}
                </h3>
                <p className="text-slate-500 text-base leading-relaxed font-semibold">
                  {product.desc}
                </p>
              </div>
              
              {/* Footer Specs of Card */}
              <div className="pt-8 border-t border-slate-200/60 flex flex-col gap-6 mt-auto">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 mb-1.5">
                    <CircleDollarSign size={12} className="text-emerald-600" />
                    {t('saving_benefits_label')}
                  </p>
                  <p className="text-sm font-bold text-slate-700 leading-normal">
                    {product.features}
                  </p>
                </div>
                
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1 mb-1.5">
                    <Calendar size={12} className="text-emerald-600" />
                    {language === 'am' ? 'አነስተኛ ወርሃዊ ተቀማጭ' : language === 'om' ? 'Qusannaa Ji\'aa Xiqqaa' : 'Min. Monthly Deposit'}
                  </p>
                  <p className="text-base font-black text-slate-900 leading-normal">
                    {product.minDeposit} ETB
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      ))}
    </motion.div>
  );
};
