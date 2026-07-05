import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  PiggyBank, 
  CreditCard, 
  ChevronRight, 
  Sparkles, 
  Percent, 
  CircleDollarSign, 
  Users, 
  Gift, 
  Check, 
  RefreshCw, 
  Trophy, 
  Calendar, 
  Volume2, 
  Coins, 
  Dices,
  Plus
} from 'lucide-react';
import { Button, Card, Badge } from '../../components/ui';
import { useAuth, useLanguage } from '../../App';
import { useOutletContext, Link, useSearchParams } from 'react-router-dom';
import { SystemConfig } from '../../types';
import { EqubManagement } from '../../components/EqubManagement';
import { PublicEqubList } from '../../components/PublicEqubList';
import { LoanProductsList } from './products/LoanProductsList';
import { SavingsProductsList } from './products/SavingsProductsList';
import { EqubProductsList } from './products/EqubProductsList';

const getProductImage = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('personal') || lowerName.includes('ግል')) return "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=1200";
  if (lowerName.includes('business') || lowerName.includes('ንግድ')) return "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=1200";
  if (lowerName.includes('emergency') || lowerName.includes('ማህበራዊ') || lowerName.includes('ማህበራዊ አገልግሎቶች')) return "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200";
  if (lowerName.includes('መኪና') || lowerName.includes('vehicle')) return "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200";
  if (lowerName.includes('ቤት') || lowerName.includes('home')) return "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200";
  return "https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&q=80&w=1200";
};

const getSavingsImage = (name: string) => {
  const lowerName = name.toLowerCase();
  if (lowerName.includes('መደበኛ') || lowerName.includes('regular')) return "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200";
  if (lowerName.includes('ጊዜ') || lowerName.includes('fixed') || lowerName.includes('deposit')) return "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=1200";
  return "https://images.unsplash.com/photo-1542224566-6e85f2e6772f?auto=format&fit=crop&q=80&w=1200";
};

export const Products = () => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const { config } = useOutletContext<{ config: SystemConfig | null }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const visibility = config?.publicSectionsVisibility || {} as any;

  // Active tab state supports loans, savings, and equb
  const activeTabRaw = searchParams.get('tab');
  const activeTab = activeTabRaw === 'savings' ? 'savings' : (activeTabRaw === 'equb' ? 'equb' : 'loans');

  const handleTabChange = (tab: 'loans' | 'savings' | 'equb') => {
    setSearchParams({ tab });
  };

  const defaultLoans = [
    {
      name: language === 'am' ? 'የድንገተኛ ጊዜ ብድር' : language === 'om' ? 'Liqii Hatattamaa' : 'Emergency Loan',
      description: language === 'am' ? 'ለህክምና፣ ለትምህርት፣ ለአነስተኛ ንግድ፣ ወይም ለበዓል ወጪዎች እና ለአስቸኳይ ጉዳዮች።' : language === 'om' ? 'Kaffaltii yaalaa, mana barumsaa, daldala xiqqaa ykn baasii ayyaanaaf.' : 'Medical bills, school fees, small business inventory, or holiday expenses.',
      isGrouped: true,
      images: [
        'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&q=80&w=800'
      ],
      tiers: [
        {
          term: '3 Months',
          description: language === 'am' ? 'ለህክምና፣ ትምህርት፣ ወይም ለአስቸኳይ የእቃ ግዢ።' : language === 'om' ? 'Kaffaltii yaalaa, mana barumsaa, ykn daldala xiqqaa.' : 'Medical bills, school fees, or urgent stock purchase.',
          interestRate: '10%',
          surcharge: '2%',
          features: language === 'am' ? 'ፈጣን ማፅደቅ (በ24 ሰዓት ውስጥ)፤ የግል ዋስ ማቅረብ (በቁጠባው 4 እጥፍ ላይ የተመሰረተ)።' : language === 'om' ? 'Mirkaneessa ariifataa (sa\'aatii 24 keessatti); Wabii dhuunfaa dhiyeessuu (qusannaa harka 4 irratti hundaa\'ee).' : 'Fast approval (24hrs); Personal guarantor collateral (based on 4x savings).'
        },
        {
          term: '6 Months',
          description: language === 'am' ? 'ለአነስተኛ ንግድ፣ ወይም ለእርሻ ግብዓቶች።' : language === 'om' ? 'Daldala xiqqaa ykn meeshaalee qonnaaf.' : 'Small business inventory or agricultural inputs.',
          interestRate: '15%',
          surcharge: '2%',
          features: language === 'am' ? 'ክፍያ፡ በየወሩ፤ የአባል ዋስ ማቅረብ (በቁጠባው 4 እጥፍ ላይ የተመሰረተ)።' : language === 'om' ? 'Kaffaltii: Ji\'a ji\'aan; Wabii miseensaa dhiyeessuu (qusannaa harka 4 irratti hundaa\'ee).' : 'Repayment: Monthly installments; Requires member guarantor (based on 4x savings).'
        },
        {
          term: '9 Months',
          description: language === 'am' ? 'ለበዓል ወጪዎች ወይም ለወቅታዊ ንግድ።' : language === 'om' ? 'Baasii ayyaanaaf ykn daldala waqtiif.' : 'Holiday expenses or seasonal business cycles.',
          interestRate: '15%',
          surcharge: '2%',
          features: language === 'am' ? 'ለወቅታዊ ስራዎች የተዘጋጀ፤ ተለዋዋጭ የእፎይታ ጊዜ፤ የአባል ዋስ ይጠይቃል።' : language === 'om' ? 'Hojii waqtiif kan qophaa\'e; Yeroo eegumsaa jijjiiramaa; Wabii miseensaa ni gaafata.' : 'Tailored for peak seasons; Flexible grace period. Requires member guarantor.'
        }
      ]
    },
    {
      name: language === 'am' ? 'የግል ብድር' : language === 'om' ? 'Liqii Dhuunfaa' : 'Personal Loan',
      description: language === 'am' ? 'ለኤሌክትሮኒክስ ዕቃዎች፣ ለቤት ዕቃዎች ወይም ለአነስተኛ የቤት ጥገናዎች።' : language === 'om' ? 'Meeshaalee elektirooniksii, meeshaalee manaa ykn suphaa manaa xiqqaa bituuf.' : 'Electronic goods, furniture, or minor home repairs.',
      interestRate: '17%',
      surcharge: '3%',
      maxDuration: '1 - 3 Years',
      image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&q=80&w=1200',
      features: language === 'am' ? 'መያዣ እና/ወይም 2 የአባል ዋሶች ይጠይቃል፤ ወርሃዊ ክፍያ።' : language === 'om' ? 'Qabsiisa fi/ykn wabii miseensaa 2 ni gaafata; Kaffaltii ji\'aa.' : 'Requires collateral and/or 2 member guarantors; Monthly Amortization.'
    },
    {
      name: language === 'am' ? 'የኢንቨስትመንት ብድር' : language === 'om' ? 'Liqii Invastimantii' : 'Investment Loan',
      description: language === 'am' ? 'ለሪል ስቴት፣ ለተሽከርካሪ ግዢ ወይም ለትልቅ የንግድ ማስፋፊያ።' : language === 'om' ? 'Riiil isteetii, konkolaataa bituu ykn babal\'ina daldalaa guddaaf.' : 'Real estate, vehicle purchase, or large business expansion.',
      interestRate: '17%',
      surcharge: '3%',
      maxDuration: '5 Years',
      image: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1200',
      features: language === 'am' ? 'መያዣ ይጠይቃል፤ ረጅም የእፎይታ ጊዜ (3-6 ወራት)፤ በደረጃ የተከፋፈለ።' : language === 'om' ? 'Qabsiisa ni gaafata; Yeroo eegumsaa dheeraa (ji\'a 3-6); Sadarkaan kan qoodame.' : 'Collateral Required; Longer grace period (3-6 months); Tiered repayment.'
    }
  ];

  // Safe fallback savings list with translations
  const defaultSavings = [
    {
      name: language === 'am' ? 'መደበኛ ቁጠባ' : language === 'om' ? 'Qusannoo Dirqamaa' : 'Compulsory saving',
      rate: '8%',
      minDeposit: '500',
      image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200',
      desc: language === 'am' ? 'የግለሰብ አባላት የአባልነት ግዴታቸውን ለማሟላት እና ለማስቀጠል የሚያስችል አስገዳጅ ወርሃዊ ቁጠባ።' : language === 'om' ? 'Ulaagaa miseensummaa guutuufi itti fufsiisuuf qusannoo ji\'aa dirqamaa miseensota dhuunfaaf qophaa\'e.' : 'It is a mandatory monthly savings product designed for all individual SACCO members to satisfy and maintain their core membership requirement.',
      features: language === 'am' ? 'የአባልነት ዋስትና እና ደህንነት' : language === 'om' ? 'Mirkaneessa miseensummaa fi nageenya' : 'Membership guarantee and security'
    },
    {
      name: language === 'am' ? 'አማራጭ ጤንነት' : language === 'om' ? 'Amarach Fayyaa' : 'Amarach Well-Being',
      rate: '8%',
      minDeposit: '1000',
      image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=1200',
      desc: language === 'am' ? 'ለአጠቃላይ ጤና እና የህክምና እንክብካቤ መፍትሄዎች (የጂም አባልነት፣ ፋርማሲ፣ እና የጤና ክብካቤ) የተዘጋጀ።' : language === 'om' ? 'Fayyaa waliigalaa fi kunuunsa fayyaaf kan oolu (miseensummaa jimi, faarmaasii, fi kunuunsa fayyaa).' : 'Dedicated to holistic health and healthcare solutions, including premium gym memberships, pharmaceuticals, medical procedures, and wellness care.',
      features: language === 'am' ? 'የጤና እና የህክምና ወጪ ሽፋን' : language === 'om' ? 'Uwwisa baasii fayyaa fi yaalaa' : 'Health and medical expense coverage'
    },
    {
      name: language === 'am' ? 'አማራጭ ስኮላርስ' : language === 'om' ? 'Amarach Hayyoota' : 'Amarach Scholars',
      rate: '8%',
      minDeposit: '1000',
      image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=1200',
      desc: language === 'am' ? 'ለትምህርት እና ለግል እድገት የተዘጋጀ አጠቃላይ ስነ-ምህዳር (የልዩ ስልጠና ኮርሶች፣ ላፕቶፖች እና የትምህርት ቁሳቁሶች)።' : language === 'om' ? 'Sirna barnootaa guutuu ta\'e fi guddina dhuunfaa (korsii leenjii addaa, laaptooppii fi meeshaalee barnootaa).' : 'A comprehensive ecosystem for education and personal growth, offering specialized training courses, academic accessories, laptops, and learning materials.',
      features: language === 'am' ? 'የትምህርት እና የእውቀት እድገት' : language === 'om' ? 'Guddina barnootaa fi beekumsaa' : 'Educational and knowledge growth'
    },
    {
      name: language === 'am' ? 'አማራጭ ሃቢታት ፕላስ' : language === 'om' ? 'Amarach Habitat-Plus' : 'Amarach Habitat-Plus',
      rate: '8%',
      minDeposit: '1000',
      image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&q=80&w=1200',
      desc: language === 'am' ? 'ዘመናዊ አኗኗርን ከፍ ለማድረግ የተሰሩ የቤት ፈጠራዎች (ሙሉ የቤት ዕቃዎች፣ የላቁ ኤሌክትሮኒክስ እና መዋቅራዊ ማጠናቀቂያዎች)።' : language === 'om' ? 'Kalaqa mana jireenyaa ammayyaa jireenya fooyyessuuf qophaa\'e (meeshaalee manaa guutuu, elektirooniksii, fi xumura ijaarsaa).' : 'Smart home innovations designed to elevate modern living, providing full interior furnishing, advanced consumer electronics, and structural finishes.',
      features: language === 'am' ? 'የዘመናዊ ቤት አኗኗር ድጋፍ' : language === 'om' ? 'Deeggarsa jireenya mana ammayyaa' : 'Modern home living support'
    },
    {
      name: language === 'am' ? 'አማራጭ ሀብት' : language === 'om' ? 'Amarach Qabeenya' : 'Amarach Wealth',
      rate: '8%',
      minDeposit: '1000',
      image: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=1200',
      desc: language === 'am' ? 'ስትራቴጂያዊ የሀብት አስተዳደር መፍትሄዎች፣ የፕሪሚየም አክሲዮን ገበያ ኢንቨስትመንት እና ከፍተኛ ወለድ የሚያስገኝ ካፒታል እድሎች።' : language === 'om' ? 'Furmaata bulchiinsa qabeenyaa tarsiimoowwan, invastimantii gabaa aksiyoonaa fi carraawwan galii olaanaa dhala qabu.' : 'Strategic wealth management solutions, providing access to premium stock market investments and high-yield, interest-bearing capital opportunities.',
      features: language === 'am' ? 'የሀብት ማደግ እና የኢንቨስትመንት ትርፍ' : language === 'om' ? 'Guddina qabeenyaa fi bu\'aa invastimantii' : 'Wealth growth and investment returns'
    },
    {
      name: language === 'am' ? 'አማራጭ ዌልነስ' : language === 'om' ? 'Amarach Wellness' : 'Amarach Wellness',
      rate: '8%',
      minDeposit: '1000',
      image: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?auto=format&fit=crop&q=80&w=1200',
      desc: language === 'am' ? 'የላቀ የአኗኗር ዘይቤ፣ በቅንጦት የእረፍት ጊዜያት፣ የጉዞ ሎጂስቲክስ እና የተመረጡ የመዝናኛ እቅዶች ላይ ያተኮረ።' : language === 'om' ? 'Tajaajila jireenyaa fi bashannanaa sadarkaa olaanaa, boqonnaa addaa fi imala addunyaa.' : 'Premium lifestyle and leisure services, specializing in luxury vacations, global travel logistics, and curated entertainment planning.',
      features: language === 'am' ? 'የአኗኗር ዘይቤ እና መዝናኛ ሽፋን' : language === 'om' ? 'Uwwisa haala jireenyaa fi bashannanaa' : 'Lifestyle and leisure coverage'
    },
    {
      name: language === 'am' ? 'አማራጭ ሸመታ' : language === 'om' ? 'Amarach Shemeta' : 'Amarach Shemeta',
      rate: '8%',
      minDeposit: '1000',
      image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&q=80&w=1200',
      desc: language === 'am' ? 'ከፍተኛ ጥራት ያላቸው አልባሳት፣ የተሰፉ ሱፎች፣ ውብ ቀሚሶች እና ፕሪሚየም የዕለት ተዕለት ፋሽን።' : language === 'om' ? 'Oomisha uffataa sadarkaa olaanaa, uffata bareedaa fi uffata guyyaa guyyaa filatamaa ta\'e.' : 'High-end, bespoke apparel manufacturing, featuring tailored suits, elegant dresses, and premium everyday wardrobe essentials.',
      features: language === 'am' ? 'የፋሽን እና አልባሳት አቅርቦት' : language === 'om' ? 'Dhiyeessii faashinii fi uffataa' : 'Fashion and apparel provision'
    }
  ];

  const savingsProducts = config?.savingsProducts && config.savingsProducts.length > 0
    ? config.savingsProducts.map((p, idx) => ({
        name: p.name,
        rate: p.rate,
        minDeposit: defaultSavings[idx]?.minDeposit || '500',
        image: defaultSavings[idx]?.image,
        desc: defaultSavings[idx]?.desc || t('default_savings_desc'),
        features: defaultSavings[idx]?.features || ''
      }))
    : defaultSavings;

  // Static Equb product descriptions
  const equbProducts = [
    {
      name: t('daily_equb'),
      cycle: t('daily_equb_cycle'),
      amount: '500 - 2,000 ETB',
      desc: t('daily_equb_desc'),
      benefits: t('daily_equb_benefits'),
      image: '/images/ethiopian_market_equb.png'
    },
    {
      name: t('premium_equb'),
      cycle: t('premium_equb_cycle'),
      amount: '10,000 - 50,000 ETB',
      desc: t('premium_equb_desc'),
      benefits: t('premium_equb_benefits'),
      image: '/images/ethiopian_home_equb.png'
    },
    {
      name: t('social_equb'),
      cycle: t('social_equb_cycle'),
      amount: '2,000 - 10,000 ETB',
      desc: t('social_equb_desc'),
      benefits: t('social_equb_benefits'),
      image: '/images/ethiopian_education_equb.png'
    }
  ];

  return (
    <section className="py-24 sm:py-32 px-6 bg-white min-h-screen">
      <div className="max-w-7xl mx-auto space-y-24">
        
      {/* Dynamic Category Switcher Tabs Removed per request */}

        {/* Header Hero Section */}
        {visibility.productsHero !== false && (
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
            <div className="max-w-3xl text-left space-y-4">
              <span className="inline-flex items-center gap-1 bg-brand-primary/10 text-brand-primary font-black text-[10px] uppercase tracking-[0.2em] px-3 py-1.5 rounded-full border border-brand-primary/15">
                <Sparkles size={11} />
                {t('our_products')}
              </span>
              <h2 className="text-5xl md:text-6xl lg:text-[80px] font-black text-black leading-[1.05] tracking-tighter">
                {activeTab === 'loans' 
                  ? t('products_loans_title')
                  : activeTab === 'savings'
                  ? t('products_savings_title')
                  : t('products_equb_title')}
              </h2>
              <p className="text-base sm:text-lg text-slate-500 leading-relaxed max-w-2xl font-medium">
                {activeTab === 'equb' 
                  ? t('products_equb_desc')
                  : t('products_desc')}
              </p>
            </div>
          </div>
        )}


        {/* Content Render Cards list with Animation */}
        {visibility.productsList !== false && (
          <AnimatePresence mode="wait">
            {activeTab === 'loans' ? (
              <LoanProductsList defaultLoans={defaultLoans} />
            ) : activeTab === 'savings' ? (
              <SavingsProductsList savingsProducts={savingsProducts} />
            ) : (
              <EqubProductsList equbProducts={equbProducts} />
            )}
          </AnimatePresence>
        )}
      </div>
    </section>
  );
};
