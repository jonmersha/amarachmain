import React from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { CircleDollarSign } from 'lucide-react';
import { Card } from '../../../components/ui';
import { useLanguage } from '../../../App';

export const LoanProductsList = ({ defaultLoans }: { defaultLoans: any[] }) => {
  const { language, t } = useLanguage();

  const getProductImage = (name: string) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('personal') || lowerName.includes('ግል')) return "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=1200";
    if (lowerName.includes('business') || lowerName.includes('ንግድ')) return "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=1200";
    if (lowerName.includes('emergency') || lowerName.includes('ማህበራዊ') || lowerName.includes('ማህበራዊ አገልግሎቶች')) return "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200";
    if (lowerName.includes('መኪና') || lowerName.includes('vehicle')) return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200";
    if (lowerName.includes('ቤት') || lowerName.includes('home')) return "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200";
    return "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=1200";
  };

  return (
    <motion.div
      key="loans-list"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-16"
    >
      {defaultLoans.map((product, i) => {
        if (product.isGrouped) {
          return (
            <Card key={i} className="relative overflow-hidden border-none bg-[#f5f5f7] rounded-[40px] flex flex-col items-stretch">
              {/* Large Image on top */}
              <div className="relative h-64 md:h-[400px] w-full overflow-hidden shrink-0 group flex">
                {product.images ? (
                  product.images.map((imgUrl: string, idx: number) => (
                    <img 
                      key={idx}
                      src={imgUrl} 
                      alt={`${product.name} ${idx}`} 
                      className="w-1/3 h-full object-cover border-r-2 border-slate-900/50 last:border-0 group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                  ))
                ) : (
                  <img 
                    src={product.image} 
                    alt={product.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-900/40 to-transparent opacity-80" />
                <div className="absolute bottom-10 left-10 right-10 z-10 text-center sm:text-left">
                  <h3 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-lg mb-4">
                    {product.name}
                  </h3>
                  <p className="text-white/90 text-sm md:text-lg leading-relaxed font-medium drop-shadow max-w-3xl">
                    {product.description}
                  </p>
                </div>
              </div>

              {/* 3 columns below */}
              <div className="p-8 md:p-12">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {product.tiers.map((tier: any, tIdx: number) => (
                    <div key={tIdx} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col justify-between hover:shadow-md transition-shadow h-full">
                      <div className="space-y-4 mb-8">
                        <h4 className="text-lg font-extrabold text-slate-900 leading-snug">
                          {tier.description}
                        </h4>
                      </div>
                      
                      <div className="pt-6 border-t border-slate-100 space-y-5 mt-auto">
                        <div className="group/item hover:-translate-y-1 transition-all duration-300">
                          <p className="text-sm font-black text-blue-600 uppercase tracking-widest flex items-center gap-1.5 mb-2 group-hover/item:text-blue-500 transition-colors">
                            <CircleDollarSign size={16} className="text-blue-600 group-hover/item:text-blue-500 transition-colors" />
                            {t('features_requirements')}
                          </p>
                          <p className="text-base font-bold text-slate-900 leading-normal group-hover/item:text-blue-600 transition-colors">
                            {tier.features}
                          </p>
                        </div>
                        <div className="grid grid-cols-3 gap-2 bg-blue-50/50 p-4 rounded-xl border border-blue-100/50 hover:border-blue-200 transition-colors">
                          <div className="space-y-1.5 text-center border-r border-blue-200/50 group/item hover:-translate-y-1 transition-all duration-300">
                            <p className="text-sm font-black text-blue-600 uppercase tracking-widest group-hover/item:text-blue-500 transition-colors">{language === 'am' ? 'አገልግሎት ክፍያ' : language === 'om' ? 'Kaffaltii' : 'Surcharge'}</p>
                            <p className="text-2xl font-black text-slate-900 group-hover/item:text-blue-600 transition-colors">{tier.surcharge}</p>
                          </div>
                          <div className="space-y-1.5 text-center border-r border-blue-200/50 group/item hover:-translate-y-1 transition-all duration-300">
                            <p className="text-sm font-black text-blue-600 uppercase tracking-widest group-hover/item:text-blue-500 transition-colors">{t('interest_label')}</p>
                            <p className="text-2xl font-black text-slate-900 group-hover/item:text-blue-600 transition-colors">{tier.interestRate}</p>
                          </div>
                          <div className="space-y-1.5 text-center group/item hover:-translate-y-1 transition-all duration-300">
                            <p className="text-sm font-black text-blue-600 uppercase tracking-widest group-hover/item:text-blue-500 transition-colors">{t('max_duration')}</p>
                            <p className="text-2xl font-black text-slate-900 group-hover/item:text-blue-600 transition-colors">{tier.term}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Card>
          );
        }

        return (
          <Link 
            key={i} 
            to={`/products/${i}`} 
            className="block group focus:outline-none focus:ring-2 focus:ring-black rounded-[40px] transition-all duration-500"
          >
            <Card className={`relative overflow-hidden border-none bg-[#f5f5f7] rounded-[40px] flex flex-col ${i % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} items-stretch min-h-[400px]`}>
              {/* Card Image */}
              <div className="relative h-64 md:h-auto md:w-1/2 overflow-hidden shrink-0">
                <img 
                  src={product.image || getProductImage(product.name)} 
                  alt={product.name} 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent opacity-60" />
              </div>
              
              {/* Card Content */}
              <div className="flex flex-col justify-between p-8 md:p-12 md:w-1/2">
                {/* Info details */}
                <div className="space-y-4 mb-8">
                  <h3 className="text-3xl lg:text-4xl font-black text-slate-950 tracking-tight leading-tight group-hover:text-brand-primary transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-slate-500 text-base leading-relaxed font-semibold">
                    {product.description}
                  </p>
                </div>
                
                {/* Footer Specs of Card */}
                <div className="pt-8 border-t border-slate-200/60 flex flex-col gap-6 mt-auto">
                  <div className="group/item hover:-translate-x-1 transition-all duration-300">
                    <p className="text-sm font-black text-blue-600 uppercase tracking-widest flex items-center gap-1.5 mb-2 group-hover/item:text-blue-500 transition-colors">
                      <CircleDollarSign size={16} className="text-blue-600 group-hover/item:text-blue-500 transition-colors" />
                      {t('features_requirements')}
                    </p>
                    <p className="text-base font-bold text-slate-900 leading-normal group-hover/item:text-blue-600 transition-colors">
                      {product.features}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-4 bg-blue-50/30 p-4 rounded-xl border border-blue-100/50 hover:border-blue-200 transition-colors">
                    <div className="space-y-1.5 border-r border-blue-200/50 group/item hover:-translate-y-1 transition-all duration-300 text-center">
                      <p className="text-sm font-black text-blue-600 uppercase tracking-widest group-hover/item:text-blue-500 transition-colors">{t('max_duration')}</p>
                      <p className="text-2xl font-black text-slate-900 group-hover/item:text-blue-600 transition-colors">{product.maxDuration}</p>
                    </div>
                    <div className="space-y-1.5 text-center border-r border-blue-200/50 group/item hover:-translate-y-1 transition-all duration-300">
                      <p className="text-sm font-black text-blue-600 uppercase tracking-widest group-hover/item:text-blue-500 transition-colors">{t('interest_label')}</p>
                      <p className="text-2xl font-black text-slate-900 group-hover/item:text-blue-600 transition-colors">{product.interestRate}</p>
                    </div>
                    <div className="space-y-1.5 text-center group/item hover:-translate-y-1 transition-all duration-300">
                      <p className="text-sm font-black text-blue-600 uppercase tracking-widest group-hover/item:text-blue-500 transition-colors">{language === 'am' ? 'አገልግሎት ክፍያ' : language === 'om' ? 'Kaffaltii Tajaajilaa' : 'Surcharge'}</p>
                      <p className="text-2xl font-black text-slate-900 group-hover/item:text-blue-600 transition-colors">{product.surcharge}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </Link>
        );
      })}
    </motion.div>
  );
};
