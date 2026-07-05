import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Store, ShieldCheck, TrendingUp, Handshake, CheckCircle2, ChevronRight, FileText,
  Sparkles, MessageSquare, Plus, Check, Loader2, Info, Users, HelpCircle, ArrowRight,
  Car, Sofa, ShoppingBag, Box, ArrowUpRight
} from 'lucide-react';
import { Button } from '../../components/ui';
import { useLanguage } from '../../App';
import { db, markQuotaExceeded, isQuotaExceeded } from '../../lib/db';
import { collection, addDoc, query, orderBy, getDocs, limit } from '../../lib/db';

interface RequestItem {
  id?: string;
  name: string;
  phone: string;
  category: string;
  notes: string;
  price: string;
  hasSupplier: boolean;
  supplierName?: string;
  supplierContact?: string;
  createdAt?: string;
}

const LOCALIZED_UI = {
  en: {
    heroBadge: "Linkage & Marketplace Program",
    heroTitle: "Interconnected Marketplace Ecosystem",
    heroSubtitle: "Connecting Members with Trusted Suppliers & Wholesalers through pre-approved SACCO financing and credit guarantees.",
    activeProductsTitle: "Browse Partner Products & Supplied Goods",
    activeProductsDesc: "Discover the catalog of physical goods supplied within the city—including cars, SUVs, office desks, heavy kitchen cookers, and bulk food staples ready for SACCO tripartite financing.",
    activeProductsButton: "Explore E-commerce Supplied Catalog",
    comingSoonTitle: "Marketplace Sneak Peek",
    comingSoonDesc: "Here is a preview of the upcoming high-quality product categories we are onboarding next. Click any category to express your demand and join our early interest pool!",
    expressInterestBtn: "Express Interest",
    ideasTitle: "Express Member Interest & Suggest Wholesalers",
    ideasDesc: "What items do you need guaranteed financing or custom pricing for? Tell us your product demands and help us negotiate exclusive commercial pricing on your behalf.",
    formName: "Your Full Name *",
    formPhone: "Mobile Number / Wallet ID *",
    formCategory: "Target Product Category *",
    formCategoryPlaceholder: "-- Select Category --",
    formNotes: "What specific items, brands, quantities, or features do you need? *",
    formPrice: "Approximate Value / Ideal Loan Required (ETB) *",
    formHasSupplier: "Do you have a preferred vendor / supplier already?",
    formSupplierName: "Supplier/Business Name *",
    formSupplierContact: "Supplier Phone / Location",
    formSubmit: "Submit Request & Demand Idea",
    formSubmitting: "Registering Demand...",
    communityTitle: "Verified Member Demand Board",
    communityDesc: "By combining and publicizing member requests, we build massive collective bargaining power to secure deep wholesale discounts from suppliers.",
    demandCount: "active interests recorded",
    successMsg: "Demand Submitted! Our linkage team is already contacting suppliers to secure financing deals for you.",
    categories: {
      vehicles: "Vehicles & Transportation (Cars, SUVs, Vans, Pickups)",
      household: "Furniture & Household Products (Desks, Cookers, Refrigerator, Beds)",
      consumables: "Food & Other Consumables (Bulk Grains, Cooking Oil, Flour, Soaps)",
      other: "Other Custom Products & Supplies"
    }
  },
  am: {
    heroBadge: "የማገናኛ እና የገበያ ፕሮግራም",
    heroTitle: "የእርስዎን ምርት እና ፍላጎት የሚያገናኝ ስነ-ምህዳር",
    heroSubtitle: "ቅድመ-ፍቃድ በተሰጠው የአማራጭ ብድር እና ዋስትና አባላትን ከተከበሩ አቅራቢዎች እና የጅምላ ነጋዴዎች ጋር ማገናኘት።",
    activeProductsTitle: "የአጋር አቅራቢዎችን ምርቶች እና እቃዎች ያስሱ",
    activeProductsDesc: "በከተማው ውስጥ በቀጥታ የሚቀርቡ የካፒታል እቃዎችን፤ እንደ መኪና፣ SUV፣ የቢሮ ጠረጴዛ፣ የኤሌክትሮኒክስ ማብሰያ ምድጃ እና የፍጆታ እቃዎችን ጨምሮ በአማራጭ ሳኮ የሶስትዮሽ ዋስትና ለመግዛት ካታሎጉን ያስሱ።",
    activeProductsButton: "የእቃዎችን እና የንግድ ምርቶች ካታሎግ ያስሱ",
    comingSoonTitle: "የገበያ ቦታው በቅርቡ ይጀምራል",
    comingSoonDesc: "ወደ ስርዓቱ እያስተዋወቅናቸው ያሉትን ዋና ዋና የምርት ምድቦች ቀድመው ይመልከቱ። ፍላጎትዎን ለመግለጽ እና ከአቅራቢዎች ጋር የምናደርገውን ድርድር ለመቅረጽ ማንኛውንም ምድብ ጠቅ ያድርጉ!",
    expressInterestBtn: "ፍላጎት አለኝ",
    ideasTitle: "የአባላት ፍላጎት መግለጫ እና የአቅራቢዎች ጥቆማ",
    ideasDesc: "ምን አይነት እቃዎች በብድር ማግኘት እንደሚፈልጉ እንወቅ! የእርስዎን ፍላጎት ይንገሩን እና በማህበረሰብ ደረጃ ቅናሽ ለማግኘት እንድንደራደር አቅራቢዎችን ይጠቁሙ።",
    formName: "ሙሉ ስምዎ *",
    formPhone: "የሞባይል ስልክ ቁጥር *",
    formCategory: "የምርት አይነት / ምድብ *",
    formCategoryPlaceholder: "-- እባክዎ የምድብ ምርጫ ያድርጉ --",
    formNotes: "የሚፈልጉት እቃዎች ዝርዝር መግለጫ/ብዛት/ብራንድ? *",
    formPrice: "ግምታዊ ዋጋ / የሚፈለግ የብድር መጠን (የኢትዮጵያ ብር) *",
    formHasSupplier: "ለማንቀሳቀስ የሚመርጡት አቅራቢ አለዎት?",
    formSupplierName: "የአቅራቢው / የድርጅቱ ስም *",
    formSupplierContact: "የአቅራቢው አድራሻ / ስልክ",
    formSubmit: "ፍላጎትዎን እና ጥቆማዎን ያስመዝግቡ",
    formSubmitting: "በማስመዝገብ ላይ...",
    communityTitle: "የተረጋገጡ የአባላት ፍላጎት ሰሌዳ",
    communityDesc: "የአባላትን ፍላጎቶች በአንድ ላይ በማሰባሰብ ምርጥ የጅምላ ዋጋዎችን ለማስጠበቅ የጋራ ድርድር ኃይል እንገነባለን።",
    demandCount: "ንቁ የአባላት ፍላጎት ተመዝግቧል",
    successMsg: "ፍላጎትዎ በተሳካ ሁኔታ ተመዝግቧል! የእኛ የትስስር ቡድን የገንዘብ ድጋፍ ስምምነቶችን ለመጨረስ አቅራቢዎችን ማነጋገር ጀምሯል።",
    categories: {
      vehicles: "ተሽከርካሪዎች እና ትራንስፖርት (መኪናዎች፣ SUVs፣ ፒክአፕ እና ሞተር ሳይክሎች)",
      household: "የቤት እና ቢሮ ዕቃዎች (ዴስክ፣ የኤሌክትሮኒክስ ማብሰያ/ምድጃ፣ ፍሪጅ፣ አልጋዎች)",
      consumables: "የምግብ እና የፍጆታ እቃዎች (የጅምላ እህል፣ ዘይት፣ ዱቄት፣ ሳሙናዎች)",
      other: "ሌሎች ልዩ የቤት እና የንግድ ዕቃዎች"
    }
  },
  om: {
    heroBadge: "Sagantaa Walitti Hidhamiinsa fi Gabaa",
    heroTitle: "Mala Gabaa Walitti Hidhame",
    heroSubtitle: "Idaa fi wabummaa SACCO dursee mirkanaayeeni miseensota keenya dhiyeessitoota amanamoo fi daldaltoota jumlaa wajjin walitti hidhuu.",
    activeProductsTitle: "Oomishaalee Dhiyeessitootaa fi Gabaa Daawwadhaa",
    activeProductsDesc: "Oomishaalee dhiyeessitoota keenya irraa argachuu dandeessan kan akka konkolaataa, meeshaa manaa, fi bulk consumables dhiyeenyatti asitti argadhaa.",
    activeProductsButton: "Kataloogii Oomishoota Gabaa Daawwadhu",
    comingSoonTitle: "Dhiyeessii Gabaa Dhiyoottii (Coming Soon)",
    comingSoonDesc: "Oomishaalee gabaa keessatti dhiyeessuuf qopheessine dura dursa ilaali. Carraa kanaan dharraa keessan ibsuudhaan waliigaltee dhiyeessitootaa mijeessaa!",
    expressInterestBtn: "Fedhii Qaba",
    ideasTitle: "Fedhii Miseensotaa Ibsachuu & Dhiyeessitoota Keenya",
    ideasDesc: "Meeshaalee liqiin qopheessinu kam akka barbaaddan beekuuf fedhaa! Guutummaatti meeshaalee barbaaddan nu dhiyeessaa dhiyeessitoota nuuf saaxilaa.",
    formName: "Maqaa Guutuu Keessan *",
    formPhone: "Lakk Bilbilaa / E-Wallet ID *",
    formCategory: "Koreegorii Oomishaa *",
    formCategoryPlaceholder: "-- Filannoo Koreegorii --",
    formNotes: "Gabaasa meeshaalee qajeelfama ittiin barbaaddan fi lakkoofsa meeshaa? *",
    formPrice: "Gatii Meeshaa Giddu-galeessaa (ETB) *",
    formHasSupplier: "Dhiyeessaa gaariidha jettan qabduu?",
    formSupplierName: "Maqaa Dhiyeessaa / Dhaabbata *",
    formSupplierContact: "Qunnamtii / Bilbila Dhiyeessaa",
    formSubmit: "Fedhii Koo Galmeessi",
    formSubmitting: "Galmeessaa Jira...",
    communityTitle: "Gabaasa Fedhii Miseensotaa",
    communityDesc: "Fedhii miseensotaa walitti qabuudhaan gahumsa keenya cimsinnee daldaltoota wajjin gatii gad-aanaatti dorgomuuf nama gargaara.",
    demandCount: "miseensota fedhii ibsatan",
    successMsg: "Fedhiin keessan galmeeffameera! Gareen keenya dhiyeessitoota qunnamuu jalqabeera.",
    categories: {
      vehicles: "Konkolaattoota fi Geejjiba (Konkolaataa, SUV, Giddu-galeessa, Pikku-app)",
      household: "Mi'oota Manaa fi Mana Hojii (Desk, Meeshaa Midhaanii/Cooker, Firijii, Siree)",
      consumables: "Nyaata fi Meeshaalee Dhumatan (Zayita, Ruuzii, Daakuu, Saamunaa Ghumaa)",
      other: "Meeshaaleen Manaa fi Daldalaa Biroo"
    }
  }
};

const SUGGESTIONS_STARTER: RequestItem[] = [
  {
    name: "Almaz Tefera",
    phone: "0911****32",
    category: "Vehicles & Transportation (Cars, SUVs, Vans, Pickups)",
    notes: "Requires a 7-seater reliable Suzuki or Toyota SUV for a neighborhood urban transport route.",
    price: "850,000",
    hasSupplier: true,
    supplierName: "Bole Motor Distributors",
    createdAt: "2 Hours Ago"
  },
  {
    name: "Kamil Ibrahim",
    phone: "0924****81",
    category: "Furniture & Household Products (Desks, Cookers, Refrigerator, Beds)",
    notes: "Purchasing a commercial electric stove/cooker and stainless steel kitchen desks for a restaurant kitchen layout.",
    price: "120,000",
    hasSupplier: false,
    createdAt: "5 Hours Ago"
  },
  {
    name: "Obsa Gemechu",
    phone: "0913****05",
    category: "Food & Other Consumables (Bulk Grains, Cooking Oil, Flour, Soaps)",
    notes: "Requires a tripartite guarantee to purchase 25 barrels of cooking oil and 40 sacks of flour in bulk.",
    price: "240,000",
    hasSupplier: true,
    supplierName: "Kality Wholesale Food Depot",
    createdAt: "1 Day Ago"
  }
];

export const MarketplacePage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const ui = LOCALIZED_UI[language as 'en' | 'am' | 'om'] || LOCALIZED_UI.en;

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    category: '',
    notes: '',
    price: '',
    hasSupplier: false,
    supplierName: '',
    supplierContact: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [customRequests, setCustomRequests] = useState<RequestItem[]>([]);

  // Load submissions from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('sacco_marketplace_suggestions');
    if (saved) {
      try {
        setCustomRequests(JSON.parse(saved));
      } catch (e) {
        console.error("Error reading storage", e);
      }
    }
  }, []);

  const handleCategorySelect = (selectedCategory: string) => {
    setFormData(prev => ({ ...prev, category: selectedCategory }));

    // Smooth scroll to ideas form
    const formElement = document.getElementById('demand-expression-form');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.category || !formData.notes || !formData.price) {
      alert("Please fill in all required fields marked with *");
      return;
    }

    if (formData.hasSupplier && !formData.supplierName) {
      alert("Please specify the Preferred Supplier Name.");
      return;
    }

    setIsSubmitting(true);

    const newRequestItem: RequestItem = {
      name: formData.name,
      phone: formData.phone.slice(0, 4) + "****" + formData.phone.slice(-2), // mask slightly
      category: formData.category,
      notes: formData.notes,
      price: formData.price,
      hasSupplier: formData.hasSupplier,
      supplierName: formData.hasSupplier ? formData.supplierName : undefined,
      supplierContact: formData.hasSupplier ? formData.supplierContact : undefined,
      createdAt: "Just now"
    };

    try {
      // 1. Real Firestore persistence check
      if (db && !isQuotaExceeded()) {
        await addDoc(collection(db, 'marketplace_requests'), {
          ...formData,
          createdAt: new Date().toISOString(),
          language
        });
      }
    } catch (firebaseErr: any) {
      console.warn("Firestore write failed. Saving locally instead.", firebaseErr);
      const errStr = String(firebaseErr?.message || firebaseErr).toLowerCase();
      if (errStr.includes('quota') || errStr.includes('resource-exhausted') || errStr.includes('limit exceeded')) {
        await markQuotaExceeded();
      }
    } finally {
      // 2. Local persistence fallback/co-existence
      const updatedList = [newRequestItem, ...customRequests];
      setCustomRequests(updatedList);
      localStorage.setItem('sacco_marketplace_suggestions', JSON.stringify(updatedList));

      setIsSubmitting(false);
      setShowSuccess(true);

      // Reset form
      setFormData({
        name: '',
        phone: '',
        category: '',
        notes: '',
        price: '',
        hasSupplier: false,
        supplierName: '',
        supplierContact: ''
      });

      // Clear toast after 5 seconds
      setTimeout(() => {
        setShowSuccess(false);
      }, 6000);
    }
  };

  const previewItems = [
    {
      id: "p1",
      icon: Car,
      iconColor: "text-slate-7000 bg-emerald-500/10",
      title: ui.categories.vehicles,
      desc: language === 'am' ? "ለመኪናዎች፣ SUVs፣ የታክሲ አገልግሎቶች እና ለከተማ ትራንስፖርት ቫኖች የሚሆኑ የብድር ፋይናንሲንግ አማራጮች።" : "Pre-approved tripartite cooperative financing for urban transportation, including compact cars, SUVs, and city vans.",
      sampleProduct: "Toyota 7-Seater / Suzuki Dzire",
      estRepayment: "Starts from 12,500 ETB / month"
    },
    {
      id: "p2",
      icon: Sofa,
      iconColor: "text-amber-500 bg-amber-500/10",
      title: ui.categories.household,
      desc: language === 'am' ? "ለቢሮ እና ለቤት የሚሆኑ ጥራት ያላቸው የቤት ዕቃዎች፣ ጠረጴዛዎች፣ ወንበሮች እንዲሁም ማብሰያዎችን እና ፍሪጆችን ያካትታል።" : "High-quality office/home furniture, executive desks, conference chairs, commercial induction cookers, and refrigerators.",
      sampleProduct: "Steel Desk & 2-Burner Cooker",
      estRepayment: "Starts from 2,300 ETB / month"
    },
    {
      id: "p3",
      icon: ShoppingBag,
      iconColor: "text-slate-7000 bg-emerald-500/10",
      title: ui.categories.consumables,
      desc: language === 'am' ? "ለንግድ ሱቆች፣ ካፊቴሪያዎች እና ሆቴሎች የሚሆኑ የጅምላ እህል፣ ዘይት፣ ዱቄት እና ሳሙናዎች አቅርቦት።" : "Bulk supplies of grains, premium cooking oil, bakers' wheat flour, and high-volume grocery consumables.",
      sampleProduct: "Bulk Oil Cases & Baking Flour 50kg Bags",
      estRepayment: "Starts from 1,400 ETB / month"
    },
    {
      id: "p4",
      icon: Box,
      iconColor: "text-slate-7000 bg-emerald-500/10",
      title: ui.categories.other,
      desc: language === 'am' ? "ለእርስዎ ንግድ የሚሆኑ ሌሎች ማናቸውንም ልዩ የካፒታል እቃዎች፣ መሳሪያዎች እና የፍጆታ አቅርቦቶችን ያካተተ ትስስር።" : "Other custom tailored workspace equipment, electrical toolsets, and capital goods requested directly by members.",
      sampleProduct: "Tailored to Custom Spec",
      estRepayment: "Flexible repayment terms"
    }
  ];

  return (
    <div className="pt-24 pb-16 min-h-screen bg-[#f5f5f7] font-sans">

      {/* Toast Alert */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -40 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-lg bg-emerald-600 text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3 border border-emerald-500/20"
          >
            <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center shrink-0">
              <Check className="text-slate-900" size={18} />
            </div>
            <div>
              <p className="font-extrabold text-sm">{ui.successMsg}</p>
              <p className="text-xs text-slate-600 mt-1">
                {language === 'am'
                  ? "የአባላት ፍላጎቶች ድምርን በመጠቀም ከአቅራቢዎች ጋር ምርጥ ዋጋ እንደራደራለን!"
                  : "We use cumulative requirements to negotiate price drops from major bulk distributors."
                }
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-orange-500 to-yellow-400 text-slate-900 py-20 px-6 sm:px-12 rounded-b-[3rem] relative overflow-hidden -mt-24 pt-36 border-b border-orange-400">
        <div className="absolute top-0 right-0 w-96 h-96 bg-white/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600/20 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-5xl mx-auto relative z-10 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 border border-white/30 text-xs font-bold uppercase tracking-widest text-slate-900 shadow-sm">
            <Store size={14} />
            {ui.heroBadge}
          </div>
          <h1 className="text-5xl sm:text-7xl font-black tracking-tighter leading-[1.05] text-slate-900">
            {ui.heroTitle}
          </h1>
          <p className="text-lg sm:text-xl text-slate-900 max-w-3xl mx-auto font-bold leading-relaxed">
            {ui.heroSubtitle}
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-12 space-y-24">

        {isQuotaExceeded() && (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 flex gap-3.5 text-amber-900 text-sm shadow-sm relative overflow-hidden -mt-6">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
            <Info className="text-amber-600 shrink-0 mt-0.5" size={20} />
            <div className="space-y-1">
              <p className="font-black text-slate-800">Cooperative Local Storage Sinking Mode Active</p>
              <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                Amarach Sacco's free cloud database daily write quota is currently saturated. To prevent loss of data or application hangs, the system has seamlessly shifted into an Offline-Safe local engine. All requests and proposals remain completely saved and editable directly in your local browser session.
              </p>
            </div>
          </div>
        )}

        {/* Explore Active Products FIRST (Redirect Option) */}
        <section className="bg-yellow-500 rounded-[2.5rem] p-8 sm:p-12 text-slate-900 relative overflow-hidden shadow-lg border border-yellow-400">
          <div className="absolute right-0 top-0 w-48 h-48 bg-white/30 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/40 rounded-full text-xs font-bold text-slate-800 border border-white/50 uppercase tracking-widest">
                <Sparkles size={12} />
                Now Active
              </div>
              <h2 className="text-4xl sm:text-5xl font-black tracking-tighter text-slate-900">{ui.activeProductsTitle}</h2>
              <p className="text-slate-800 text-base sm:text-lg leading-relaxed font-semibold">
                {ui.activeProductsDesc}
              </p>
            </div>
            <Link to="/marketplace/products" className="shrink-0">
              <Button className="bg-white text-yellow-600 hover:bg-slate-50 font-bold px-6 py-4 rounded-2xl flex items-center gap-2 h-auto text-base transition-all border-none shadow-md">
                {ui.activeProductsButton}
                <ArrowRight size={18} />
              </Button>
            </Link>
          </div>
        </section>

        {/* Coming Soon Category Showcase */}
        <section className="space-y-8">
          <div className="text-center max-w-3xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-black tracking-[0.2em] text-emerald-600 bg-emerald-100 px-3 py-1 rounded-full uppercase">
              <Store size={12} />
              Coming Soon Catalog
            </div>
            <h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter">{ui.comingSoonTitle}</h2>
            <p className="text-slate-600 font-medium">
              {ui.comingSoonDesc}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {previewItems.map(item => (
              <div
                key={item.id}
                className="bg-white border-none rounded-[32px] p-6 sm:p-8 hover:scale-[1.02] transition-transform duration-300 relative group overflow-hidden flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className={`p-3 rounded-2xl ${item.iconColor} shrink-0`}>
                      <item.icon size={28} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-widest bg-yellow-400/10 text-amber-800 px-3 py-1 rounded-full border border-yellow-400/20">
                      Phase I Queue
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <h3 className="text-2xl font-black tracking-tight text-slate-900">
                      {item.title}
                    </h3>
                    <p className="text-slate-500 text-sm leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>

                <div className="pt-6 mt-6 border-t border-slate-200 flex items-center justify-between gap-4">
                  <div className="text-xs text-slate-400">
                    <div>Sample Standard: <strong className="text-slate-700">{item.sampleProduct}</strong></div>
                    <div>{item.estRepayment}</div>
                  </div>

                  <Button
                    onClick={() => handleCategorySelect(item.title)}
                    className="bg-black text-white hover:bg-slate-800 text-xs font-bold px-4 py-2.5 rounded-xl flex items-center gap-1 shrink-0 border-none transition-colors"
                  >
                    {ui.expressInterestBtn}
                    <ArrowUpRight size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Customer Registration Banner */}
        <section className="bg-gradient-to-r from-teal-900 via-emerald-950 to-teal-950 rounded-[2.5rem] p-8 sm:p-12 shadow-xl text-white border border-teal-800 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/20 rounded-full text-xs font-bold text-emerald-300 border border-emerald-500/30 uppercase tracking-widest">
                <Handshake size={12} />
                {language === 'am' ? "የደንበኞች ምዝገባ" : "CUSTOMER REGISTRATION"}
              </div>
              <h2 className="text-3xl md:text-4xl font-black tracking-tight text-yellow-400 animate-pulse">
                {language === 'am' ? "በአማራጭ ሳኮ ይመዝገቡና ተጠቃሚ ይሁኑ" : "Become a Registered Sacco Member"}
              </h2>
              <p className="text-slate-900 text-sm sm:text-base leading-relaxed font-semibold">
                {language === 'am'
                  ? "በከተማችን መኪናዎችን፣ የቤትና ቢሮ እቃዎችን፣ የኤሌክትሮኒክስ ማብሰያዎችን ወይም የምግብ ምርቶችን ለመግዛት የአማራጭ ሳኮ አባል በመሆን እስከ 80% የብድር ክፍያ ያግኙ። ዛሬውኑ የደንበኛነት ምዝገባዎን ያጠናቅቁ።"
                  : "Looking to purchase vehicles, household electronics, work desks or food consumables? Register as a member to unlock up to 80% SACCO financing directly to pre-approved suppliers."}
              </p>
            </div>
            <Link to="/marketplace/products" className="shrink-0 w-full md:w-auto">
              <Button className="w-full bg-white text-emerald-950 hover:bg-slate-100 font-extrabold px-6 py-4 rounded-2xl flex items-center justify-center gap-2 h-auto text-base shadow-lg hover:scale-105 transition-all">
                {language === 'am' ? "እንደ ደንበኛ ይመዝገቡ" : "Register as a Customer"}
                <ArrowRight size={18} />
              </Button>
            </Link>
          </div>
        </section>

        {/* Member Demand Form */}
        <section id="demand-expression-form" className="bg-white rounded-[2.5rem] p-8 sm:p-12 shadow-xl border border-slate-200 relative">
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-600/5 rounded-bl-[150px] pointer-events-none" />

          <div className="space-y-4 max-w-3xl mb-8 relative z-10">
            <div className="inline-flex items-center gap-1 px-3 py-1 bg-emerald-50 rounded-full text-xs font-bold text-emerald-700 border border-emerald-100 uppercase tracking-widest">
              <MessageSquare size={12} />
              CO-CREATE SACCO PARTNERSHIPS
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              {ui.ideasTitle}
            </h2>
            <p className="text-slate-600 leading-relaxed font-medium">
              {ui.ideasDesc}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">{ui.formName}</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g. Abebe Kebede"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all font-medium text-slate-900 bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">{ui.formPhone}</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="e.g. 0911000000"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all font-medium text-slate-900 bg-white"
                  required
                />
              </div>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">{ui.formCategory}</label>
                <select
                  value={formData.category}
                  onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all font-medium text-slate-900 bg-white"
                  required
                >
                  <option value="">{ui.formCategoryPlaceholder}</option>
                  <option value={ui.categories.vehicles}>{ui.categories.vehicles}</option>
                  <option value={ui.categories.household}>{ui.categories.household}</option>
                  <option value={ui.categories.consumables}>{ui.categories.consumables}</option>
                  <option value={ui.categories.other}>{ui.categories.other}</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">{ui.formPrice}</label>
                <input
                  type="text"
                  value={formData.price}
                  onChange={e => setFormData(prev => ({ ...prev, price: e.target.value }))}
                  placeholder="e.g. 150,000"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all font-medium text-slate-900 bg-white"
                  required
                />
              </div>

            </div>

            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">{ui.formNotes}</label>
              <textarea
                rows={4}
                value={formData.notes}
                onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Briefly explain the exact tools, quantity, parameters or delivery needs."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600/30 transition-all font-medium text-slate-900 bg-white"
                required
              />
            </div>

            {/* Supplier Proposition toggle */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Handshake className="text-emerald-600 shrink-0" size={20} />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">{ui.formHasSupplier}</h4>
                    <p className="text-xs text-slate-500">
                      {language === 'am' ? "አማራጭ አቅራቢን በማቅረብ ድርድርን ለማፋጠን ይረዳሉ" : "Recommending an existing business partner speeds up tripartite contract onboarding."}
                    </p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.hasSupplier}
                    onChange={e => setFormData(prev => ({ ...prev, hasSupplier: e.target.checked }))}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {formData.hasSupplier && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-200"
                >
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">{ui.formSupplierName}</label>
                    <input
                      type="text"
                      value={formData.supplierName}
                      onChange={e => setFormData(prev => ({ ...prev, supplierName: e.target.value }))}
                      placeholder="e.g. Ethio Traders Ltd."
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-900 bg-white"
                      required={formData.hasSupplier}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">{ui.formSupplierContact}</label>
                    <input
                      type="text"
                      value={formData.supplierContact}
                      onChange={e => setFormData(prev => ({ ...prev, supplierContact: e.target.value }))}
                      placeholder="e.g. +251 9... / Bole Road"
                      className="w-full px-3 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-900 bg-white"
                    />
                  </div>
                </motion.div>
              )}
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-emerald-600 text-white hover:bg-emerald-600/95 text-base font-extrabold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  {ui.formSubmitting}
                </>
              ) : (
                <>
                  <Plus size={18} />
                  {ui.formSubmit}
                </>
              )}
            </Button>
          </form>
        </section>



      </div>
    </div>
  );
};
