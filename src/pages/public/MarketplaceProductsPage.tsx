import React, { useState } from 'react';
import {
  Car, Sofa, ShoppingBag, Box, Search, ArrowLeft, Filter,
  HelpCircle, Handshake, CheckCircle, Flame, ArrowRight, Sparkles,
  Phone, MapPin, Building, CreditCard, Clock, CheckCircle2, ShoppingCart, Info, CheckSquare,
  Heart, BookOpen, Home, Wallet, Plane, Shirt
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui';
import { useLanguage } from '../../App';
import { db, markQuotaExceeded, isQuotaExceeded } from '../../lib/db';
import { collection, addDoc } from '../../lib/db';
import { toast } from 'react-hot-toast';

interface Product {
  id: string;
  name: string;
  category: 'health_wellness' | 'education' | 'home_lifestyle' | 'wealth_services' | 'travel' | 'fashion' | 'agriculture' | 'electronics' | 'construction';
  price: number; // in ETB
  image: string;
  supplier: string;
  supplierContact: string;
  location: string;
  specs: string[];
  description: string;
  termsOfDelivery?: string;
  eligibilityRequirements?: string;
  badge?: string;
}

const PRODUCTS_DATA: Product[] = [
  // Agriculture
  {
    id: "p-agri-tractor",
    name: "John Deere Utility Tractor (50HP)",
    category: "agriculture",
    price: 3800000,
    image: "https://images.unsplash.com/photo-1592982537447-7440770cbfc9?auto=format&fit=crop&q=80&w=400",
    supplier: "National Agri Machineries",
    supplierContact: "+251 922 112 233",
    location: "Saris, Addis Ababa",
    specs: ["50 Horsepower", "4WD Capability", "Multi-purpose PTO", "1 Year Maintenance Included"],
    description: "Reliable and durable utility tractor for medium to large scale farming. Essential for high-yield agriculture.",
    badge: "Farming Essential"
  },

  // Electronics
  {
    id: "p-elec-pos",
    name: "Complete Retail POS System",
    category: "electronics",
    price: 65000,
    image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=400",
    supplier: "Addis Point of Sale Solutions",
    supplierContact: "+251 944 556 677",
    location: "Piassa, Addis Ababa",
    specs: ["15-inch Touchscreen", "Thermal Receipt Printer", "Barcode Scanner", "Cash Drawer"],
    description: "Modernize your retail business with an all-in-one POS system. Perfect for supermarkets and boutiques.",
    badge: "Retail Ready"
  },

  // Construction
  {
    id: "p-const-mixer",
    name: "Heavy Duty Concrete Mixer (350L)",
    category: "construction",
    price: 120000,
    image: "https://images.unsplash.com/photo-1541888087401-447a2569bd65?auto=format&fit=crop&q=80&w=400",
    supplier: "Ethio-Build Equipment Center",
    supplierContact: "+251 911 223 344",
    location: "Kality, Addis Ababa",
    specs: ["350 Liter Capacity", "Diesel Engine (8HP)", "Towable Chassis", "High-grade Steel Drum"],
    description: "Industrial-grade concrete mixer designed for local construction sites and road works.",
    badge: "Industrial Grade"
  },

  // Health & Wellness
  {
    id: "p-health-treadmill",
    name: "Commercial Grade Motorized Treadmill",
    category: "health_wellness",
    price: 85000,
    image: "https://images.unsplash.com/photo-1576678927484-fa9ab5b2a0c8?auto=format&fit=crop&q=80&w=400",
    supplier: "Addis Fitness Equipments",
    supplierContact: "+251 911 345 678",
    location: "Gerji, Addis Ababa",
    specs: ["3.0 HP AC Motor", "Max User Weight: 150kg", "Heart Rate Monitor", "Auto Incline"],
    description: "Perfect for home gyms or commercial health clubs. Built to withstand continuous heavy usage.",
    badge: "Health Focus"
  },
  {
    id: "p-health-purifier",
    name: "Advanced Reverse Osmosis Water Purifier",
    category: "health_wellness",
    price: 18500,
    image: "https://images.unsplash.com/photo-1584820927508-ea48c3b17789?auto=format&fit=crop&q=80&w=400",
    supplier: "PureAqua Tech Ltd",
    supplierContact: "+251 922 445 566",
    location: "Piassa, Addis Ababa",
    specs: ["6-Stage Purification", "12L Storage Capacity", "Mineral Cartridge", "Free Installation"],
    description: "Ensure your family's health with pure, safe drinking water. Essential for every modern household.",
    badge: "Essential"
  },

  // Education
  {
    id: "p-edu-laptops",
    name: "Student Laptops (Pack of 5)",
    category: "education",
    price: 225000,
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=400",
    supplier: "Ethio-IT Solutions",
    supplierContact: "+251 933 556 677",
    location: "Bole Medhanealem",
    specs: ["Intel Core i5", "8GB RAM, 256GB SSD", "14-inch Anti-glare", "1-Year Warranty"],
    description: "Ideal for students and young professionals. Special bulk pricing for SACCO members and educational institutions.",
    badge: "Bulk Deal"
  },
  {
    id: "p-edu-desks",
    name: "Standard School Desks & Chairs (Set of 10)",
    category: "education",
    price: 45000,
    image: "https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&q=80&w=400",
    supplier: "Warka Fine Furniture Ltd",
    supplierContact: "+251 911 889 900",
    location: "Mexico Sq., Addis Ababa",
    specs: ["Durable Steel Frame", "Solid Wood Top", "Comfortable Ergonomics", "Stackable Design"],
    description: "Equip your schools or tutoring centers with high-quality, long-lasting furniture.",
    badge: "School Supply"
  },

  // Wealth Services (e.g. equipment for businesses)
  {
    id: "p-wealth-solar",
    name: "Off-Grid Solar Power System (5kW)",
    category: "wealth_services",
    price: 350000,
    image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=400",
    supplier: "SunEnergy Ethiopia",
    supplierContact: "+251 944 667 788",
    location: "Gotera, Addis Ababa",
    specs: ["5kW Inverter", "4x 200Ah Gel Batteries", "6x 400W Solar Panels", "Installation Included"],
    description: "Invest in energy independence for your business. Reliable backup power to keep your operations running.",
    badge: "Smart Investment"
  },

  // Fashion / Textile Business
  {
    id: "p-fashion-sewing",
    name: "Industrial Sewing Machine",
    category: "fashion",
    price: 38000,
    image: "https://images.unsplash.com/photo-1622396115981-807d89cbdf10?auto=format&fit=crop&q=80&w=400",
    supplier: "Merkato Textile Machinery",
    supplierContact: "+251 955 778 899",
    location: "Merkato, Addis Ababa",
    specs: ["High-speed lockstitch", "Energy-saving servo motor", "Automatic thread trimmer", "LED light"],
    description: "Start or upgrade your garment business with the industry standard for professional tailoring.",
    badge: "Business Startup"
  },

  // Travel (Existing)
  {
    id: "p-toyota-vitz",
    name: "Toyota Vitz (2018 Hatchback)",
    category: "travel",
    price: 1350000,
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=400",
    supplier: "Bole Motor Distributors",
    supplierContact: "+251 911 234 567",
    location: "Bole Road, Addis Ababa",
    specs: ["1.3L Petrol Engine", "Automatic Transmission", "Low Mileage (42k km)", "Highly Fuel Efficient"],
    description: "Perfect compact car for daily city taxi services or private commute. Exceptionally reliable and easy to maintain within Addis Ababa.",
    termsOfDelivery: "Delivery within 5 business days after full payment or loan approval.",
    eligibilityRequirements: "Active member for 6 months, 20% down payment required.",
    badge: "Best Seller"
  },
  {
    id: "p-suzuki-dzire",
    name: "Suzuki Dzire Sedan (2022)",
    category: "travel",
    price: 1950000,
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=400",
    supplier: "Ethio-Motors & Logistics",
    supplierContact: "+251 920 445 566",
    location: "Kality Industrial Area",
    specs: ["1.2L Dualjet Engine", "Manual Gearbox Available", "Smartphone Connectivity", "Anti-lock Braking System"],
    description: "Highly requested for ride-hailing app services (Feres/Ride). Special SACCO-supported package with authorized warranty.",
    badge: "Ride-Hailing Special"
  },
  {
    id: "p-toyota-rav4",
    name: "Toyota RAV4 SUV (2019)",
    category: "travel",
    price: 4200000,
    image: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&q=80&w=400",
    supplier: "Bole Motor Distributors",
    supplierContact: "+251 911 234 567",
    location: "Bole Road, Addis Ababa",
    specs: ["2.5L 4-Cylinder Engine", "All-Wheel Drive (AWD)", "Pre-Collision System", "Spacious Cargo Capacity"],
    description: "Premium durable SUV built to withstand regional Ethiopian terrain. Outstanding resale value and maximum family safety.",
    badge: "Premium SUV"
  },
  // Home & Lifestyle
  {
    id: "p-office-desk",
    name: "Premium Executive Ergonomic Desk Combo",
    category: "home_lifestyle",
    price: 48000,
    image: "https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=400",
    supplier: "Warka Fine Furniture Ltd",
    supplierContact: "+251 911 889 900",
    location: "Mexico Sq., Addis Ababa",
    specs: ["Laminated Mahogany Wood", "Built-in Cable Routing", "3-Drawer Lockable Mobile Cabinet", "Orthopedic Swivel Chair Included"],
    description: "Give your business or home office a professional upgrade. Heavy-duty construction with natural solid wood borders.",
    badge: "Office Ready"
  },
  {
    id: "p-induction-cooker",
    name: "Heavy-Duty Double Burner Induction Cooker",
    category: "home_lifestyle",
    price: 24500,
    image: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&q=80&w=400",
    supplier: "Merkato Electro Depot",
    supplierContact: "+251 930 112 233",
    location: "Merkato Teklehaimanot",
    specs: ["3500W High Heating Power", "Scratch-Resistant Ceramic Plate", "10 Power & Temperature Levels", "Overheat Safety Sensor"],
    description: "Commercial ready double-burner induction cooker. Reduces electricity overheads by 40% compared to traditional coils.",
    badge: "Fast Cooking"
  },
  {
    id: "p-refrigerator-samsung",
    name: "Samsung Double-Door Frost-Free Refrigerator",
    category: "home_lifestyle",
    price: 185000,
    image: "https://images.unsplash.com/photo-1571175432247-52311116c423?auto=format&fit=crop&q=80&w=400",
    supplier: "Alem Home & Kitchen Appliances",
    supplierContact: "+251 912 334 455",
    location: "Megenagna Plaza, Addis Ababa",
    specs: ["Digital Inverter (Low Power)", "420 Liters Net Capacity", "Top Mounted Deep Freezer", "Smart Cooling Technology"],
    description: "Durable and stable against Addis Ababa grid variations. Large storage capacity ideal for catering, small cafes, or households.",
    badge: "Grid Stable"
  },
  // Home & Lifestyle (Consumables)
  {
    id: "p-bulk-oil",
    name: "Pure Sunflower Cooking Oil (20L Jerrycan)",
    category: "home_lifestyle",
    price: 4900,
    image: "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&q=80&w=400",
    supplier: "Kality Food & Grain Wholesalers",
    supplierContact: "+251 910 556 677",
    location: "Kality Wholesale Quarter",
    specs: ["100% Highly Refined", "Fortified with Vitamin A & D", "Sourced from Local Crushing Hubs", "24-Month Guaranteed Shelf Life"],
    description: "High grades pure cooking oil supplied in robust food-grade Jerrycans. Perfect bulk pricing for retail shops and bakeries.",
    badge: "Bulk Utility"
  },
  {
    id: "p-bulk-wheat-flour",
    name: "Premium Kality Wheat Flour (50kg Bag)",
    category: "home_lifestyle",
    price: 3600,
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&q=80&w=400",
    supplier: "Kality Food & Grain Wholesalers",
    supplierContact: "+251 910 556 677",
    location: "Kality Wholesale Quarter",
    specs: ["High-Extraction Baking Grade", "Perfect for Injera, Bread & Pastries", "Moisture Controlled Packing", "Verified ISO Standards"],
    description: "Industry standard wheat flour supplied directly from major milling stations to Amarach cooperative retailers and members.",
    badge: "Baker's Choice"
  },
  {
    id: "p-bulk-teff-grain",
    name: "Selected Magna Teff Grain (100kg Quintal)",
    category: "home_lifestyle",
    price: 11500,
    image: "https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?auto=format&fit=crop&q=80&w=400",
    supplier: "National Grain & Pulses Co.",
    supplierContact: "+251 915 224 488",
    location: "Meskel Flower, Addis Ababa",
    specs: ["A-Grade Magna White Teff", "Triple Machine Sifted", "Zero Stone Contamination", "Supplied in Reinforced Bags"],
    description: "The highest grade of classic Ethiopian White Teff. Handpicked from Ada'a region farms under cooperative wholesale supervision.",
    badge: "Premium Grain"
  }
];

export const MarketplaceProductsPage = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Financing application dialog model
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isFinancingFormOpen, setIsFinancingFormOpen] = useState(false);

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Supplier Partner Registration Modal & State
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [supplierCompanyName, setSupplierCompanyName] = useState('');
  const [supplierCategories, setSupplierCategories] = useState<string[]>(['health_wellness']);
  const [supplierRepName, setSupplierRepName] = useState('');
  const [supplierRepPhone, setSupplierRepPhone] = useState('');
  const [supplierEmail, setSupplierEmail] = useState('');
  const [supplierLicense, setSupplierLicense] = useState('');
  const [supplierAddress, setSupplierAddress] = useState('');
  const [supplierSlogan, setSupplierSlogan] = useState('');
  const [supplierLogoUrl, setSupplierLogoUrl] = useState('');
  const [supplierDescription, setSupplierDescription] = useState('');
  const [supplierSubmitting, setSupplierSubmitting] = useState(false);

  // Localization resources
  const textStrings = {
    en: {
      title: "Cooperative Physical Goods Showcase",
      sub: "Explore everyday cars, SUVs, home office furniture, heavy cookers & bulk food staples supplied directly by our verified partners. Unlock zero-cash-down tripartite SACCO finance limits.",
      backBtn: "Back to Linkage Strategy",
      all: "All Goods",
      health_wellness: "Health & Wellness",
      education: "Education",
      home_lifestyle: "Home & Lifestyle",
      wealth_services: "Wealth Services",
      travel: "Travel",
      fashion: "Fashion",
      agriculture: "Agriculture",
      electronics: "Electronics & Tech",
      construction: "Construction",
      searchHint: "Search items, specifications, or brand names...",
      supplier: "Verified Supplier",
      contact: "Direct contact",
      applyFinancing: "Apply for SACCO Tripartite Finance",
      specification: "Specifications Unit",
      estPrice: "Market Price",
      repaymentTitle: "Estimated SACCO Repayment Option",
      repaymentNote: "*Subject to credit score & membership group guarantees.",
      modalHeader: "Apply for Tripartite Financing",
      personalInfo: "Personal & Contact Details",
      yourName: "Your Full Name",
      yourPhone: "Your Phone Number (09...) / Ethio Telecom",
      additionalInstructions: "Special Configuration / Specific Delivery Address",
      additionalPlaceholder: "E.g., Require automatic version, specific delivery date, or additional accessories.",
      saccoGuaranteeGuarantee: " tripartite contract agreement between Supplier, You, and Amarach SACCO. Upon approval, SACCO pays the supplier directly, and you repay in structured interest-free installments.",
      cancel: "Cancel Application",
      submit: "Confirm & Register Finance Demand"
    },
    am: {
      title: "የትስስር አቅራቢዎች ምርቶች ዝርዝር",
      sub: "መኪናዎች፣ የቤት እና የቢሮ እቃዎች፣ የኤሌክትሮኒክስ ማብሰያዎች እና የፍጆታ እቃዎችን ከአቅራቢ አጋሮቻችን ያግኙ። በአማራጭ የአማራጭ አቅራቢና አባል የሶስትዮሽ ስምምነት ብድር ይግዙ።",
      backBtn: "ወደ ትስስር ስትራቴጂ ተመለስ",
      all: "ሁሉንም ምርቶች",
      health_wellness: "ጤና እና ደህንነት",
      education: "ትምህርት",
      home_lifestyle: "ቤት እና የአኗኗር ዘይቤ",
      wealth_services: "የሀብት አገልግሎቶች",
      travel: "ጉዞ",
      fashion: "ፋሽን",
      agriculture: "ግብርና",
      electronics: "ኤሌክትሮኒክስ እና ቴክኖሎጂ",
      construction: "ግንባታ",
      searchHint: "ምርቶችን፣ ዝርዝር መግለጫዎችን ወይም ብራንድ ይፈልጉ...",
      supplier: "የተረጋገጠ አቅራቢ",
      contact: "ቀጥታ ስልክ ቁጥር",
      applyFinancing: "የሶስትዮሽ ፋይናንስ ብድር ጠይቅ",
      specification: "የምርት መገለጫ",
      estPrice: "የገበያ ዋጋ",
      repaymentTitle: "የተገመተ የአማራጭ ወርሃዊ ክፍያ",
      repaymentNote: "*እንደ አባልነቱና የብድር ታሪክ ሊለያይ ይችላል።",
      modalHeader: "የሶስትዮሽ የፋይናንስ ብድር ማመልከቻ",
      personalInfo: "የግል መረጃ",
      yourName: "ሙሉ ስምዎ",
      yourPhone: "የስልክ ቁጥርዎ (09...)",
      additionalInstructions: "ተጨማሪ መግለጫ ወይም የማስረከቢያ አድራሻ",
      additionalPlaceholder: "ለምሳሌ፦ አውቶማቲክ መኪና ወይም ተጨማሪ መለዋወጫዎች እንዲኖሩት እፈልጋለሁ።",
      saccoGuaranteeGuarantee: " ይህ ፎርም በአቅራቢው፣ በእርስዎ እና በአማራጭ ሳኮ መካከል የሚደረግ የሶስትዮሽ ስምምነት ዋስትና ነው። ሲፈቀድ ሳኮው ለአቅራቢው በቀጥታ ይከፍላል፣ እርስዎ ደግሞ ቀስ በቀስ በአነስተኛ ወለድ ይመልሳሉ።",
      cancel: "ሰርዝ",
      submit: "የእቃ ብድር ፍላጎቴን መዝግብ"
    }
  };

  const currentText = language === 'om' ? textStrings.en : (language === 'am' ? textStrings.am : textStrings.en);

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat('en-US').format(p) + " ETB";
  };

  const getEstMonthly = (p: number, category: string) => {
    // Basic installment estimation logic over 24 months (travel) / 12 months (others)
    const months = category === 'travel' ? 24 : 12;
    const monthly = Math.round(p / months);
    return formatPrice(monthly);
  };

  // Filter products representation
  const filteredProducts = PRODUCTS_DATA.filter(prod => {
    const matchesCategory = activeCategory === 'all' || prod.category === activeCategory;
    const matchesSearch =
      prod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
      prod.specs.some(s => s.toLowerCase().includes(searchTerm.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case 'health_wellness': return <Heart size={18} className="text-rose-500" />;
      case 'education': return <BookOpen size={18} className="text-slate-7000" />;
      case 'home_lifestyle': return <Home size={18} className="text-amber-500" />;
      case 'wealth_services': return <Wallet size={18} className="text-slate-7000" />;
      case 'travel': return <Plane size={18} className="text-slate-7000" />;
      case 'fashion': return <Shirt size={18} className="text-pink-500" />;
      case 'agriculture': return <Box size={18} className="text-green-600" />;
      case 'electronics': return <Box size={18} className="text-blue-500" />;
      case 'construction': return <Box size={18} className="text-orange-500" />;
      default: return <Box size={18} className="text-slate-500" />;
    }
  };

  const handleOpenFinancing = (prod: Product) => {
    setSelectedProduct(prod);
    setNotes(`Interested in purchasing: ${prod.name} supplied by ${prod.supplier}. Spec notes: ${prod.specs.join(', ')}`);
    setIsFinancingFormOpen(true);
  };

  const handleSubmitDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientPhone) {
      toast.error("Please enter your name and phone number");
      return;
    }

    if (!selectedProduct) return;

    setSubmitting(true);
    const newRequestItem = {
      name: clientName,
      phone: clientPhone,
      category: selectedProduct.category === 'health_wellness' ? 'Health & Wellness' :
        selectedProduct.category === 'education' ? 'Education' :
          selectedProduct.category === 'home_lifestyle' ? 'Home & Lifestyle' :
            selectedProduct.category === 'wealth_services' ? 'Wealth Services' :
              selectedProduct.category === 'travel' ? 'Travel' :
                selectedProduct.category === 'fashion' ? 'Fashion' : 'Other Custom Products & Supplies',
      notes: `${notes} | Sourced from verified product code ID [${selectedProduct.id}]`,
      price: new Intl.NumberFormat('en-US').format(selectedProduct.price),
      hasSupplier: true,
      supplierName: selectedProduct.supplier,
      supplierContact: selectedProduct.supplierContact,
      status: 'pending' as const,
      createdAt: new Date().toLocaleString()
    };

    try {
      if (db && !isQuotaExceeded()) {
        await addDoc(collection(db, 'marketplace_requests'), {
          ...newRequestItem,
          createdAt: new Date().toISOString()
        });
      }
    } catch (firebaseErr) {
      console.warn("Firestore not configured or quota limit hit. Storing locally inside sandbox fallback.", firebaseErr);
      await markQuotaExceeded();
    } finally {
      // Co-exist/Store locally to browser
      const saved = localStorage.getItem('sacco_marketplace_suggestions') || '[]';
      let parsed = [];
      try { parsed = JSON.parse(saved); } catch (e) { }
      parsed.unshift({ id: `local-${Date.now()}`, ...newRequestItem });
      localStorage.setItem('sacco_marketplace_suggestions', JSON.stringify(parsed));

      toast.success(
        language === 'am'
          ? "ጥያቄዎ ተመዝግቧል! የእቃ ብድር ትስስር ባለሙያዎች ያነጋግሩዎታል።"
          : "Financing Demand Registered! Our Tripartite team has logged your interest & is contacting the partner vendor.",
        { duration: 5000 }
      );

      setSubmitting(false);
      setIsFinancingFormOpen(false);

      // Clean up fields
      setClientName('');
      setClientPhone('');
      setSelectedProduct(null);
    }
  };

  const handleSubmitSupplierRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supplierCompanyName || !supplierRepPhone) {
      toast.error(language === 'am' ? "እባክዎን የድርጅትዎን ስም እና ስልክ ቁጥር ያስገቡ" : "Please input your company name and representative phone");
      return;
    }

    setSupplierSubmitting(true);
    const newSupplier = {
      companyName: supplierCompanyName,
      category: supplierCategories.join(', '),
      repName: supplierRepName,
      repPhone: supplierRepPhone,
      email: supplierEmail,
      licenseNumber: supplierLicense,
      address: supplierAddress,
      slogan: supplierSlogan,
      logoUrl: supplierLogoUrl || "https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&q=80&w=120",
      description: supplierDescription,
      status: 'pending' as const,
      createdAt: new Date().toISOString()
    };

    try {
      if (db && !isQuotaExceeded()) {
        await addDoc(collection(db, 'supplier_registrations'), newSupplier);
      }
    } catch (firebaseErr) {
      console.warn("Firestore error when registering supplier, migrating to local storage fallback.", firebaseErr);
      await markQuotaExceeded();
    } finally {
      // Offline local store representation
      const currentLocals = localStorage.getItem('sacco_supplier_registrations') || '[]';
      let parsed = [];
      try { parsed = JSON.parse(currentLocals); } catch (e) { }
      parsed.unshift({ id: `local-supplier-${Date.now()}`, ...newSupplier });
      localStorage.setItem('sacco_supplier_registrations', JSON.stringify(parsed));

      toast.success(
        language === 'am'
          ? "እንኳን ደስ አሰኞት! ድርጅትዎ በተሳካ ሁኔታ ተመዝግቧል። የትስስር ቡድናችን ሰነዶችዎን አረጋግጦ በቅርቡ ያነጋግርዎታል።"
          : "Congratulations! Your company has been successfully registered on the portal. Our Linkage Team will verify your trade license and contact you soon.",
        { duration: 6000 }
      );

      // Reset
      setSupplierSubmitting(false);
      setIsSupplierModalOpen(false);

      setSupplierCompanyName('');
      setSupplierRepName('');
      setSupplierRepPhone('');
      setSupplierEmail('');
      setSupplierLicense('');
      setSupplierAddress('');
      setSupplierSlogan('');
      setSupplierLogoUrl('');
      setSupplierDescription('');
    }
  };

  return (
    <div className="pt-24 pb-16 min-h-screen bg-[#f5f5f7] font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">

        {/* Navigation & Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="space-y-1">
            <Link
              to="/marketplace"
              className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-emerald-600 transition-colors group mb-3"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
              {currentText.backBtn}
            </Link>
            <h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter flex items-center gap-3">
              <ShoppingCart className="text-emerald-600" size={32} />
              {currentText.title}
            </h1>
            <p className="text-slate-600 text-sm max-w-3xl leading-relaxed">
              {currentText.sub}
            </p>
          </div>

          <div className="bg-emerald-600 border border-emerald-500 p-4 rounded-2xl flex items-start gap-3 shadow-lg max-w-sm">
            <Handshake size={20} className="text-slate-900 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">Amarach Tripartite Scheme</p>
              <p className="text-[11px] text-slate-700 leading-normal mt-0.5">
                Up to 80% guaranteed credit from SACCO. Verified partner logistics deliver straight to you within Addis Ababa.
              </p>
            </div>
          </div>
        </div>

        {/* Quota Exceeded Notification */}
        {isQuotaExceeded() && (
          <div className="bg-amber-50 border border-amber-200 rounded-3xl p-6 flex gap-3.5 text-amber-900 text-sm shadow-sm relative overflow-hidden">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500" />
            <Info className="text-amber-600 shrink-0 mt-0.5" size={20} />
            <div className="space-y-1">
              <p className="font-black text-amber-900">Cooperative Local Storage Sync Active</p>
              <p className="text-xs text-amber-800 leading-relaxed font-semibold">
                Amarach Sacco's free cloud database daily write quota is currently saturated. To prevent loss of data or application hangs, the system has seamlessly shifted into an Offline-Safe local engine. All requests and proposals remain completely saved and editable directly in your local browser session.
              </p>
            </div>
          </div>
        )}

        {/* Search & Categories Navbar */}
        <div className="bg-white border-none p-4 rounded-[2rem] shadow-sm flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder={currentText.searchHint}
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 outline-none text-sm focus:border-emerald-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto overflow-x-auto justify-start lg:justify-end pb-2 lg:pb-0 scrollbar-none">
            {[
              { id: 'all', label: currentText.all, icon: <Box size={14} /> },
              { id: 'health_wellness', label: currentText.health_wellness, icon: <Heart size={14} /> },
              { id: 'education', label: currentText.education, icon: <BookOpen size={14} /> },
              { id: 'home_lifestyle', label: currentText.home_lifestyle, icon: <Home size={14} /> },
              { id: 'wealth_services', label: currentText.wealth_services, icon: <Wallet size={14} /> },
              { id: 'travel', label: currentText.travel, icon: <Plane size={14} /> },
              { id: 'fashion', label: currentText.fashion, icon: <Shirt size={14} /> },
              { id: 'agriculture', label: currentText.agriculture, icon: <Box size={14} /> },
              { id: 'electronics', label: currentText.electronics, icon: <Box size={14} /> },
              { id: 'construction', label: currentText.construction, icon: <Box size={14} /> }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id)}
                className={`px-4 py-2.5 rounded-full text-xs font-black transition-all flex items-center gap-2 shrink-0 border uppercase tracking-wider ${activeCategory === tab.id
                    ? 'bg-black text-white border-black'
                    : 'bg-[#f5f5f7] text-slate-600 border-transparent hover:bg-slate-200 hover:text-white'
                  }`}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Customer Registration Banner */}
        <section className="bg-black rounded-[2.5rem] p-6 sm:p-10 text-white border-none flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-600/15 rounded-full blur-2xl pointer-events-none" />
          <div className="space-y-3 max-w-3xl text-center md:text-left relative z-10">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-600/20 rounded-full text-[10px] font-extrabold text-emerald-300 border border-emerald-600/30 uppercase tracking-widest">
              <Sparkles size={11} />
              {language === 'am' ? "የደንበኞች ምዝገባ" : "Customer Registration"}
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tighter leading-tight text-white">
              {language === 'am' ? "በአማራጭ ሳኮ ይመዝገቡና ተጠቃሚ ይሁኑ" : "Become a Registered Sacco Member"}
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-2xl font-medium">
              {language === 'am'
                ? "በከተማችን መኪናዎችን፣ የቤትና ቢሮ እቃዎችን፣ የኤሌክትሮኒክስ ማብሰያዎችን ወይም የምግብ ምርቶችን ለመግዛት የአማራጭ ሳኮ አባል በመሆን እስከ 80% የብድር ክፍያ ያግኙ። ዛሬውኑ የደንበኛነት ምዝገባዎን ያጠናቅቁ።"
                : "Looking to purchase vehicles, household electronics, work desks or food consumables? Register as a member to unlock up to 80% SACCO financing directly to pre-approved suppliers."}
            </p>
          </div>
          <Button
            onClick={() => setIsSupplierModalOpen(true)}
            className="w-full md:w-auto bg-white text-slate-900 hover:bg-slate-200 font-extrabold px-6 py-4 rounded-xl flex items-center justify-center gap-2 text-sm shrink-0 border-none transition-all relative z-10"
          >
            <Handshake size={18} />
            {language === 'am' ? "እንደ ደንበኛ ይመዝገቡ" : "Register as a Customer"}
          </Button>
        </section>

        {/* E-commerce grid */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-[2.5rem] p-16 text-center space-y-4 max-w-sm mx-auto shadow-sm">
            <Box size={48} className="text-slate-300 mx-auto" />
            <h3 className="text-lg font-black text-slate-900">No Goods Found</h3>
            <p className="text-slate-500 text-xs">No city-supplied products match your custom search keywords. Try adjusting your parameters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map(product => (
              <div
                key={product.id}
                className="bg-white border-none rounded-[2.5rem] overflow-hidden hover:scale-[1.02] transition-all flex flex-col group relative"
              >
                {/* Badge Overlay */}
                {product.badge && (
                  <div className="absolute top-4 left-4 z-10 bg-emerald-600 text-white text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow-sm">
                    {product.badge}
                  </div>
                )}

                {/* Product Image */}
                <div className="h-56 w-full overflow-hidden bg-slate-100 relative">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/40 via-transparent to-transparent opacity-80" />

                  {/* Category Pill */}
                  <span className="absolute bottom-4 right-4 bg-white/90 backdrop-blur-sm shadow-sm py-1.5 px-3 rounded-full text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 text-slate-900">
                    {getCategoryIcon(product.category)}
                    {product.category}
                  </span>
                </div>

                {/* Body Details */}
                <div className="p-6 sm:p-8 flex-1 flex flex-col space-y-4">
                  <div className="space-y-1">
                    <h3 className="text-lg font-black text-slate-900 group-hover:text-emerald-600 transition-colors leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      {product.description}
                    </p>
                  </div>

                  {/* Pricing Frame */}
                  <div className="bg-slate-50 rounded-2xl p-4 space-y-2 border border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider font-mono">{currentText.estPrice}</span>
                      <span className="text-lg font-black text-emerald-600">{formatPrice(product.price)}</span>
                    </div>
                    <div className="border-t border-slate-200/50 pt-2 flex justify-between items-center text-[11px] font-bold text-slate-500">
                      <span>Monthly Installment:</span>
                      <span className="text-slate-900 font-black">{getEstMonthly(product.price, product.category)}</span>
                    </div>
                  </div>

                  {/* Specifications List */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <h4 className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider flex items-center gap-1 font-mono">
                        <Sparkles size={11} className="text-emerald-600" />
                        {currentText.specification}
                      </h4>
                      <div className="grid grid-cols-1 gap-1.5">
                        {product.specs.map((s, idx) => (
                          <div key={idx} className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                            <CheckCircle className="text-emerald-600 shrink-0" size={13} />
                            <span className="truncate">{s}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {product.termsOfDelivery && (
                      <div className="space-y-1">
                        <h4 className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider font-mono">Terms of Delivery / Service</h4>
                        <p className="text-xs text-slate-600">{product.termsOfDelivery}</p>
                      </div>
                    )}

                    {product.eligibilityRequirements && (
                      <div className="space-y-1">
                        <h4 className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider font-mono">Eligibility Requirements</h4>
                        <p className="text-xs text-slate-600">{product.eligibilityRequirements}</p>
                      </div>
                    )}
                  </div>

                  {/* Supplier info box */}
                  <div className="pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1.5 mt-auto">
                    <div className="flex items-center gap-1.5 font-bold text-slate-700">
                      <Building size={14} className="text-slate-400 shrink-0" />
                      <span>{product.supplier}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-slate-500">
                      <Phone size={12} className="shrink-0" />
                      <span>{product.supplierContact}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-slate-400">
                      <MapPin size={12} className="shrink-0" />
                      <span>{product.location}</span>
                    </div>
                  </div>

                  {/* Application Trigger */}
                  <Button
                    onClick={() => handleOpenFinancing(product)}
                    className="w-full justify-center py-3.5 rounded-2xl bg-slate-900 hover:bg-emerald-600 text-white text-xs font-bold uppercase tracking-wider mt-2 group border-0"
                  >
                    <span>{currentText.applyFinancing}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform ml-2" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {/* Tripartite Application Form Dialog/Modal */}
      {isFinancingFormOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 relative max-h-[90vh] flex flex-col">

            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div>
                <span className="text-[10px] font-black bg-emerald-600/10 text-emerald-600 uppercase tracking-widest px-2.5 py-1 rounded-full">{selectedProduct.category} Unit</span>
                <h3 className="text-xl font-black text-slate-900 tracking-tight mt-1">{currentText.modalHeader}</h3>
              </div>
              <button
                onClick={() => setIsFinancingFormOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-200/80 flex items-center justify-center text-slate-500 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Scrollable body */}
            <form onSubmit={handleSubmitDemand} className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Product Reference Card */}
              <div className="flex items-center gap-4 bg-slate-100/60 border border-slate-200/40 rounded-2xl p-4">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  className="w-16 h-16 rounded-xl object-cover border border-white"
                  referrerPolicy="no-referrer"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-black text-slate-900 truncate">{selectedProduct.name}</h4>
                  <p className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 mt-0.5">
                    {formatPrice(selectedProduct.price)}
                    <span className="text-slate-400 font-normal">| {selectedProduct.supplier}</span>
                  </p>
                  <p className="text-[10px] text-slate-400 font-semibold font-mono flex items-center gap-1 mt-1">
                    <Clock size={10} />
                    Est. repayment: {getEstMonthly(selectedProduct.price, selectedProduct.category)} / mo
                  </p>
                </div>
              </div>

              {/* Form Input Group */}
              <div className="space-y-4">
                <h5 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                  <CheckSquare size={12} className="text-emerald-600" />
                  {currentText.personalInfo}
                </h5>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">{currentText.yourName}</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={e => setClientName(e.target.value)}
                    placeholder="E.g., Aster Kelbessa"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">{currentText.yourPhone}</label>
                  <input
                    type="text"
                    required
                    value={clientPhone}
                    onChange={e => setClientPhone(e.target.value)}
                    placeholder="E.g., 0911234567"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">{currentText.additionalInstructions}</label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder={currentText.additionalPlaceholder}
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 leading-normal"
                  />
                </div>
              </div>

              {/* Informative notice block */}
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl text-[11px] text-emerald-900 leading-normal font-semibold">
                <span className="font-extrabold text-emerald-900 uppercase tracking-wider block mb-1">Guaranteed Under Amarach Sacco</span>
                {currentText.saccoGuaranteeGuarantee}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsFinancingFormOpen(false)}
                  className="flex-1 py-3 text-sm font-bold border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  {currentText.cancel}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-3 text-sm font-black bg-emerald-600 hover:bg-emerald-600-dark text-white rounded-xl shadow-lg shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
                >
                  {submitting ? 'Registering...' : currentText.submit}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* Partner Supplier Company Registration Form Modal */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[2.5rem] border border-slate-200 w-full max-w-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200 relative max-h-[95vh] flex flex-col">

            {/* Modal Header */}
            <div className="p-6 border-b border-slate-200 bg-slate-50 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-emerald-600/10 text-emerald-600 rounded-2xl">
                  <Building size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">
                    {language === 'am' ? "የአጋር አቅራቢነት ማመልከቻ ፎርም" : "Supplier Company Registration"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {language === 'am' ? "የድርጅትዎን መረጃ በማስገባት ከአማራጭ ሳኮ ጋር በሶስትዮሽ እቃ ብድር ስምምነት ይስሩ።" : "Register your business entity to supply Capital Goods of different categories."}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSupplierModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-500 transition-colors font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSubmitSupplierRegistration} className="p-6 overflow-y-auto space-y-6 flex-1">

              {/* Business Overview Section */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <Building size={14} className="text-emerald-600" />
                  {language === 'am' ? "የድርጅቱ መግለጫ" : "Business Details"}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'am' ? "የኩባንያው/ድርጅቱ ሙሉ ስም" : "Company / Business Name"} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={supplierCompanyName}
                      onChange={e => setSupplierCompanyName(e.target.value)}
                      placeholder="e.g. Addis Automobiles Wholesalers"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 font-medium"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      {language === 'am' ? "የሚያቀርቡት የአቃ ምድብ (ከአንድ በላይ መምረጥ ይቻላል)" : "Goods Categories (Select Multiple)"} <span className="text-red-500">*</span>
                    </label>
                    <div className="grid grid-cols-2 gap-3 max-h-40 overflow-y-auto p-3 border border-slate-200 rounded-xl bg-slate-50">
                      {[
                        { id: 'health_wellness', label: language === 'am' ? "ጤና እና ደህንነት" : "Health & Wellness" },
                        { id: 'education', label: language === 'am' ? "ትምህርት" : "Education" },
                        { id: 'home_lifestyle', label: language === 'am' ? "ቤት እና የአኗኗር ዘይቤ" : "Home & Lifestyle" },
                        { id: 'wealth_services', label: language === 'am' ? "የሀብት አገልግሎቶች" : "Wealth Services" },
                        { id: 'travel', label: language === 'am' ? "ጉዞ" : "Travel" },
                        { id: 'fashion', label: language === 'am' ? "ፋሽን" : "Fashion" },
                        { id: 'agriculture', label: language === 'am' ? "ግብርና" : "Agriculture" },
                        { id: 'electronics', label: language === 'am' ? "ኤሌክትሮኒክስ" : "Electronics" },
                        { id: 'construction', label: language === 'am' ? "ግንባታ" : "Construction" },
                        { id: 'other', label: language === 'am' ? "ሌላ" : "Other" },
                      ].map(cat => (
                        <label key={cat.id} className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={supplierCategories.includes(cat.id)}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSupplierCategories(prev => [...prev, cat.id]);
                              } else {
                                setSupplierCategories(prev => prev.filter(id => id !== cat.id));
                              }
                            }}
                            className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 accent-emerald-600"
                          />
                          <span className="truncate">{cat.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'am' ? "የድርጅቱ መፈክር / መለያ ሃሳብ" : "Company Slogan / Motto"}
                    </label>
                    <input
                      type="text"
                      value={supplierSlogan}
                      onChange={e => setSupplierSlogan(e.target.value)}
                      placeholder="e.g. Quality vehicles at local price options"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'am' ? "የንግድ ፈቃድ / TIN ቁጥር" : "Business License / TIN Number"}
                    </label>
                    <input
                      type="text"
                      value={supplierLicense}
                      onChange={e => setSupplierLicense(e.target.value)}
                      placeholder="e.g. TIN-9011882618"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Representative & Contacts */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <Phone size={14} className="text-emerald-600" />
                  {language === 'am' ? "የተወካይ ስም እና የመገናኛ መረጃ" : "Representative & Contacts"}
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'am' ? "የድርጅቱ ተወካይ ሙሉ ስም" : "Authorized Representative"}
                    </label>
                    <input
                      type="text"
                      value={supplierRepName}
                      onChange={e => setSupplierRepName(e.target.value)}
                      placeholder="e.g. Elias Abebe"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'am' ? "የተወካዩ ስልክ ቁጥር" : "Representative Phone"} <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={supplierRepPhone}
                      onChange={e => setSupplierRepPhone(e.target.value)}
                      placeholder="e.g. +251 911 000000"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'am' ? "የድርጅቱ ኢሜይል አድራሻ" : "Business Email Address"}
                    </label>
                    <input
                      type="email"
                      value={supplierEmail}
                      onChange={e => setSupplierEmail(e.target.value)}
                      placeholder="e.g. contact@addisautos.com"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      {language === 'am' ? "የድርጅቱ አድራሻ (አዲስ አበባ)" : "Business Location Address"}
                    </label>
                    <input
                      type="text"
                      value={supplierAddress}
                      onChange={e => setSupplierAddress(e.target.value)}
                      placeholder="e.g. Bole Subcity, Ward 03, House 440"
                      className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    {language === 'am' ? "የድርጅትዎ አርማ / ድረገፅ ሊንክ (አማራጭ)" : "Logo URL / Website Link (Optional)"}
                  </label>
                  <input
                    type="url"
                    value={supplierLogoUrl}
                    onChange={e => setSupplierLogoUrl(e.target.value)}
                    placeholder="e.g. https://logo.png"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 font-mono"
                  />
                </div>
              </div>

              {/* Items Offered Details */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 pb-1 border-b border-slate-200">
                  <ShoppingCart size={14} className="text-emerald-600" />
                  {language === 'am' ? "ለእቃ ብደሩ የሚቀርቡ ምርቶች መግለጫና ዝርዝር" : "Proposed Catalog Goods & Description"}
                </h4>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    {language === 'am' ? "ለማቅረብ ያቀዷቸውን ዋና ዋና እቃዎች እና ጥራት/የዋጋ ክልል ያብራሩ" : "Describe product types, technical parameters & sample bulk pricing"}
                  </label>
                  <textarea
                    rows={3}
                    value={supplierDescription}
                    onChange={e => setSupplierDescription(e.target.value)}
                    placeholder={language === 'am' ? "ለምሳሌ፦ ቶዮታ ቪትዝ 2012፣ አውቶማቲክ፣ በብዛት ለሳኮ አባላት ለማድረስ..." : "E.g., We supply executive office chairs, hardwood computer desks, and cafeteria tables with a 1-year warranty. Average prices range from 18k - 45k ETB."}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 outline-none text-sm focus:border-emerald-600 text-slate-900 leading-normal"
                  />
                </div>
              </div>

              {/* Terms and compliance statement */}
              <div className="p-4 bg-amber-50/50 border border-amber-200/40 rounded-2xl text-[11px] text-amber-900 leading-relaxed font-semibold">
                <span className="font-extrabold text-amber-900 uppercase tracking-wider block mb-1">Amarach Sacco Guarantee & Tripartite Framework</span>
                {language === 'am'
                  ? "ይህንን ፎርም ሲልኩ የድርጅትዎን መረጃ ትክክለኛነት ያረጋግጣሉ። የሳኮው የወኪል ቡድን ድርጅትዎ በአዲስ አበባ ከተማ አስተዳደር ህጋዊ የመስራት ፍቃድ ያለውን መሆኑን ካረጋገጠ በኋላ የሶስትዮሽ የስራ ስምምነቱን ለማጠናቀቅ በ 48 ሰዓታት ውስጥ ያነጋግርዎታል።"
                  : "By submitting this partner proposal, you verify the authenticity of your trade registration. Once our legal team validates your local license, we will set up our API/Tripartite Sacco settlement accounts for instant order payouts within 48 hours."}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-4 border-t border-slate-200 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsSupplierModalOpen(false)}
                  className="flex-1 py-3 text-sm font-bold border border-slate-200 rounded-xl text-slate-600 hover:bg-slate-50 transition-all font-semibold"
                >
                  {language === 'am' ? "ሰርዝ" : "Cancel"}
                </button>
                <button
                  type="submit"
                  disabled={supplierSubmitting}
                  className="flex-1 py-3 text-sm font-extrabold bg-emerald-600 hover:bg-opacity-95 text-white rounded-xl shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center gap-2"
                >
                  {supplierSubmitting ? (
                    language === 'am' ? 'በመመዝገብ ላይ...' : 'Submitting Application...'
                  ) : (
                    <>
                      <CheckCircle size={16} />
                      {language === 'am' ? "ማመልከቻውን አስገባ" : "Submit Partner Registration"}
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};
