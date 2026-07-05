const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/components/MarketplacePreview.tsx';

const newContent = `import React from 'react';
import { Button } from './ui';
import { Store, ArrowRight, ShoppingBag } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../App';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

const FadeInScroll = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.8, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

export const MarketplacePreview = () => {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const previewItems = [
    {
      id: "p1",
      title: language === 'am' ? 'ተሽከርካሪዎች' : 'Vehicles & Transport',
      desc: language === 'am' ? "ለመኪናዎች፣ SUVs፣ እና የከተማ ትራንስፖርት ቫኖች የሚሆኑ የብድር ፋይናንሲንግ።" : "Tripartite financing for urban transportation, including cars and SUVs.",
      image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800',
      badge: 'Auto Deals',
      color: 'bg-emerald-500'
    },
    {
      id: "p2",
      title: language === 'am' ? 'የቤት እና ቢሮ ዕቃዎች' : 'Home & Lifestyle',
      desc: language === 'am' ? "ጥራት ያላቸው የቤት ዕቃዎች፣ ጠረጴዛዎች፣ ወንበሮች እንዲሁም ማብሰያዎችን ያካትታል።" : "High-quality office/home furniture, desks, and kitchen appliances.",
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=800',
      badge: 'Furniture',
      color: 'bg-amber-500'
    },
    {
      id: "p3",
      title: language === 'am' ? 'የፍጆታ እቃዎች' : 'Food Consumables',
      desc: language === 'am' ? "ለንግድ ሱቆች እና ሆቴሎች የሚሆኑ የጅምላ እህል፣ ዘይት እና ሳሙናዎች አቅርቦት።" : "Bulk supplies of grains, premium cooking oil, and high-volume grocery.",
      image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800',
      badge: 'Wholesale',
      color: 'bg-blue-500'
    },
    {
      id: "p4",
      title: language === 'am' ? 'ልዩ ዕቃዎች' : 'Custom Products',
      desc: language === 'am' ? "ለእርስዎ ንግድ የሚሆኑ ሌሎች ማናቸውንም ልዩ የካፒታል እቃዎች ያካተተ ትስስር።" : "Other custom tailored workspace equipment and capital goods.",
      image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800',
      badge: 'Specialized',
      color: 'bg-indigo-500'
    }
  ];

  return (
    <div className="space-y-16">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b border-slate-200/50 pb-8">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-indigo-600/10 flex items-center justify-center text-indigo-600">
            <Store size={32} />
          </div>
          <div>
            <h3 className="text-3xl md:text-4xl font-black text-slate-900">
              {language === 'am' ? 'የገበያ ቦታችን' : 'Our Marketplace'}
            </h3>
            <p className="text-lg font-medium text-slate-500 mt-1">
              {language === 'am' ? 'የትስስር አቅራቢዎች ምርቶች እና እቃዎች' : 'Browse exclusive deals from verified partner merchants'}
            </p>
          </div>
        </div>
        <Button 
          onClick={() => navigate('/marketplace')} 
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-8 py-4 font-black transition-all flex items-center gap-2 shadow-lg hover:shadow-indigo-500/25"
        >
          {language === 'am' ? 'ሙሉውን ገበያ ያስሱ' : 'View All Marketplace'} <ArrowRight size={18} />
        </Button>
      </div>

      <div className="space-y-24">
        {previewItems.map((item, idx) => {
          const isEven = idx % 2 === 0;
          return (
            <FadeInScroll key={item.id} className={cn("flex flex-col gap-10 lg:gap-16 items-center", isEven ? "lg:flex-row" : "lg:flex-row-reverse")}>
              {/* Image Card */}
              <div className="w-full lg:w-1/2">
                <div className="relative aspect-[4/3] rounded-[40px] overflow-hidden shadow-2xl group bg-slate-200">
                  <img 
                    src={item.image} 
                    alt={item.title} 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-90" />
                  <div className="absolute bottom-8 left-8 right-8">
                    <span className={cn("inline-block px-4 py-1.5 rounded-full text-white font-bold text-xs tracking-widest uppercase shadow-lg border border-white/20 backdrop-blur-md mb-4", item.color)}>
                      {item.badge}
                    </span>
                    <h4 className="text-3xl font-bold text-white hidden sm:block">{item.title}</h4>
                  </div>
                </div>
              </div>
              
              {/* Text Content */}
              <div className="w-full lg:w-1/2 space-y-6 px-4 lg:px-8">
                <h3 className="text-4xl font-black tracking-tight text-slate-900 leading-tight">
                  {item.title}
                </h3>
                <p className="text-xl leading-relaxed text-slate-500 font-medium">
                  {item.desc}
                </p>
                <Button onClick={() => navigate('/marketplace/products')} className="bg-black text-white hover:bg-slate-800 rounded-full px-8 py-5 font-black transition-transform hover:-translate-y-1 shadow-xl border-none mt-4">
                  {language === 'am' ? 'ምርቶችን ይመልከቱ' : 'Explore Category'}
                  <ShoppingBag size={18} className="ml-2" />
                </Button>
              </div>
            </FadeInScroll>
          );
        })}
      </div>
    </div>
  );
};
`;

fs.writeFileSync(file, newContent);
console.log('Replaced MarketplacePreview successfully.');
