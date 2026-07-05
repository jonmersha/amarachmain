import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { format } from 'date-fns';
import DOMPurify from 'dompurify';
import { ArrowRight, Star, Users, Briefcase, TrendingUp, Globe, Zap, ShieldCheck, Megaphone, ExternalLink, X, ChevronLeft, ChevronRight, Volume2, Sparkles, Clock, Dices, Store, Check } from 'lucide-react';
import { Button, Card, Badge } from '../../components/ui';
import { useAuth, useLanguage } from '../../App';
import { useOutletContext, useNavigate } from 'react-router-dom';
import { PublicEqubList } from '../../components/PublicEqubList';
import { MarketplacePreview } from '../../components/MarketplacePreview';
import { SystemConfig, Partner, BlogPost, AdCampaign, NewsUpdate } from '../../types';
import { cn, getYouTubeEmbedUrl } from '../../lib/utils';
import { collection, query, where, orderBy, onSnapshot, limit } from '../../lib/db';
import { db } from '../../lib/db';

// @ts-expect-error TS doesn't know about png
import bannerImg from '../../assets/banner.png';
// @ts-expect-error TS doesn't know about jpg
import officeImg from '../../assets/office.jpg';

const HERO_SLIDES = [
  {
    title: "hero_title_1",
    subtitle: "hero_subtitle_1",
    image: bannerImg,
    cta: "hero_cta_1",
    badge: "hero_badge_1",
    link: "/about"
  },
  {
    title: "hero_title_2",
    subtitle: "hero_subtitle_2",
    image: officeImg,
    cta: "hero_cta_2",
    badge: "hero_badge_2",
    link: "/services"
  },
  {
    title: "hero_title_3",
    subtitle: "hero_subtitle_3",
    image: bannerImg,
    cta: "hero_cta_3",
    badge: "hero_badge_3",
    link: "/contact"
  }
];

const statSubtitles: Record<string, Record<string, string>> = {
  customers_reached: {
    en: "Active, verified users across all supportive cooperative unions",
    am: "በሁሉም የኅብረት ሥራ ማኅበራት ተደራሽ የሆኑ ገባሪና የተረጋገጡ ተጠቃሚዎች",
    om: "Miseensota mirkanaa'an hunda gajjallaa gamtaa keessatti"
  },
  loans_financed: {
    en: "Empowering local businesses, farms and micro-enterprises directly",
    am: "አነስተኛ ሥራዎችን፣ እርሻዎችንና ጥቃቅን ኢንተርፕራይዞችን በቀጥታ ማብቃት",
    om: "Daldala xixiqqoo fi qonna babal'isuuf liqii kenname"
  },
  total_savings: {
    en: "Safely secured, audited deposits building long-term local wealth",
    am: "ደህንነቱ የተጠበቀና በኦዲት የተረጋገጠ አጠቃላይ የኅብረተሰብ ቁጠባ",
    om: "Qusannoo miseensotaa haala amansiisaan olkaa'ame"
  },
  active_members: {
    en: "Engaged shareholders contributing to regional economic growth",
    am: "ለክልላዊ ኢኮኖሚ ዕድገት አስተዋጽዖ የሚያደርጉ ፋይናንሳዊ ባለድርሻ አካላት",
    om: "Hirmaattota hawaasummaa dinagdee naannoo guddisan"
  }
};

const FadeInScroll = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.6, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

export const Home = () => {
  const { user, profile } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const getSlideText = (slide: any, field: string) => {
    if (!slide) return '';
    const langKey = `${field}_${language}`;
    if (slide[langKey]) {
      return slide[langKey];
    }
    if (slide[field]) {
      return t(slide[field]);
    }
    return '';
  };

  const getHomeContentText = (key: string, defaultVal: string) => {
    const localizedKey = `${key}_${language}`;
    let val = config?.homePageContent?.[localizedKey] || config?.homePageContent?.[key];
    if (val) {
      const lower = val.toLowerCase();
      // Filter out stale default loan / security copy to ensure our new Equb copy shines
      if (
        lower.includes('fast approval') || 
        lower.includes('instant approval') || 
        lower.includes('world-class security') || 
        lower.includes('military-grade encryption') ||
        lower.includes('ፈጣን ፈቃዶች') ||
        lower.includes('ፈጣን ይሁንታ') ||
        lower.includes('የአለም ደረጃ ደህንነት') ||
        lower.includes('hayyama saffisaa') ||
        lower.includes('mirkaneessa saffisaa') ||
        lower.includes('nageenya sadarkaa')
      ) {
        return defaultVal;
      }
      return val;
    }
    return defaultVal;
  };

  const getTestiText = (testi: any, field: string) => {
    if (!testi) return '';
    const localizedKey = `${field}_${language}`;
    if (testi[localizedKey]) {
      return testi[localizedKey];
    }
    if (testi[field]) {
      return t(testi[field]) || testi[field];
    }
    return '';
  };
  const { partners, onLogin, onEnterDashboard, config, ads = [] } = useOutletContext<{ partners: Partner[], onLogin: () => void, onEnterDashboard: () => void, config: SystemConfig | null, ads: Advertisement[] }>();
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [latestNews, setLatestNews] = useState<NewsUpdate[]>([]);
  const [latestBlogs, setLatestBlogs] = useState<BlogPost[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const q = query(collection(db, 'news_updates'), orderBy('createdAt', 'desc'), limit(3));
    const unsub = onSnapshot(q, (snap) => {
      const items: NewsUpdate[] = [];
      snap.forEach(doc => {
        const data = doc.data();
        if (data.status === 'published' && (data.targetAudience === 'all' || !data.targetAudience)) {
          items.push({ id: doc.id, ...data } as NewsUpdate);
        }
      });
      setLatestNews(items);
    });

    const unsubBlogs = onSnapshot(collection(db, 'blogs'), (snap) => {
      const fetchedBlogs = snap.docs.map(d => ({ ...d.data(), id: d.id } as BlogPost));
      setLatestBlogs(fetchedBlogs.reverse().slice(0, 3));
    });

    return () => { unsub(); unsubBlogs(); };
  }, []);

  const testimonialsList = (Array.isArray(config?.testimonials) && config.testimonials.length > 0) 
    ? config.testimonials 
    : [
        { name: "Abebe Kebede", role: 'testi_role_1', quote: 'testi_quote_1', img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150" },
        { name: "Sara Tadesse", role: 'testi_role_2', quote: 'testi_quote_2', img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150" },
        { name: "Dawit Mengistu", role: 'testi_role_3', quote: 'testi_quote_3', img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150" }
      ];

  const promoAds = ads.filter(ad => ad.placement === 'featured' || ad.placement === 'both');

  const activeHeroSlides = (Array.isArray(config?.heroSlides) && config.heroSlides.length > 0) 
    ? config.heroSlides.map((slide, i) => ({ ...slide, image: HERO_SLIDES[i % HERO_SLIDES.length].image })) 
    : HERO_SLIDES;

  const [currentPromoIndex, setCurrentPromoIndex] = useState(0);
  const [isPromoPaused, setIsPromoPaused] = useState(false);

  const sectionsVisibility = config?.publicSectionsVisibility || {
    hero: true,
    trust: true,
    metrics: true,
    whyChooseUs: true,
    testimonials: true,
    ctas: true,
    blog: true
  };

  useEffect(() => {
    if (promoAds.length <= 1 || isPromoPaused) return;
    const interval = setInterval(() => {
      setCurrentPromoIndex(prev => (prev + 1) % promoAds.length);
    }, 9000);

    return () => clearInterval(interval);
  }, [promoAds.length, isPromoPaused]);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % activeHeroSlides.length);
    }, 8000);
    return () => clearInterval(timer);
  }, [activeHeroSlides.length]);

  const featuresCarouselRef = React.useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleScroll = () => {
      if (!featuresCarouselRef.current) return;
      const container = featuresCarouselRef.current;
      const center = container.scrollLeft + container.clientWidth / 2;
      
      Array.from(container.children).forEach((child) => {
        const el = child as HTMLElement;
        const childCenter = el.offsetLeft + el.clientWidth / 2;
        const distance = Math.abs(center - childCenter);
        const maxDistance = container.clientWidth / 1.5;
        
        const ratio = Math.max(0, 1 - distance / maxDistance);
        const scale = 0.8 + (0.5 * ratio);
        const opacity = 0.3 + (0.7 * ratio);

        const zIndex = Math.round(ratio * 50);

        el.style.transform = `scale(${scale})`;
        el.style.opacity = `${opacity}`;
        el.style.zIndex = `${zIndex}`;
        el.style.transition = 'transform 0.1s ease-out, opacity 0.1s ease-out, z-index 0.1s ease-out';
      });
    };

    const container = featuresCarouselRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
      setTimeout(handleScroll, 100);
    }

    const timer = setInterval(() => {
      if (container) {
        const { scrollLeft, scrollWidth, clientWidth } = container;
        if (scrollLeft + clientWidth >= scrollWidth - 50) {
          container.scrollTo({ left: 0, behavior: 'auto' });
        } else {
          container.scrollBy({ left: 546, behavior: 'smooth' });
        }
      }
    }, 4000);

    return () => {
      clearInterval(timer);
      if (container) container.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const WHY_CHOOSE_CARDS = [
    {
      id: 'comprehensive',
      color: 'bg-black',
      textColor: 'text-white/80',
      icon: <Sparkles size={32} />,
      badge: getHomeContentText('comprehensiveGrowthBadge', language === 'am' ? 'ሁለንተናዊ የፋይናንስ አገልግሎቶች' : language === 'om' ? 'Tajaajila Faayinaansii Guutuu' : 'Comprehensive Financial Services'),
      title: getHomeContentText('comprehensiveGrowthTitle', language === 'am' ? 'ከቁጠባ በላይ።' : language === 'om' ? 'Qusannoo qofa miti.' : 'More than just savings.'),
      desc: getHomeContentText('comprehensiveGrowthDesc', language === 'am' ? 'ከዕለታዊ የባንክ አገልግሎት እና የድንገተኛ ጊዜ ብድሮች እስከ ገበያ ትስስር እና ልዩ የኢንቨስትመንት ማዕቀፎች ድረስ፣ አማራጭ የተሟላ የፋይናንስ ጉዞዎን ያግዛል።' : language === 'om' ? 'Tajaajila baankii guyyaa guyyaa fi liqii ariifachiisaa irraa eegalee hanga gabaa fi investimantii addaatti, Amarach imala faayinaansii keessan guutuu ni deeggara.' : 'From everyday banking and instant emergency loans to curated marketplace deals and exclusive investment pools, Amarach empowers your complete financial journey.'),
      action: { label: getHomeContentText('applyNowCta', language === 'am' ? 'አሁን ይመዝገቡ' : language === 'om' ? 'Ammummaa Galmaa\'i' : 'Apply Now'), onClick: () => navigate('/membership') }
    },
    {
      id: 'marketplace',
      color: 'bg-brand-secondary',
      textColor: 'text-indigo-100',
      icon: <Store size={32} />,
      badge: language === 'am' ? 'የተረጋገጠ የገበያ ቦታ' : language === 'om' ? 'Gabaa Mirkanaa\'aa' : 'Verified Marketplace',
      title: language === 'am' ? 'ልዩ ጥቅሞችን ያግኙ።' : language === 'om' ? 'Faayidaa Addaa Argadhu.' : 'Unlock Exclusive Value.',
      desc: language === 'am' ? 'ልዩ እቃዎችን ከታመኑ አባላት ጋር ለመገበያየት የኛን የገበያ ቦታ ይጠቀሙ። የተሻሉ ቅናሾችን ለማግኘት የህብረት ስራ ማህበርዎን ጥቅም ይጠቀሙ።' : language === 'om' ? 'Gabaa keenya addaa keessatti mi\'a qulqullina qabu miseensota amanaman waliin bituu fi gurguruuf itti fayyadamaa.' : 'Access our dedicated marketplace to trade and buy exclusive goods with trusted peers. Leverage your cooperative benefits to negotiate better deals.',
      action: { label: language === 'am' ? 'ገበያውን ያስሱ' : language === 'om' ? 'Gabaa Daawwadhu' : 'Explore Marketplace', onClick: () => navigate('/marketplace') }
    },
    {
      id: 'secure',
      color: 'bg-brand-secondary',
      textColor: 'text-emerald-100',
      icon: <ShieldCheck size={32} />,
      title: getHomeContentText('secureBankingTitle', t('secure_banking')),
      desc: getHomeContentText('secureBankingDesc', t('secure_banking_desc')),
    },
    {
      id: 'loans',
      color: 'bg-blue-600',
      textColor: 'text-blue-100',
      icon: <Briefcase size={32} />,
      title: language === 'am' ? 'ፈጣን የድንገተኛ ጊዜ ብድሮች' : language === 'om' ? 'Liqii Ariifachiisaa Yeroo Hatattamaa' : 'Instant Emergency Loans',
      desc: language === 'am' ? 'ያለ ባህላዊ የባንክ ውጣ ውረድ ለድንገተኛ እና ለግል ብድሮች ፈጣን ማረጋገጫ ያግኙ። ለድንገተኛ የፋይናንስ ፍላጎቶችዎ ቅድሚያ እንሰጣለን።' : language === 'om' ? 'Osoo baankii aadaa hin rakkisiin liqii ariifachiisaa fi dhuunfaaf mirkaneessa ariifataa argadhaa.' : 'Get quick approval processes for emergency and personal loans without the traditional banking red tape. We prioritize your immediate financial needs.',
    },
    {
      id: 'savings',
      color: 'bg-amber-500',
      textColor: 'text-amber-100',
      icon: <TrendingUp size={32} />,
      title: language === 'am' ? 'ዘመናዊ ከፍተኛ ወለድ ያላቸው ቁጠባዎች' : language === 'om' ? 'Qusannoo Dhala Olaanaa Qabu' : 'Smart High-Yield Savings',
      desc: language === 'am' ? 'በተበጁ ከፍተኛ ወለድ በሚያስገኙ የቁጠባ ሂሳቦቻችን እና ግብ ተኮር የህብረት ስራ ማህበር የገንዘብ ድጋፍ እድሎች ሀብትዎ ሲያድግ ይመልከቱ።' : language === 'om' ? 'Herrega qusannoo dhala olaanaa fi carraa fandii waldaa irratti hundaa\'een qabeenyi keessan yoo guddatus ilaalaa.' : 'Watch your wealth grow with our tailored high-interest savings accounts and goal-based cooperative funding opportunities.',
    },
    {
      id: 'community',
      color: 'bg-brand-secondary',
      textColor: 'text-purple-100',
      icon: <Users size={32} />,
      title: language === 'am' ? 'በማህበረሰብ የሚመራ ስነ-ምህዳር' : language === 'om' ? 'Hawaasa irratti kan hundaa\'e' : 'Community Driven Ecosystem',
      desc: language === 'am' ? 'የተረጋገጠ የባለሙያዎች እና የንግድ ተቋማት አውታረ መረብን ይቀላቀሉ። ሀብትን፣ እድሎችን እና የህብረት ስራ ጥቅሞችን በመጋራት አብረን እናድጋለን።' : language === 'om' ? 'Cidha ogeeyyii fi daldaltoota mirkanaa\'anitti makamaa. Waliin guddanna, qabeenya, carraa fi faayidaa waliin qooddanna.' : 'Join a verified network of professionals and businesses. We grow together, sharing wealth, opportunities, and cooperative benefits.',
    },
    {
      id: 'governance',
      color: 'bg-brand-secondary',
      textColor: 'text-teal-100',
      icon: <Star size={32} />,
      title: language === 'am' ? 'ግልጽ አስተዳደር' : language === 'om' ? 'Bulchiinsa Ifaa' : 'Transparent Governance',
      desc: language === 'am' ? 'በእኛ የፋይናንስ አሰራር፣ በቦርድ ውሳኔዎች እና በግል የኢንቨስትመንት ጉዞዎ ላይ ሙሉ እይታ። ምንም የተደበቁ ክፍያዎች የሉም።' : language === 'om' ? 'Hojii faayinaansii keenya, murtoo boordii fi imala investimantii dhuunfaa keessan irratti iftoomina guutuu.' : 'Full visibility into our financial operations, board decisions, and your personal investment journey. No hidden fees.',
    },
    {
      id: 'digital',
      color: 'bg-orange-500',
      textColor: 'text-orange-100',
      icon: <Globe size={32} />,
      title: language === 'am' ? 'ቀዳሚ ዲጂታል ተደራሽነት' : language === 'om' ? 'Karaan Dijitaalaa' : 'Digital First Access',
      desc: language === 'am' ? 'ሁሉንም ነገር ከእጅዎ መዳፍ ያስተዳድሩ። በማንኛውም ጊዜ፣ በማንኛውም ቦታ የህብረት ስራ ፖርትፎሊዮዎን ያለምንም እንከን በድህረ-ገጽ እና በሞባይል ማግኘት ይደሰቱ።' : language === 'om' ? 'Hunda isaa harka keessan irraa to\'adhaa. Yeroo kamiyyuu, bakka kamittiyyuu poortfooliyoo keessan karaa weebii fi moobaayilii argachuu dandeessu.' : 'Manage everything from the palm of your hand. Enjoy seamless web and mobile access to your cooperative portfolio, anytime, anywhere.',
    }
  ];

  const SAVING_PRODUCTS = [
    {
      id: 'regular',
      title: language === 'am' ? 'መደበኛ ቁጠባ' : language === 'om' ? 'Qusannoo Idilee' : 'Regular Savings',
      desc: language === 'am' ? 'ተለዋዋጭ እና ተደራሽ። በዕለታዊ ቀሪ ሂሳብዎ ላይ ተወዳዳሪ የወለድ መጠኖችን እያገኙ በሚፈልጉበት ጊዜ ገንዘብዎን ያስገቡ እና ያውጡ። የዕለት ተዕለት ፋይናንስዎን ደህንነቱ በተጠበቀ ሁኔታ ለማስተዳደር ፍጹም ነው።' : language === 'om' ? 'Salphaa fi argachuuf salphaa. Herrega guyyaa guyyaa irratti dhala dorgomaa argachaa yeroo barbaaddanitti maallaqa keessan galchuu fi baasuu dandeessu. Faayinaansii guyyaa guyyaa haala amansiisaa ta\'een to\'achuuf filatamaadha.' : 'Flexible and accessible. Deposit and withdraw your funds whenever you need them while earning competitive interest rates on your daily balance. Perfect for managing your day-to-day finances securely.',
      image: 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=800',
      badge: language === 'am' ? 'በብዛት የተመረጠ' : language === 'om' ? 'Baay\'ee Filatamaa' : 'Most Popular',
      color: 'bg-brand-secondary'
    },
    {
      id: 'fixed',
      title: language === 'am' ? 'የጊዜ ገደብ ተቀማጭ' : language === 'om' ? 'Qusannoo Yeroo Murtaa\'aa' : 'Fixed Time Deposit',
      desc: language === 'am' ? 'ገንዘብዎን ለተወሰነ ጊዜ ያስቀምጡ እና በእኛ ከፍተኛ ዋስትና በተረጋገጠ የወለድ መጠን ይደሰቱ። ለረጅም ጊዜ የሀብት እድገት እና ቁጠባዎን ከዋጋ ንረት ለመጠበቅ ተስማሚ ነው።' : language === 'om' ? 'Maallaqa keessan yeroo murtaa\'eef qusachuun dhala keenya olaanaa ta\'e argadhaa. Guddina qabeenya yeroo dheeraa fi qusannoo keessan dhiibbaa gatii irraa eeguuf filatamaadha.' : 'Lock in your funds for a specific period and enjoy our highest guaranteed interest rates. Ideal for long-term wealth growth and protecting your savings from inflation.',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800',
      badge: language === 'am' ? 'ከፍተኛ አቅም' : language === 'om' ? 'Galii Olaanaa' : 'High Yield',
      color: 'bg-brand-secondary'
    },
    {
      id: 'children',
      title: language === 'am' ? 'የህጻናት ቁጠባ' : language === 'om' ? 'Qusannoo Daaimmanii' : 'Children’s Savings',
      desc: language === 'am' ? 'የልጅዎን የወደፊት ህይወት አስቀድመው ይጠብቁ። ትምህርታቸውን፣ ህልማቸውን እና ብሩህ ህይወታቸውን ለመደገፍ ያለምንም የአገልግሎት ክፍያ እና የውስብስብ ወለድ ሂሳብ ይክፈቱ።' : language === 'om' ? 'Fuuldura mucaa keessanii daftanii eegaa. Barnoota, abjuu fi jireenya ifaa isaanii deeggaruuf herrega kaffaltii tajaajilaa malee fi dhala dachaadhaan banaa.' : 'Secure your child\'s future early. Open an account with zero maintenance fees and compounded interest to fund their education, dreams, and a bright start in life.',
      image: '/ethiopian_children_school.png',
      badge: language === 'am' ? 'የወደፊት ትኩረት' : language === 'om' ? 'Xiyyeeffannoo Fuulduraa' : 'Future Focus',
      color: 'bg-amber-500'
    },
    {
      id: 'goal',
      title: language === 'am' ? 'ግብ/የታለመ ቁጠባ' : language === 'om' ? 'Qusannoo Galmaa' : 'Target/Goal Savings',
      desc: language === 'am' ? 'ስለ አዲስ መኪና፣ ቤት ወይም ሠርግ እያለሙ ነው? ተቀማጭ ገንዘብዎን ለተወሰነ ግብ ያቅዱ እና ለፋይናንስ ስነ-ስርዓትዎ የሽልማት ቦነስ ይቀበሉ።' : language === 'om' ? 'Konkolaataa haaraa, mana ykn cidha abjootaa jirtu? Qusannoo keessan galma murtaa\'eef ofumaan akka raawwatu godhaa, akkasumas naamusaa faayinaansii keessaniif badhaasa argadhaa.' : 'Dreaming of a new car, a home, or a wedding? Automate your deposits towards a specific goal and receive milestone bonuses for your financial discipline.',
      image: 'https://images.unsplash.com/photo-1518183214770-9c8b5b565c15?auto=format&fit=crop&q=80&w=800',
      badge: language === 'am' ? 'የሽልማት ቦነስ' : language === 'om' ? 'Badhaasa Galmaa' : 'Milestone Rewards',
      color: 'bg-blue-500'
    }
  ];

  const LOAN_PRODUCTS = [
    {
      id: 'emergency',
      title: language === 'am' ? 'የድንገተኛ ጊዜ ብድር' : language === 'om' ? 'Liqii Hatattamaa' : 'Emergency Loan',
      desc: language === 'am' ? 'ለህክምና፣ ለትምህርት፣ ለአነስተኛ ንግድ፣ ለእርሻ ግብዓቶች እና ለበዓል ወጪዎች የሚውል ፈጣን ብድር።' : language === 'om' ? 'Kaffaltii yaalaa, mana barumsaa, daldala xiqqaa, meeshaalee qonnaaf fi baasii ayyaanaaf.' : 'Medical bills, school fees, or urgent stock purchase. Small business inventory or agricultural inputs. Holiday expenses or seasonal business cycles.',
      image: 'https://images.unsplash.com/photo-1614028674026-a65e31bfd27c?auto=format&fit=crop&q=80&w=800',
      badge: language === 'am' ? 'ፈጣን ማረጋገጫ' : language === 'om' ? 'Mirkaneessa Ariifataa' : 'Fast Approval',
      color: 'bg-red-500'
    },
    {
      id: 'personal',
      title: language === 'am' ? 'የግል ብድር' : language === 'om' ? 'Liqii Dhuunfaa' : 'Personal Loan',
      desc: language === 'am' ? 'ለኤሌክትሮኒክስ ዕቃዎች፣ ለቤት ዕቃዎች ወይም ለአነስተኛ የቤት ጥገናዎች የሚውል።' : language === 'om' ? 'Meeshaalee elektirooniksii, meeshaalee manaa ykn suphaa manaa xiqqaa bituuf.' : 'Electronic goods, furniture, or minor home repairs.',
      image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
      badge: language === 'am' ? 'ተለዋዋጭ' : language === 'om' ? 'Jijjiiramaa' : 'Flexible',
      color: 'bg-blue-500'
    },
    {
      id: 'investment',
      title: language === 'am' ? 'የኢንቨስትመንት ብድር' : language === 'om' ? 'Liqii Invastimantii' : 'Investment Loan',
      desc: language === 'am' ? 'ለሪል ስቴት፣ ለተሽከርካሪ ግዢ ወይም ለትልቅ የንግድ ማስፋፊያ።' : language === 'om' ? 'Riiil isteetii, konkolaataa bituu ykn babal\'ina daldalaa guddaaf.' : 'Real estate, vehicle purchase, or large business expansion.',
      image: 'https://images.unsplash.com/photo-1664575602554-2087b04935a5?auto=format&fit=crop&q=80&w=800',
      badge: language === 'am' ? 'እድገት ተኮር' : language === 'om' ? 'Xiyyeeffannoo Guddinaa' : 'Growth Focus',
      color: 'bg-brand-secondary'
    }
  ];

  return (
    <div className="space-y-0 bg-slate-50">
      {/* Hero Section */}
      {sectionsVisibility.hero !== false && (
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden bg-blue-950">
        
        {/* Soft blur overlay at the bottom for smooth transition */}
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-b from-transparent to-slate-50 z-20 pointer-events-none" />

        {/* Image Background / Header Image */}
        <div className="absolute inset-0 bg-blue-950 shrink-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, scale: 1.05 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="absolute inset-0"
            >
              <img 
                src={activeHeroSlides[current].image} 
                alt="" 
                className="w-full h-full object-cover opacity-60"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          </AnimatePresence>
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
              className="absolute inset-0 z-10 pointer-events-none"
            >
              {/* Premium dark gradient mesh over image */}
              <div className="absolute inset-0 bg-gradient-to-t from-blue-950 via-blue-950/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-blue-950/80 via-transparent to-transparent" />
              <div className="absolute inset-0 bg-brand-primary/20 mix-blend-color" />
              <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[70%] bg-brand-primary/30 rounded-full blur-[120px]" />
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Text Content */}
        <div className="w-full relative z-20 max-w-6xl mx-auto flex flex-col items-center text-center px-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center w-full"
            >
              <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-[88px] font-black text-white leading-[1.02] tracking-tighter max-w-5xl mx-auto drop-shadow-sm mb-8">
                {getSlideText(activeHeroSlides[current], 'title').split(' ').slice(0, -1).join(' ')}{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary to-emerald-400 block sm:inline">
                  {getSlideText(activeHeroSlides[current], 'title').split(' ').slice(-1)}
                </span>
              </h1>
              
              <p className="text-lg sm:text-xl md:text-2xl text-slate-300 max-w-3xl mx-auto leading-relaxed font-medium">
                {getSlideText(activeHeroSlides[current], 'subtitle')}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Unified Action Buttons */}
          <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto p-2 bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 shadow-2xl">
            <Button 
              variant="outline"
              onClick={() => navigate(activeHeroSlides[current].link || '/about')}
              className="rounded-full w-full sm:w-auto px-8 py-4 text-sm font-bold border-white/20 text-white hover:bg-white hover:text-blue-950 transition-all shadow-sm"
            >
              {getHomeContentText('learnMoreCta', t('learn_more'))}
            </Button>
            <Button 
              onClick={() => navigate('/products?tab=equb')}
              className="rounded-full w-full sm:w-auto px-8 py-4 text-sm font-bold bg-brand-primary text-white hover:bg-brand-primary/90 transition-all shadow-sm flex items-center justify-center gap-2 border-none"
            >
              <Dices size={18} />
              {language === 'am' ? 'እቁቦችን ያስሱ' : 'Explore Equbs'}
            </Button>
            <Button 
              onClick={() => navigate('/marketplace')}
              className="rounded-full w-full sm:w-auto px-8 py-4 text-sm font-bold bg-brand-secondary text-blue-950 hover:bg-brand-secondary/90 transition-all shadow-sm flex items-center justify-center gap-2 border-none"
            >
              <Store size={18} />
              {language === 'am' ? 'ገበያን ያስሱ' : 'Explore Marketplace'}
            </Button>
          </div>
        </div>
      </section>
      )}

      {/* Core Mission Values (Bento Grid Layout) */}
      {sectionsVisibility.hero !== false && (
      <section className="bg-white relative py-24 sm:py-32 z-30 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <FadeInScroll className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-5xl md:text-7xl font-black text-black tracking-tighter leading-tight">
              {language === 'am' ? 'ስለ እኛ' : 'Who We Are'}
            </h2>
            <p className="text-slate-500 text-xl font-medium mt-4">
              {language === 'am' ? 'ማህበረሰባችንን ለማብቃት ያለን ጽኑ ዓላማ።' : 'Our driving purpose to empower our community.'}
            </p>
          </FadeInScroll>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-7xl mx-auto">
            {/* Mission - Full width */}
            <FadeInScroll className="lg:col-span-2 relative overflow-hidden rounded-[40px] bg-brand-primary text-white min-h-[400px] flex items-center shadow-2xl group">
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200" 
                  className="w-full h-full object-cover opacity-40 transition-transform duration-1000 group-hover:scale-105" 
                  alt="Mission" 
                />
                <div className="absolute inset-0 bg-gradient-to-r from-blue-950 via-brand-primary/90 to-transparent" />
              </div>
              <div className="relative z-10 p-10 lg:p-20 max-w-3xl">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 mb-6">
                  <TrendingUp size={16} className="text-amber-400" />
                  <span className="text-sm font-bold tracking-widest uppercase">
                    {language === 'am' ? 'ተልዕኮ' : language === 'om' ? 'Ergama' : 'Our Mission'}
                  </span>
                </div>
                <h3 className="text-4xl lg:text-6xl font-black mb-6 leading-tight">
                  {language === 'am' ? 'ቀጣይነት ያለው እድገት' : 'Empowering growth & prosperity.'}
                </h3>
                <p className="text-xl text-slate-300 font-medium leading-relaxed">
                  {language === 'am' 
                    ? 'ቀጣይነት ያለው እድገትና ብልጽግናን የሚያበረታቱ ተደራሽ እና ፈጠራ ያላቸው የፋይናንስ አገልግሎቶችን መስጠት።' 
                    : 'To empower our community through accessible, innovative, and transparent financial services that foster sustainable wealth creation.'}
                </p>
              </div>
            </FadeInScroll>

            {/* Vision - Half width */}
            <FadeInScroll className="relative overflow-hidden rounded-[40px] bg-amber-500 text-white min-h-[400px] flex flex-col justify-end p-10 lg:p-14 shadow-2xl group">
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://images.unsplash.com/photo-1493612276216-ee3925520721?auto=format&fit=crop&q=80&w=800" 
                  className="w-full h-full object-cover opacity-40 transition-transform duration-1000 group-hover:scale-105" 
                  alt="Vision" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
              </div>
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/30 backdrop-blur-md border border-white/20 mb-6">
                  <Sparkles size={16} className="text-amber-200" />
                  <span className="text-sm font-bold tracking-widest uppercase">
                    {language === 'am' ? 'ራዕይ' : language === 'om' ? 'Mul\'ata' : 'Our Vision'}
                  </span>
                </div>
                <h3 className="text-3xl lg:text-4xl font-black mb-4 leading-tight">
                  {language === 'am' ? 'ግንባር ቀደም ዲጂታል መሆን።' : 'Leading digital-first SACCO.'}
                </h3>
                <p className="text-lg text-slate-200 font-medium">
                  {language === 'am' 
                    ? 'በአባል አገልግሎት የላቀ ብቃትና በፋይናንሳዊ አቅም ግንባታ የሚታወቅ በክልሉ ግንባር ቀደም ዲጂታል SACCO መሆን።' 
                    : 'To be recognized for excellence in member service and technological empowerment across the region.'}
                </p>
              </div>
            </FadeInScroll>

            {/* Values - Half width */}
            <FadeInScroll className="relative overflow-hidden rounded-[40px] bg-[#f8f9fa] text-blue-950 min-h-[400px] flex flex-col justify-start p-10 lg:p-14 shadow-xl group border border-slate-200/80">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-secondary/10 rounded-full blur-[80px]" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white shadow-sm border border-slate-200 mb-6">
                  <ShieldCheck size={16} className="text-brand-secondary" />
                  <span className="text-sm font-bold tracking-widest uppercase text-slate-800">
                    {language === 'am' ? 'ዋና እሴቶች' : language === 'om' ? 'Duudhaalee' : 'Core Values'}
                  </span>
                </div>
                <h3 className="text-3xl lg:text-4xl font-black mb-8 text-blue-950 leading-tight">
                  {language === 'am' ? 'በእምነት ላይ የተመሰረተ።' : 'Built on absolute trust.'}
                </h3>
                <ul className="space-y-5">
                  {[
                    language === 'am' ? 'ታማኝነት እና ግልጽነት' : 'Integrity & Transparency',
                    language === 'am' ? 'ቀጣይነት ያለው ፈጠራ' : 'Continuous Innovation',
                    language === 'am' ? 'የላቀ የአባል አገልግሎት' : 'Excellence in Service',
                    language === 'am' ? 'የአባላት አቅም ግንባታ' : 'Member-Focused Growth'
                  ].map((text, i) => (
                    <li key={i} className="flex items-center gap-4 text-lg font-bold text-slate-700">
                      <div className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center shrink-0">
                        <Check size={18} className="text-brand-secondary" strokeWidth={3} />
                      </div>
                      {text}
                    </li>
                  ))}
                </ul>
              </div>
            </FadeInScroll>
          </div>
        </div>
      </section>
      )}

      {/* Prospectus Membership CTA */}
      {user && profile && !profile.isMember && profile.membershipStatus === 'none' && (
      <section className="py-8 bg-orange-500 text-white relative overflow-hidden">
         <div className="absolute top-0 right-0 w-64 h-64 bg-orange-400 rounded-full blur-[100px] pointer-events-none" />
         <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600 rounded-full blur-[100px] pointer-events-none" />
         <FadeInScroll className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl text-center lg:text-left">
               <div className="inline-flex items-center gap-2 bg-orange-600/50 px-3 py-1 rounded-full text-xs font-bold border border-orange-400/30">
                 <Sparkles size={14} className="text-amber-200" />
                 Ready to take the next step?
               </div>
               <h2 className="text-3xl sm:text-4xl font-black">Complete Your Membership Application!</h2>
               <p className="text-orange-100 text-sm sm:text-base font-medium">
                 You have started your journey with us as a Prospectus. To unlock all savings products, instant loans, and full cooperative benefits, please submit your complete membership application today.
               </p>
            </div>
            <div className="shrink-0 flex gap-4">
              <Button 
                onClick={() => navigate('/membership')}
                className="bg-white text-orange-600 hover:bg-orange-50 px-8 py-6 rounded-full text-base font-black shadow-2xl transition-transform hover:-translate-y-1 border-none"
              >
                Apply for Membership Now
              </Button>
            </div>
         </FadeInScroll>
      </section>
      )}

      {/* Trust Section */}
      {sectionsVisibility.trust !== false && (
      <section className="py-8 bg-white border-y border-slate-50">
        <FadeInScroll className="max-w-7xl mx-auto px-6">
          <div className="flex flex-wrap justify-between items-center gap-12 opacity-40 grayscale hover:grayscale-0 transition-all duration-700">
            {partners.map((partner) => (
              <div key={partner.id} className="flex items-center gap-2 text-xl font-black tracking-tighter text-blue-950 uppercase">
                {partner.logoURL ? (
                  <img src={partner.logoURL} alt={partner.name} className="h-8 w-auto object-contain" />
                ) : (
                  <div className="h-8 w-8 bg-slate-100 rounded flex items-center justify-center text-[10px]">{partner.name[0]}</div>
                )}
                {partner.name}
              </div>
            ))}
          </div>
        </FadeInScroll>
      </section>
      )}

      {/* Metrics Section */}
      {sectionsVisibility.metrics !== false && (
      <section className="py-24 sm:py-32 bg-white text-left">
        <FadeInScroll className="max-w-7xl mx-auto px-6">
          <div className="max-w-4xl text-left space-y-4 mb-16">
            <h2 className="text-5xl md:text-7xl font-black text-black tracking-tighter leading-[1.05]">
              {language === 'am' ? "በቁጥር ሲገለጽ — የዓመቱ የፋይናንስ ኦዲት ሪፖርት" : language === 'om' ? "Guddina Keenya Lakkoofsaan" : "Our impact. In numbers."}
            </h2>
            <p className="text-slate-500 text-xl md:text-2xl font-medium leading-relaxed tracking-tight">
              {language === 'am' 
                ? "በፍትሃዊ የብድር አቅርቦትና ተደራሽ ቁጠባዎች የሕዝባችንን የኑሮ ህይወት በመለወጥ ላይ እንገኛለን።" 
                : language === 'om'
                ? "Dhiyeessii liqii madaalawaa fi qusannoo mirkanaa'aan jireenya hawaasa keenyaa jijjiiraa jirra."
                : "Providing fair loans, safe deposits and transparent operations that uplift our entire region."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12 sm:gap-8">
            {[
              { idKey: 'customers_reached', label: t('customers_reached'), value: config?.homeStats?.[`customersReached_${language}`] || config?.homeStats?.customersReached || "45k+" },
              { idKey: 'loans_financed', label: t('loans_financed'), value: config?.homeStats?.[`loansFinanced_${language}`] || config?.homeStats?.loansFinanced || "1200+" },
              { idKey: 'total_savings', label: t('total_savings'), value: config?.homeStats?.[`totalSavings_${language}`] || config?.homeStats?.totalSavings || "$25M+" },
              { idKey: 'active_members', label: t('active_members'), value: config?.homeStats?.[`branchesOpened_${language}`] || config?.homeStats?.branchesOpened || "15k+" },
            ].map((stat, i) => {
              const subtitle = statSubtitles[stat.idKey]?.[language] || statSubtitles[stat.idKey]?.['en'] || "Verified audited metrics";
              return (
                <div key={i} className="flex flex-col border-l border-slate-200 pl-8 py-2">
                  <h3 className="text-6xl lg:text-7xl font-black text-black tracking-tighter leading-none mb-4">
                    {stat.value}
                  </h3>
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-widest mb-1">{stat.label}</span>
                  <p className="text-sm text-slate-500 font-medium leading-relaxed max-w-[200px]">
                    {subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </FadeInScroll>
      </section>
      )}

      {/* High-Impact Featured Promotions Showcase (Large Half-Image/Half-Text Banner) */}
      {promoAds.length > 0 && (
        <section 
          className="py-24 sm:py-32 bg-blue-950 text-white overflow-hidden relative border-y border-blue-800"
          onMouseEnter={() => setIsPromoPaused(true)}
          onMouseLeave={() => setIsPromoPaused(false)}
        >
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-indigo-500/10 to-transparent pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-1/4 h-2/3 bg-gradient-to-tr from-emerald-500/5 to-transparent pointer-events-none" />

          <FadeInScroll className="max-w-7xl mx-auto px-6">
            <div className="text-left space-y-3 mb-6">
              <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
                {getHomeContentText('campaignsTitle', 'Exclusive Updates & Special Programs')}
              </h2>
              <p className="text-sm md:text-base text-slate-400 max-w-2xl font-medium">
                {getHomeContentText('campaignsDesc', 'Explore custom rates, premium packages, and high-yield savings goals curated exclusively by our board for our community.')}
              </p>
            </div>

            <div className="relative min-h-[400px] sm:min-h-0 lg:min-h-[440px] bg-brand-primary/60 rounded-[40px] border border-blue-800/80 overflow-hidden backdrop-blur-sm shadow-2xl">
              <AnimatePresence mode="wait">
                {promoAds.map((ad, idx) => {
                  if (idx !== currentPromoIndex) return null;
                  
                  // Premium Unsplash finance fallback images
                  const fallbackImages = [
                    "https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1544377193-33dcf4d68fb5?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=1200",
                    "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&q=80&w=1200"
                  ];
                  const displayImage = ad.imageUrl || fallbackImages[idx % fallbackImages.length];

                  return (
                    <motion.div
                      key={ad.id}
                      initial={{ opacity: 0, scale: 0.98, x: 20 }}
                      animate={{ opacity: 1, scale: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.98, x: -20 }}
                      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="grid grid-cols-1 lg:grid-cols-12 h-full lg:min-h-[440px]"
                    >
                      {/* Left: 50% Image Column with a nice overlay and layout style */}
                      <div className="lg:col-span-6 relative h-48 sm:h-64 lg:h-auto overflow-hidden bg-blue-950 border-b lg:border-b-0 lg:border-r border-blue-800/40">
                        <img 
                          src={displayImage} 
                          alt={ad.title} 
                          className="w-full h-full object-cover transition-transform duration-[12000ms] ease-out scale-100 hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-blue-950/90 via-blue-950/20 to-blue-950/10" />
                        
                        {/* Interactive Slide indicator text */}
                        <div className="absolute bottom-6 left-6 flex items-center gap-2">
                          <span className="bg-brand-primary text-white text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-lg flex items-center gap-1 border border-white/10">
                            <Megaphone size={11} className="text-white" />
                            Offer {idx + 1} of {promoAds.length}
                          </span>
                        </div>
                      </div>

                      {/* Right: 50% Text & Actions Column */}
                      <div className="lg:col-span-6 p-6 sm:p-8 lg:p-12 flex flex-col justify-between space-y-6 sm:space-y-8">
                        <div className="space-y-3 sm:space-y-4">
                          <div className="w-fit text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-widest bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            Limited Time Promo
                          </div>
                          
                          <h3 className="text-xl sm:text-2xl lg:text-3.5xl font-extrabold text-white leading-tight tracking-tight">
                            {ad.title}
                          </h3>
                          
                          <p className="text-slate-300 text-xs sm:text-sm md:text-base leading-relaxed font-medium">
                            {ad.content}
                          </p>
                        </div>

                        {/* More Buttons: Main CTA, Products Link, and Dashboard/Member CTA */}
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
                          {ad.link && (
                            <button
                              onClick={() => {
                                const trimmedLink = ad.link ? ad.link.trim() : '';
                                if (trimmedLink) {
                                  if (trimmedLink.startsWith('/')) {
                                    navigate(trimmedLink);
                                  } else {
                                    let formattedLink = trimmedLink;
                                    if (!/^https?:\/\//i.test(trimmedLink)) {
                                      formattedLink = `https://${trimmedLink}`;
                                    }
                                    window.open(formattedLink, '_blank', 'noopener,noreferrer');
                                  }
                                }
                              }}
                              className="px-5 py-3 bg-brand-primary text-white font-extrabold rounded-full text-xs sm:text-sm hover:bg-opacity-90 shadow-xl hover:shadow-brand-primary/20 flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
                            >
                              <span>{ad.linkText || 'Claim Offer'}</span>
                              <ExternalLink size={12} />
                            </button>
                          )}

                          <button
                            onClick={() => navigate('/products')}
                            className="hidden sm:flex px-5 py-3 bg-blue-900 hover:bg-blue-800 text-slate-200 font-extrabold rounded-full text-xs sm:text-sm items-center justify-center gap-2 transition-all hover:text-white"
                          >
                            Explore Our Products
                          </button>
                          
                          <button
                            onClick={user ? onEnterDashboard : onLogin}
                            className="hidden sm:flex px-5 py-3 bg-transparent hover:bg-white/5 text-amber-400 font-extrabold rounded-full text-xs sm:text-sm border border-amber-400/20 hover:border-amber-400/40 items-center justify-center gap-2 transition-all"
                          >
                            Become a Member
                          </button>
                        </div>

                        {/* Navigation / Control Row */}
                        <div className="flex items-center justify-between pt-6 border-t border-blue-800/60 mt-auto">
                          {/* Pagination Indicators */}
                          <div className="flex items-center gap-2">
                            {promoAds.map((_, i) => (
                              <button
                                key={i}
                                onClick={() => setCurrentPromoIndex(i)}
                                className={cn(
                                  "h-1.5 rounded-full transition-all duration-300",
                                  i === currentPromoIndex 
                                    ? "bg-amber-400 w-6" 
                                    : "bg-blue-800 hover:bg-slate-500 w-2"
                                )}
                                title={`Show campaign ${i + 1}`}
                              />
                            ))}
                          </div>

                          {/* Arrow Controls */}
                          <div className="flex items-center gap-3">
                            <button 
                              onClick={() => setCurrentPromoIndex(prev => (prev - 1 + promoAds.length) % promoAds.length)}
                              className="w-10 h-10 rounded-full bg-blue-900 hover:bg-blue-800 flex items-center justify-center text-slate-300 hover:text-white border border-blue-700 transition-colors"
                              title="Previous Promotion"
                            >
                              <ChevronLeft size={18} />
                            </button>
                            <span className="text-xs font-mono font-bold text-slate-400 min-w-[32px] text-center">
                              {currentPromoIndex + 1} / {promoAds.length}
                            </span>
                            <button 
                              onClick={() => setCurrentPromoIndex(prev => (prev + 1) % promoAds.length)}
                              className="w-10 h-10 rounded-full bg-blue-900 hover:bg-blue-800 flex items-center justify-center text-slate-300 hover:text-white border border-blue-700 transition-colors"
                              title="Next Promotion"
                            >
                              <ChevronRight size={18} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </FadeInScroll>
        </section>
      )}

      {/* Why Choose Us - Bento Grid */}
      {sectionsVisibility.whyChooseUs !== false && (
      <section className="py-24 sm:py-32 bg-white overflow-hidden">
        <FadeInScroll className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 mb-16">
            <div className="md:col-span-8 flex flex-col justify-center space-y-4">
              <h2 className="text-5xl md:text-7xl font-black text-black leading-tight tracking-tighter max-w-2xl">
                {getHomeContentText('whyChooseUsTitle', t('why_choose_us'))}
              </h2>
              <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-3xl">
                {getHomeContentText('whyChooseUsDesc', t('why_choose_us_desc'))}
              </p>
            </div>
          </div>
        </FadeInScroll>
          
        {/* Horizontal scroll container */}
        <div ref={featuresCarouselRef} className="flex overflow-x-auto snap-x snap-mandatory gap-24 py-20 px-6 lg:px-12 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {Array.from({ length: 5 }).flatMap(() => WHY_CHOOSE_CARDS).map((card, idx) => (
            <Card 
              key={`${card.id}-${idx}`}
              className={cn("shrink-0 w-[85vw] md:w-[450px] min-h-[480px] snap-center p-10 text-white rounded-[40px] border-none overflow-hidden relative flex flex-col justify-between group", card.color)}
            >
                {/* Icon */}
                <div className="w-16 h-16 rounded-3xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white border border-white/30 shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
                  {card.icon}
                </div>
                
                {/* Content */}
                <div className="space-y-4 relative z-10 mt-auto">
                  {card.badge && (
                    <span className="inline-block px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-md text-white font-bold text-xs tracking-widest uppercase mb-2">
                      {card.badge}
                    </span>
                  )}
                  <h3 className="text-4xl font-black tracking-tighter leading-tight">
                    {card.title}
                  </h3>
                  <p className={cn("text-lg leading-relaxed font-medium tracking-tight", card.textColor)}>
                    {card.desc}
                  </p>
                  
                  {/* Invisible spacer to maintain height if no action, or the action button */}
                  <div className="pt-4 h-16 flex items-end">
                    {card.action && (
                      <Button onClick={card.action.onClick} className="bg-brand-secondary text-blue-950 hover:bg-brand-secondary/90 w-fit rounded-full px-6 py-6 font-black text-sm transition-all border-none shadow-xl">
                        {card.action.label}
                        <ArrowRight size={18} className="ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}

          </div>
      </section>
      )}

      {/* Our Savings Products - ZigZag Layout */}
      <section className="py-24 sm:py-32 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          <FadeInScroll className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-5xl md:text-7xl font-black text-black tracking-tighter leading-tight">
              {language === 'am' ? 'የቁጠባ ሂሳብ አይነቶች' : 'Our Savings Products'}
            </h2>
            <p className="text-slate-500 text-xl font-medium mt-4">
              {language === 'am' ? 'ሀብትዎን እንዲያሳድጉ፣ የወደፊት ጊዜዎን እንዲጠብቁ እና ህልምዎን እውን እንዲያደርጉ የሚያግዙ የፋይናንስ መፍትሄዎች።' : 'Tailored financial solutions designed to help you grow your wealth, secure your future, and achieve your dreams.'}
            </p>
          </FadeInScroll>

          <div className="space-y-32">
            {SAVING_PRODUCTS.map((product, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <FadeInScroll key={product.id} className={cn("flex flex-col gap-12 lg:gap-20 items-center", isEven ? "lg:flex-row" : "lg:flex-row-reverse")}>
                  {/* Image Card */}
                  <div className="w-full lg:w-1/2">
                    <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[4/3] rounded-[40px] overflow-hidden shadow-2xl group bg-slate-200">
                      <img 
                        src={product.image} 
                        alt={product.title} 
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80" />
                      <div className="absolute bottom-8 left-8 right-8">
                        <span className={cn("inline-block px-4 py-1.5 rounded-full text-white font-bold text-xs tracking-widest uppercase shadow-lg border border-white/20 backdrop-blur-md mb-4", product.color)}>
                          {product.badge}
                        </span>
                        <h4 className="text-3xl font-bold text-white hidden sm:block">{product.title}</h4>
                      </div>
                    </div>
                  </div>
                  
                  {/* Text Content */}
                  <div className="w-full lg:w-1/2 space-y-6 px-4 lg:px-8">
                    <h3 className="text-4xl lg:text-5xl font-black tracking-tight text-blue-950 leading-tight">
                      {product.title}
                    </h3>
                    <p className="text-xl leading-relaxed text-slate-500 font-medium">
                      {product.desc}
                    </p>
                    <Button onClick={() => navigate('/products?tab=savings')} className="bg-brand-secondary text-blue-950 hover:bg-brand-secondary/80 rounded-full px-8 py-6 font-black transition-transform hover:-translate-y-1 shadow-xl border-none mt-4">
                      {language === 'am' ? 'ተጨማሪ ያንብቡ' : 'Learn More'}
                      <ArrowRight size={18} className="ml-2" />
                    </Button>
                  </div>
                </FadeInScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest News Section */}
      <section className="py-24 sm:py-32 bg-brand-primary text-white relative overflow-hidden">
        <div className="absolute inset-0 z-0">
           <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-brand-secondary/10 rounded-full blur-[120px] mix-blend-screen" />
           <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-brand-secondary/10 rounded-full blur-[100px] mix-blend-screen" />
        </div>
        <FadeInScroll className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-black tracking-tighter mb-4">
                {language === 'am' ? 'የቅርብ ጊዜ ዜናዎች እና ዝመናዎች' : language === 'om' ? 'Oduu Haaraa fi Odeeffannoo' : 'Latest News & Updates'}
              </h2>
              <p className="text-slate-400 text-lg font-medium">
                {language === 'am' ? 'ስለ አማራጭ፣ አዳዲስ አገልግሎቶች እና የፋይናንስ መረጃዎች ወቅታዊ መረጃዎችን ያግኙ።' : language === 'om' ? 'Waa\'ee Amarach, oomishaalee haaraa fi odeeffannoo faayinaansii yeroon hordofaa.' : 'Stay informed about Amarach, new product launches, and financial insights.'}
              </p>
            </div>
            <Button onClick={() => navigate('/blog')} variant="outline" className="border-blue-700 text-white hover:bg-white hover:text-black rounded-full px-6 py-2 transition-all">
              {language === 'am' ? 'ሁሉንም ዜናዎች ይመልከቱ' : language === 'om' ? 'Oduu Hunda Ilaali' : 'View All News'} <ArrowRight size={16} className="ml-2" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestNews.length > 0 ? latestNews.map((post) => (
              <Card key={post.id} className="bg-blue-900/50 border-blue-700 hover:border-indigo-500/50 transition-all overflow-hidden group cursor-pointer" onClick={() => navigate(`/news`)}>
                <div className="aspect-video relative overflow-hidden bg-blue-900 flex items-center justify-center text-center">
                  {post.imageUrl ? (
                    getYouTubeEmbedUrl(post.imageUrl) ? (
                      <iframe 
                        className="w-full h-full object-cover pointer-events-none"
                        src={`${getYouTubeEmbedUrl(post.imageUrl)}?controls=0&mute=1`} 
                        title={post.title}
                        frameBorder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                      />
                    ) : (
                      <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                    )
                  ) : (
                    <Megaphone className="text-slate-600 w-16 h-16 group-hover:scale-110 transition-transform duration-700" />
                  )}
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-brand-secondary border-none text-white font-bold px-3 py-1 backdrop-blur-md uppercase text-[10px] shadow-sm">
                      {post.type || 'News'}
                    </Badge>
                  </div>
                </div>
                <div className="p-6 md:p-8 space-y-4">
                  <p className="text-slate-400 text-xs font-bold tracking-widest uppercase">
                    {(() => {
                      try {
                        if (!post.createdAt) return 'Recent';
                        if (typeof post.createdAt.toDate === 'function') return format(post.createdAt.toDate(), 'MMM d, yyyy');
                        if (post.createdAt.seconds) return format(new Date(post.createdAt.seconds * 1000), 'MMM d, yyyy');
                        return format(new Date(post.createdAt), 'MMM d, yyyy');
                      } catch (e) {
                        return 'Recent';
                      }
                    })()}
                  </p>
                  <h3 className="text-xl font-bold text-white leading-snug group-hover:text-indigo-400 transition-colors">
                    {post.title}
                  </h3>
                  <p className="text-slate-400 text-sm line-clamp-2 leading-relaxed">
                    {DOMPurify.sanitize(post.content || '', { ALLOWED_TAGS: [] }).replace(/&nbsp;/g, ' ')}
                  </p>
                </div>
              </Card>
            )) : (
              <div className="col-span-3 text-center py-12 text-slate-500">
                {language === 'am' ? 'ምንም አዲስ ዜና የለም' : language === 'om' ? 'Oduun haaraan hin jiru' : 'No recent news updates'}
              </div>
            )}
          </div>
        </FadeInScroll>
      </section>

      {/* Our Loan Products - ZigZag Layout */}
      <section className="py-24 sm:py-32 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          <FadeInScroll className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-5xl md:text-7xl font-black text-black tracking-tighter leading-tight">
              {language === 'am' ? 'የብድር አይነቶች' : 'Our Loan Products'}
            </h2>
            <p className="text-slate-500 text-xl font-medium mt-4">
              {language === 'am' ? 'ለግል ፍላጎትዎ ወይም ለንግድዎ እድገት የሚሆኑ የተመቻቹ የብድር አቅርቦቶች።' : 'Empowering your personal and business ambitions with accessible, low-interest credit solutions.'}
            </p>
          </FadeInScroll>

          <div className="space-y-32">
            {LOAN_PRODUCTS.map((product, idx) => {
              const isEven = idx % 2 === 0;
              return (
                <FadeInScroll key={product.id} className={cn("flex flex-col gap-12 lg:gap-20 items-center", isEven ? "lg:flex-row-reverse" : "lg:flex-row")}>
                  {/* Image Card */}
                  <div className="w-full lg:w-1/2">
                    <div className="relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[4/3] rounded-[40px] overflow-hidden shadow-2xl group bg-slate-200">
                      <img 
                        src={product.image} 
                        alt={product.title} 
                        className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80" />
                      <div className="absolute bottom-8 left-8 right-8">
                        <span className={cn("inline-block px-4 py-1.5 rounded-full text-white font-bold text-xs tracking-widest uppercase shadow-lg border border-white/20 backdrop-blur-md mb-4", product.color)}>
                          {product.badge}
                        </span>
                        <h4 className="text-3xl font-bold text-white hidden sm:block">{product.title}</h4>
                      </div>
                    </div>
                  </div>
                  
                  {/* Text Content */}
                  <div className="w-full lg:w-1/2 space-y-6 px-4 lg:px-8">
                    <h3 className="text-4xl lg:text-5xl font-black tracking-tight text-blue-950 leading-tight">
                      {product.title}
                    </h3>
                    <p className="text-xl leading-relaxed text-slate-500 font-medium">
                      {product.desc}
                    </p>
                    <Button onClick={() => navigate('/products?tab=loans')} className="bg-brand-secondary text-blue-950 hover:bg-brand-secondary/80 rounded-full px-8 py-6 font-black transition-transform hover:-translate-y-1 shadow-xl border-none mt-4">
                      {language === 'am' ? 'ተጨማሪ ያንብቡ' : 'Learn More'}
                      <ArrowRight size={18} className="ml-2" />
                    </Button>
                  </div>
                </FadeInScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* Explore Our Ecosystem Section: Equb & Marketplace */}
      <section className="py-24 sm:py-32 bg-white relative overflow-hidden">
        
        <FadeInScroll className="max-w-7xl mx-auto px-6 relative z-10 space-y-16">
          
          <div className="text-center max-w-3xl mx-auto mb-8">
            <h2 className="text-5xl md:text-7xl font-black text-black tracking-tighter leading-tight">
              {language === 'am' ? 'የማህበረሰብ አገልግሎቶችን ያስሱ' : language === 'om' ? 'Tajaajila Hawaasaa Daawwadhu' : 'Explore Community Services'}
            </h2>
            <p className="text-slate-500 text-xl font-medium mt-4">
              {language === 'am' ? 'በንቃት የሚሳተፍ የቁጠባ ቡድንን ይቀላቀሉ ወይም የተረጋገጡ ምርቶች የገበያ ቦታችንን ይጎብኙ።' : language === 'om' ? 'Garee qusannoo sochii qabutti makamaa ykn gabaa oomishaalee mirkanaa\'an keenya daawwadhaa.' : 'Join an active savings pool or explore our verified products marketplace.'}
            </p>
          </div>

          <div className="flex flex-col gap-32">
            <div className="w-full bg-[#f5f5f7] rounded-[40px] overflow-hidden p-6 sm:p-10 transition-all duration-500">
              <PublicEqubList />
            </div>

            <div className="w-full transition-all duration-500">
              <MarketplacePreview />
            </div>
          </div>

        </FadeInScroll>
      </section>



      {/* Latest Blogs & Financial Intelligence Section */}
      {sectionsVisibility.blog !== false && (
      <section className="py-24 sm:py-32 bg-white text-left">
        <FadeInScroll className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-10 mb-16">
            <div className="max-w-3xl text-left space-y-4">
              <h2 className="text-5xl md:text-7xl font-black text-black leading-tight tracking-tighter">
                {getHomeContentText('blogSectionTitle', language === 'am' ? 'አዳዲስ መረጃዎች።' : language === 'om' ? 'Hubannoo Haaraa.' : 'Latest insights.')}
              </h2>
              <p className="text-xl text-slate-500 leading-relaxed max-w-xl font-medium tracking-tight">
                {getHomeContentText('blogSectionDesc', language === 'am' ? 'በማህበረሰባችን በተግባራዊ እውቀቶች፣ የህብረት ስራ እድሎች እና የባለሙያ ጽሁፎች ወቅታዊ መረጃዎችን ያግኙ።' : language === 'om' ? 'Hubannoo qabatamaa, carraa waldaa fi barruulee ogeeyyii hawaasa keenya irraa kallattiin argachuun yeroon of haaressaa.' : 'Keep up-to-date with practical insights, cooperative opportunities, and expert articles directly from our community.')}
              </p>
            </div>
            
            <div className="shrink-0">
              <Button 
                onClick={() => navigate('/blog')}
                className="bg-brand-secondary text-blue-950 px-8 py-4 rounded-full font-bold transition-all hover:bg-blue-900"
              >
                {getHomeContentText('viewAllBlogsCta', language === 'am' ? 'ሁሉንም ጽሑፎች ይመልከቱ' : language === 'om' ? 'Barruulee Hunda Ilaali' : 'View All Articles')}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {latestBlogs.map((post, i) => (
              <motion.div
                key={post.id || i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                className="group cursor-pointer flex flex-col gap-6"
                onClick={() => navigate(`/blog/${post.id}`)}
              >
                <div className="relative h-72 md:h-80 flex-shrink-0 overflow-hidden rounded-[32px] bg-[#f5f5f7]">
                  {post.image ? (
                    <img 
                      src={post.image} 
                      alt={language === 'am' ? (post.titleAm || t(post.title)) : t(post.title)} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#f5f5f7] flex items-center justify-center">
                      <Sparkles className="text-slate-300" size={48} />
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <span className="px-4 py-1.5 rounded-full bg-white/90 backdrop-blur-md text-black text-xs font-bold uppercase tracking-widest">
                      {language === 'am' ? (post.categoryAm || t(post.category)) : t(post.category)}
                    </span>
                  </div>
                </div>

                <div className="space-y-3 px-2 flex flex-col justify-between flex-1">
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2 leading-none">{post.date}</p>
                    <h3 className="text-3xl font-black text-black leading-tight line-clamp-2 tracking-tighter">
                      {language === 'am' ? (post.titleAm || t(post.title)) : t(post.title)}
                    </h3>
                    <p className="text-slate-500 leading-relaxed font-medium mt-3 line-clamp-2">
                      {language === 'am' ? (post.excerptAm || t(post.excerpt)) : t(post.excerpt)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </FadeInScroll>
      </section>
      )}

      {/* Testimonials Section */}
      {sectionsVisibility.testimonials !== false && (
      <section className="py-24 sm:py-32 bg-[#f5f5f7]">
        <FadeInScroll className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 mb-16">
             <h2 className="text-5xl md:text-7xl font-black text-black tracking-tighter">
               {getHomeContentText('testimonialsHomeTitle', t('testimonials_home_title') || "Trusted by thousands.")}
             </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonialsList.slice(0, 6).map((testi, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <div className="h-full p-10 rounded-[40px] bg-white space-y-8 flex flex-col justify-between transition-all duration-500 group border-none shadow-sm">
                  <div className="space-y-6">
                    <p className="text-xl font-medium text-black leading-relaxed tracking-tight">
                      "{getTestiText(testi, 'quote')}"
                    </p>
                  </div>
                  <div className="flex items-center gap-4 pt-6 mt-auto">
                    <img src={testi.img || `https://ui-avatars.com/api/?name=${testi.name}`} alt={testi.name} className="w-12 h-12 rounded-full object-cover bg-[#f5f5f7]" />
                    <div>
                      <h4 className="font-bold text-black tracking-tight">{testi.name}</h4>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mt-1">{getTestiText(testi, 'role')}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
          
          <div className="mt-20 text-center">
            <Button className="bg-brand-secondary text-blue-950 px-10 py-6 rounded-full font-bold transition-all hover:bg-blue-900">
              {getHomeContentText('viewAllStoriesCta', t('view_all_stories') || "View All Stories")}
            </Button>
          </div>
        </FadeInScroll>
      </section>
      )}

      {/* Quick CTAs / App Features Brief */}
      {sectionsVisibility.ctas !== false && (
      <section className="py-24 sm:py-32 bg-brand-secondary text-blue-950 overflow-hidden relative">
        <FadeInScroll className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">
            <div className="space-y-12">
              <h2 className="text-5xl md:text-7xl lg:text-[88px] font-black leading-none tracking-tighter text-blue-950">
                {getHomeContentText('financial_future_ready', t('financial_future_ready') || "Ready for your future.")}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                {[
                  { 
                    title: getHomeContentText('mobile_banking_title', t('mobile_banking') || "Mobile Banking"), 
                    desc: getHomeContentText('mobile_banking_desc', t('mobile_banking_desc') || "Manage your finances anywhere, anytime with our app."), 
                    icon: Zap 
                  },
                  { 
                    title: getHomeContentText('instant_loans_title', t('instant_loans') || "Instant Loans"), 
                    desc: getHomeContentText('instant_loans_desc', t('instant_loans_desc') || "Quick approval process for emergency and personal loans."), 
                    icon: Briefcase 
                  },
                  { 
                    title: getHomeContentText('smart_savings_title', t('smart_savings') || "Smart Savings"), 
                    desc: getHomeContentText('smart_savings_desc', t('smart_savings_desc') || "High-interest savings accounts tailored to your goals."), 
                    icon: TrendingUp 
                  },
                  { 
                    title: getHomeContentText('safety_first_title', t('safety_first') || "Safety First"), 
                    desc: getHomeContentText('safety_first_desc', t('safety_first_desc') || "Your data and funds are protected by bank-level security."), 
                    icon: ShieldCheck 
                  }
                ].map((f, i) => (
                  <div key={i} className="flex flex-col gap-4 group">
                    <div className="w-12 h-12 rounded-2xl bg-blue-950/10 flex items-center justify-center shrink-0 border-none transition-all duration-300">
                      <f.icon size={20} className="text-blue-950" />
                    </div>
                    <div>
                      <h4 className="font-black text-xl mb-2 text-blue-950 tracking-tight">{f.title}</h4>
                      <p className="text-blue-900 text-sm leading-relaxed font-medium">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="pt-4">
                <Button className="bg-brand-primary text-white hover:bg-blue-900 w-fit rounded-full px-10 py-7 font-black text-sm transition-all border-none shadow-xl">
                  {getHomeContentText('applyNowCta', t('apply_now') || "Apply Now")}
                </Button>
              </div>
            </div>
            <div className="relative grid grid-cols-2 gap-4 sm:gap-6">
              {/* 1. App Link */}
              <a 
                href="https://play.google.com/store/apps/details?id=com.awash.saccos&pcampaignid=web_share"
                target="_blank"
                rel="noopener noreferrer"
                className="relative z-10 rounded-[32px] overflow-hidden bg-blue-950 p-4 group hover:scale-105 transition-all duration-300 shadow-2xl border border-white/10 flex items-center justify-center aspect-square"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/20 to-black/80 z-10 pointer-events-none" />
                <img 
                  src="https://play-lh.googleusercontent.com/NQ9vGcB_VhrIRdY4atk1tp3297wMxHjIa4cGJBZCJco3-lsX7elJf6ZJO0_i8Socbc2Chxl3J2Ecr11pwu1pOw=w480-h960-rw" 
                  alt="Get it on Google Play" 
                  className="w-full h-full object-contain rounded-2xl opacity-90 group-hover:opacity-100 transition-opacity z-20"
                />
              </a>

              {/* 2. Marketplace */}
              <button 
                onClick={() => navigate('/products?tab=marketplace')}
                className="relative z-10 rounded-[32px] overflow-hidden group hover:scale-105 transition-all duration-300 shadow-2xl border border-white/10 flex flex-col items-center justify-center aspect-square bg-blue-950 text-left cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent z-10" />
                <img 
                  src="https://images.unsplash.com/photo-1534452203293-494d7ddbf7e0?auto=format&fit=crop&q=80&w=600" 
                  alt="Marketplace" 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-80"
                />
                <div className="relative z-20 mt-auto p-4 sm:p-6 w-full">
                  <h4 className="text-white font-black text-lg sm:text-xl mb-1 drop-shadow-md">Marketplace</h4>
                  <p className="text-brand-secondary text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center gap-1">Shop Now <ArrowRight size={12} /></p>
                </div>
              </button>

              {/* 3. Credit / Loans */}
              <button 
                onClick={() => navigate('/products?tab=loans')}
                className="relative z-10 rounded-[32px] overflow-hidden group hover:scale-105 transition-all duration-300 shadow-2xl border border-white/10 flex flex-col items-center justify-center aspect-square bg-blue-950 text-left cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/90 via-black/40 to-transparent z-10" />
                <img 
                  src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=600" 
                  alt="Credit & Loans" 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-80"
                />
                <div className="relative z-20 mt-auto p-4 sm:p-6 w-full">
                  <h4 className="text-white font-black text-lg sm:text-xl mb-1 drop-shadow-md">Credit</h4>
                  <p className="text-brand-secondary text-[10px] sm:text-xs font-bold uppercase tracking-widest flex items-center gap-1">Apply <ArrowRight size={12} /></p>
                </div>
              </button>

              {/* 4. Saving */}
              <button 
                onClick={() => navigate('/products?tab=savings')}
                className="relative z-10 rounded-[32px] overflow-hidden group hover:scale-105 transition-all duration-300 shadow-2xl border border-white/10 flex flex-col items-center justify-center aspect-square bg-blue-950 text-left cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-t from-brand-secondary/80 via-black/40 to-transparent z-10" />
                <img 
                  src="https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&q=80&w=600" 
                  alt="Savings" 
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-80"
                />
                <div className="relative z-20 mt-auto p-4 sm:p-6 w-full">
                  <h4 className="text-white font-black text-lg sm:text-xl mb-1 drop-shadow-md">Savings</h4>
                  <p className="text-blue-950 text-[10px] sm:text-xs font-black bg-brand-secondary inline-block px-2 py-0.5 rounded-sm uppercase tracking-widest flex items-center gap-1 w-fit mt-1 shadow-sm">Start <ArrowRight size={12} /></p>
                </div>
              </button>
            </div>
          </div>
        </FadeInScroll>
      </section>
      )}
    </div>
  );
};
