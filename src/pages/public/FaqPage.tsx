import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ChevronDown, 
  Search, 
  HelpCircle, 
  MessageSquare, 
  ArrowRight, 
  UserCheck, 
  ShieldCheck, 
  Landmark,
  Layers,
  Sparkles
} from 'lucide-react';
import { useLanguage } from '../../App';
import { useOutletContext, Link } from 'react-router-dom';
import { SystemConfig } from '../../types';
import { cn } from '../../lib/utils';

// Localized FAQ Dataset
const getFaqData = (lang: string) => {
  const data: Record<string, Array<{ id: string; category: string; question: string; answer: string }>> = {
    en: [
      {
        id: 'q1',
        category: 'membership',
        question: 'How do I join the SACCO?',
        answer: 'You can join by creating an account on our website and applying for membership from your dashboard. Our team will review your application within 24 hours.'
      },
      {
        id: 'q2',
        category: 'loans',
        question: 'What are the interest rates for loans?',
        answer: 'We offer competitive interest rates starting from 8% APR, depending on the loan product and your member status. All rates are transparent with no hidden fees.'
      },
      {
        id: 'q3',
        category: 'safety',
        question: 'Is my money safe?',
        answer: 'Yes, Amarach SACCO is fully regulated and your deposits are insured. We use world-class security to protect your data, privacy, and capital funds.'
      },
      {
        id: 'q4',
        category: 'savings',
        question: 'Can I save regularly?',
        answer: 'Absolutely! We have various savings plans, including fixed deposits, flexible daily savings, and targeted savings, tailored specifically to your financial goals.'
      },
      {
        id: 'q5',
        category: 'membership',
        question: 'Where is your physical office located?',
        answer: 'Our main headquarters is situated in Addis Ababa, Ethiopia. We serve our cooperative community digitally and physically, with multiple support channels.'
      },
      {
        id: 'q6',
        category: 'savings',
        question: 'What is Amarach Equb and how is it secure?',
        answer: 'Amarach Equb is a digitized version of the traditional rotational savings pool. Managed with smart SACCO ledgers, it ensures transparency, eliminates the risk of defaults, and qualifies active participants for low-interest loans.'
      },
      {
        id: 'q7',
        category: 'loans',
        question: 'How does the Tripartite Credit Financing work?',
        answer: 'The SACCO acts as a financial guarantor and partner. Once a member qualifies, the SACCO directly co-invests and purchases the capital goods (like cars, machineries, or equipment) from our approved supplier partners, establishing reliable tripartite payment terms.'
      },
      {
        id: 'q8',
        category: 'suppliers',
        question: 'Who can become an approved Sacco Partner Supplier?',
        answer: 'Any registered dealership, bulk importer, furniture maker, or certified manufacturer offering premium products can apply. Simply fill out the registration form on our Marketplace page to be reviewed by our board.'
      }
    ],
    am: [
      {
        id: 'q1',
        category: 'membership',
        question: 'እንዴት SACCOን መቀላቀል እችላለሁ?',
        answer: 'በድረ-ገፃችን ላይ አካውንት በመክፈት እና ከዳሽቦርድዎ ለአባልነት በማመልከት መቀላቀል ይችላሉ። ቡድናችን ማመልከቻዎን በ24 ሰዓታት ውስጥ ይመረምራል።'
      },
      {
        id: 'q2',
        category: 'loans',
        question: 'ለብድሮች የወለድ መጠኖች ምን ያህል ናቸው?',
        answer: 'እንደ ብድሩ አይነት እና እንደ አባልነት ደረጃዎ ከ 8% APR ጀምሮ ተወዳዳሪ የወለድ መጠኖችን እናቀርባለን። ሁሉም መጠኖች ግልጽ እና ድብቅ ክፍያዎችን ያላካተቱ ናቸው።'
      },
      {
        id: 'q3',
        category: 'safety',
        question: 'ገንዘቤ ደህንነቱ የተጠበቀ ነው?',
        answer: 'አዎ፣ አማራጭ SACCO ሙሉ በሙሉ በሕግ ቁጥጥር የሚደረግበት እና ተቀማጭ ገንዘብዎ ዋስትና ያለው ነው። የእርስዎን ውሂብ፣ ግላዊነት እና የካፒታል ፈንድ ለመጠበቅ አስተማማኝ ደህንነትን እንጠቀማለን።'
      },
      {
        id: 'q4',
        category: 'savings',
        question: 'በመደበኛነት መቆጠብ እችላለሁ?',
        answer: 'በፍጹም! ለግቦችዎ ተስማሚ የሆኑ ቋሚ ቁጠባዎችን፣ ተለዋዋጭ ዕለታዊ ቁጠባዎችን እና ለአላማ የሚቀመጡ የቁጠባ እቅዶችን ጨምሮ የተለያዩ አማራጮች አሉን።'
      },
      {
        id: 'q5',
        category: 'membership',
        question: 'ዋናው ቢሮአችሁ የት ነው የሚገኘው?',
        answer: 'ዋናው መሥሪያ ቤታችን አዲስ አበባ፣ ኢትዮጵያ ውስጥ ይገኛል። በዲጂታል አማራጮች እና በተለያዩ የድጋፍ መስመሮች በመጠቀም በመላው አገሪቱ የሚገኙትን አባሎቻችንን በብቃት እናገለግላለን።'
      },
      {
        id: 'q6',
        category: 'savings',
        question: 'የአማራጭ እቁብ ምንድን ነው? ደህንነቱስ እንዴት ነው የሚረጋገጠው?',
        answer: 'የአማራጭ እቁብ የባህላዊ እቁብ ዘመናዊ እና በዲጂታል የታገዘ ስሪት ነው። በሳኮ የሂሳብ መዛግብት የሚመራ በመሆኑ ግልጽነትን ያረጋግጣል፤ አለመከፈልን ያስቀራል፤ እንዲሁም ንቁ ተሳታፊዎችን ዝቅተኛ ወለድ ላለው ብድር ዝግጁ ያደርጋል።'
      },
      {
        id: 'q7',
        category: 'loans',
        question: 'የሶስትዮሽ ዋስትና ፋይናንስ (Tripartite Credit) እንዴት ይሰራል?',
        answer: 'ሳኮ በአባል እና በአቅራቢ መካከል የፋይናንስ ዋስትና እና አጋር ሆኖ ይሰራል። አባል ብቁ ሲሆን፥ ሳኮ በቀጥታ ከተፈቀዱ የአጋር አቅራቢዎች ጋር በመተባበር እቃዎችን (እንደ መኪና፣ ማሽነሪ ወይም የቤት እቃዎች) በመግዛት በአስተማማኝ የሶስትዮሽ ክፍያ ውል እንዲቀርብ ያደርጋል።'
      },
      {
        id: 'q8',
        category: 'suppliers',
        question: 'ማን የተፈቀደ አቅራቢ መሆን ይችላል?',
        answer: 'ማንኛውም ጥራት ያላቸውን ምርቶች የሚያቀርብ ህጋዊ የንግድ ድርጅት፣ አስመጪ፣ የመኪና ሻጭ፣ ወይም የተረጋገጠ አምራች መሆን ይችላል። በገበያ ቦታ ገፃችን ላይ ያሉትን ፎርሞች በመሙላት ለአመራር ቦርዱ ጥያቄ ማቅረብ ይቻላል።'
      }
    ],
    om: [
      {
        id: 'q1',
        category: 'membership',
        question: 'Akkaamittin SACCOtti dabalamuu danda’a?',
        answer: 'Websaayitii keenya irratti herrega banachuun dashboard keessan irraa miseensummaaf galmaa’uu dandeessu. Gareen keenya Sa\'aatii 24 keessatti galmee keessan qorata.'
      },
      {
        id: 'q2',
        category: 'loans',
        question: 'Dhalaan liqii meeqa dhiyyeessitu?',
        answer: 'Akka gosa oomishaa fi sadarkaa miseensummaa keessaniitti dhalaa dorgomaa 8% APR irraa jalqabu ni dhiyeessina. Kaffaltiin dhokataan hin jiru.'
      },
      {
        id: 'q3',
        category: 'safety',
        question: 'Maallaqni koo amansiisaadhaa?',
        answer: 'Eeyyee, Amarach SACCO guutummaatti kan to’atamee fi qusannaan keessan wabii kan qabudha. Nageenya guutuuf teeknoolojii ammayyaa fayyadamna.'
      },
      {
        id: 'q4',
        category: 'savings',
        question: 'Yeroo hunda qusachuu nan danda’aa?',
        answer: 'Baay’ee mijeessinee jirra! Karoora qusannaa adda addaa, qusannaa yeroo gabaabaa fi qusannaa kaayyoo irratti hundaa’e qabna.'
      },
      {
        id: 'q5',
        category: 'membership',
        question: 'Waajjirri keessan eessa argama?',
        answer: 'Waajjirri keenya inni guddaan Finfinnee (Addis Ababa), Itiyoophiyaa keessatti argama. Karaa dijiitaalaa fi qaamaan miseensota keenya ni tajaajilla.'
      },
      {
        id: 'q6',
        category: 'savings',
        question: 'Amarach Equb maalidha? Akkamitti nageenyi isaa mirkanaa’a?',
        answer: 'Amarach Equb sirna qusannaa aadaa gara dijiitaalawaatti jijjiireedha. Sirna Saccotiin waan deemuf amanamummaa qaba, akkasumas liqii dhala xiqqaa argachuuf carraa bana.'
      },
      {
        id: 'q7',
        category: 'loans',
        question: 'Liqiin sadness (Tripartite) akkamitti hojjeta?',
        answer: 'SACCOn wabii ta’uun miseensota keenyaaf meeshaalee gurguddoo (konkolaataa, meeshaa manaa) dhiyeessitoota mirkanaa’an irraa bitee akka isaan gahan godha.'
      },
      {
        id: 'q8',
        category: 'suppliers',
        question: 'Eenyutu dhiyeessaa mirkanaa’e ta’uu danda’a?',
        answer: 'Dhaabbanni daldalaa dandeettii dhiyeessii qabu kamiyyuu nuff galmaa’ee meeshaalee isaa dhiyeessuu danda’a. Fuula gabaa keenya irratti unka guutaa.'
      }
    ]
  };
  return data[lang] || data.en;
};

// UI text mappings
const getLabels = (lang: string) => {
  const labels: Record<string, any> = {
    en: {
      searchPlaceholder: "Search questions, keywords, or topics...",
      categories: {
        all: "All FAQs",
        membership: "Membership & General",
        loans: "Loans & Financing",
        savings: "Savings & Equb",
        safety: "Safety & Security",
        suppliers: "Suppliers Program"
      },
      stillHaveQuestions: "Still have questions?",
      supportText: "If you cannot find the answer you are looking for, our cooperative support team is always ready to guide you.",
      contactUsBtn: "Connect with Support Desk",
      noResults: "No matching questions found. Try adjusting your search keywords.",
      expandAll: "Expand All",
      collapseAll: "Collapse All"
    },
    am: {
      searchPlaceholder: "ጥያቄዎችን፣ ቁልፍ ቃላትን ወይም ርዕሶችን ይፈልጉ...",
      categories: {
        all: "ሁሉም ጥያቄዎች",
        membership: "አባልነት እና አጠቃላይ",
        loans: "ብድር እና ፋይናንስ",
        savings: "ቁጠባ እና እቁብ",
        safety: "ደህንነት እና ዋስትና",
        suppliers: "ለአቅራቢዎች ድጋፍ"
      },
      stillHaveQuestions: "ተጨማሪ ጥያቄ አለዎት?",
      supportText: "የሚፈልጉትን ምላሽ ካላገኙ የነጻ የደንበኞች አገልግሎት መስመራችን ላይ በማንኛውም ሰዓት ልንረዳዎት ዝግጁ ነን።",
      contactUsBtn: "ድጋፍ ሰጪ ቡድንን ያግኙ",
      noResults: "የሚዛመድ ጥያቄ አልተገኘም። እባክዎ በሌላ ቃል እንደገና ይሞክሩ።",
      expandAll: "ሁሉንም ክፈት",
      collapseAll: "ሁሉንም ዝጋ"
    },
    om: {
      searchPlaceholder: "Gaaffiiwwan, jechoota furtuu ykn mata duree barbaadi...",
      categories: {
        all: "Ilaalcha Guutuu",
        membership: "Miseensummaa & Odeeffannoo",
        loans: "Liqii & Faayinaansii",
        savings: "Qusannaa & Equb",
        safety: "Nageenya & Wabummaa",
        suppliers: "Dhiyeessitoota"
      },
      stillHaveQuestions: "Gaaffii dabalataa qabduu?",
      supportText: "Yoo gaaffii keessaniif deebii argachuu baattan, gareen keenya yeroo hunda isin gargaaruuf qophiidha.",
      contactUsBtn: "Gargaarsa Argadhu",
      noResults: "Gaaffiin walitti hidhamu dhabameera. Mee irra deebi'ii barbaadi.",
      expandAll: "Hunda Bani",
      collapseAll: "Hunda Cufi"
    }
  };
  return labels[lang] || labels.en;
};

// FAQ Item Component
const FAQItem = ({ 
  question, 
  answer, 
  isOpen, 
  onToggle 
}: { 
  question: string; 
  answer: string; 
  isOpen: boolean; 
  onToggle: () => void; 
}) => {
  return (
    <div className={cn(
      "border rounded-2xl overflow-hidden transition-all duration-300 shadow-sm",
      isOpen 
        ? "border-brand-primary/40 bg-brand-primary/[0.02] ring-1 ring-brand-primary/10 shadow-md" 
        : "border-slate-100 bg-slate-50/70 hover:border-slate-300 hover:bg-slate-50"
    )}>
      <button 
        onClick={onToggle}
        className="w-full flex items-center justify-between p-5 sm:p-6 text-left transition-colors focus:outline-none"
        aria-expanded={isOpen}
      >
        <span className="font-bold text-slate-900 pr-4 text-sm sm:text-base tracking-tight">{question}</span>
        <div className={cn(
          "shrink-0 p-1.5 rounded-full bg-white shadow-sm border border-slate-100 transition-transform duration-300",
          isOpen ? "rotate-180 bg-brand-primary text-white border-brand-primary" : "text-slate-500"
        )}>
          <ChevronDown size={16} />
        </div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
          >
            <div className="px-5 pb-6 sm:px-6 sm:pb-6 text-slate-600 leading-relaxed text-xs sm:text-sm border-t border-slate-100/60 pt-4 bg-white/70">
              {answer}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const FaqPage = () => {
  const { language, t } = useLanguage();
  const { config } = useOutletContext<{ config: SystemConfig | null }>();
  const visibility = config?.publicSectionsVisibility || {} as any;

  // Search & Filters State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  const faqs = useMemo(() => getFaqData(language), [language]);
  const labels = useMemo(() => getLabels(language), [language]);

  // Filter Logic
  const filteredFaqs = useMemo(() => {
    return faqs.filter(faq => {
      const matchesSearch = 
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) || 
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [faqs, searchQuery, selectedCategory]);

  const toggleItem = (id: string) => {
    setOpenIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    filteredFaqs.forEach(faq => {
      next[faq.id] = true;
    });
    setOpenIds(next);
  };

  const collapseAll = () => {
    setOpenIds({});
  };

  // Helper icons for UI tabs
  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'all': return <Layers size={14} />;
      case 'membership': return <UserCheck size={14} />;
      case 'loans': return <Landmark size={14} />;
      case 'savings': return <Sparkles size={14} />;
      case 'safety': return <ShieldCheck size={14} />;
      case 'suppliers': return <MessageSquare size={14} />;
      default: return <HelpCircle size={14} />;
    }
  };

  return (
    <section className="py-24 sm:py-32 px-4 sm:px-6 bg-slate-50/40 min-h-screen">
      <div className="max-w-4xl mx-auto">
        
        {/* Hero Section */}
        {visibility.faqHero !== false && (
          <div className="text-center space-y-4 mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-brand-primary/10 rounded-full text-xs font-bold text-brand-primary uppercase tracking-widest">
              <HelpCircle size={12} />
              {t('faq')}
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-slate-950 leading-[1.1] tracking-tighter">
              {t('faq_title') || "Frequently Asked Questions"}
            </h1>
            <p className="text-sm sm:text-base md:text-lg text-slate-500 leading-relaxed max-w-xl mx-auto font-medium">
              {t('faq_subtitle') || "Everything you need to know about Amarach SACCO services and membership."}
            </p>
          </div>
        )}

        {/* Improved Search Box */}
        <div className="relative mb-8 max-w-xl mx-auto">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400">
            <Search size={20} />
          </div>
          <input
            type="text"
            className="w-full pl-12 pr-4 py-4 rounded-2xl border border-slate-200 bg-white shadow-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 focus:border-brand-primary text-sm sm:text-base transition-all font-medium"
            placeholder={labels.searchPlaceholder}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")}
              className="absolute right-4 inset-y-0 text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
            >
              Clear
            </button>
          )}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
          {Object.entries(labels.categories).map(([key, label]) => {
            const isActive = selectedCategory === key;
            return (
              <button
                key={key}
                onClick={() => {
                  setSelectedCategory(key);
                  collapseAll();
                }}
                className={cn(
                  "inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition-all h-10",
                  isActive
                    ? "bg-brand-primary text-white border-brand-primary shadow-sm shadow-brand-primary/10"
                    : "bg-white text-slate-600 border-slate-200/80 hover:border-slate-400"
                )}
              >
                {getCategoryIcon(key)}
                <span>{label as string}</span>
              </button>
            );
          })}
        </div>

        {/* Collapse Control Actions */}
        {filteredFaqs.length > 0 && (
          <div className="flex justify-end gap-4 mb-4">
            <button 
              onClick={expandAll}
              className="text-xs sm:text-sm font-bold text-brand-primary hover:text-brand-primary/80 transition-colors"
            >
              {labels.expandAll}
            </button>
            <span className="text-slate-200">|</span>
            <button 
              onClick={collapseAll}
              className="text-xs sm:text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              {labels.collapseAll}
            </button>
          </div>
        )}

        {/* FAQ list */}
        {visibility.faqList !== false && (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredFaqs.length > 0 ? (
                filteredFaqs.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25, delay: index * 0.04 }}
                  >
                    <FAQItem 
                      question={item.question} 
                      answer={item.answer} 
                      isOpen={!!openIds[item.id]}
                      onToggle={() => toggleItem(item.id)}
                    />
                  </motion.div>
                ))
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-16 bg-white rounded-3xl border border-slate-100 p-8 shadow-sm"
                >
                  <p className="text-slate-400 text-sm sm:text-base font-semibold mb-2">
                    {labels.noResults}
                  </p>
                  <button 
                    onClick={() => { setSearchQuery(""); setSelectedCategory("all"); }}
                    className="text-xs sm:text-sm text-brand-primary font-bold hover:underline"
                  >
                    Reset all filters
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Still Have Questions Call-To-Action Banner */}
        <div className="mt-16 bg-gradient-to-r from-teal-900 via-emerald-950 to-teal-950 rounded-3xl p-8 sm:p-10 shadow-xl border border-teal-800 text-white relative overflow-hidden">
          <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[80%] bg-gradient-to-b from-white/10 to-transparent rounded-full blur-3xl opacity-50 pointer-events-none" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl text-center md:text-left">
              <span className="inline-block px-3 py-1 bg-white/10 rounded-full text-xs font-bold tracking-widest text-emerald-300 uppercase">
                Support Hub
              </span>
              <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-yellow-400">
                {labels.stillHaveQuestions}
              </h3>
              <p className="text-emerald-50 text-xs sm:text-sm leading-relaxed font-medium">
                {labels.supportText}
              </p>
            </div>
            <Link to="/contact" className="shrink-0 w-full md:w-auto">
              <button className="w-full md:w-auto bg-white hover:bg-slate-100 text-slate-950 font-black px-6 py-4 rounded-2xl flex items-center justify-center gap-2 text-sm shadow-md transition-all active:scale-[0.98]">
                {labels.contactUsBtn}
                <ArrowRight size={16} />
              </button>
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
};
