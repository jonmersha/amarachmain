const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

const loanProductsArray = `  const LOAN_PRODUCTS = [
    {
      id: 'personal',
      title: 'Personal & Emergency Loans',
      desc: 'Quick access to funds for unexpected expenses, medical emergencies, or personal milestones. Enjoy fast approval times and flexible repayment terms with no hidden fees.',
      image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&q=80&w=800',
      badge: 'Fast Approval',
      color: 'bg-red-500'
    },
    {
      id: 'business',
      title: 'Business & Enterprise Loans',
      desc: 'Fuel your business growth. Whether you need working capital, inventory financing, or funds for expansion, our enterprise loans offer competitive rates tailored to your business needs.',
      image: 'https://images.unsplash.com/photo-1664575602554-2087b04935a5?auto=format&fit=crop&q=80&w=800',
      badge: 'Growth Focus',
      color: 'bg-indigo-600'
    },
    {
      id: 'auto',
      title: 'Automobile Loans',
      desc: 'Get behind the wheel sooner. We finance both new and used vehicles with affordable down payments and extended repayment schedules designed to fit your monthly budget.',
      image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&q=80&w=800',
      badge: 'Competitive Rates',
      color: 'bg-teal-500'
    },
    {
      id: 'housing',
      title: 'Housing & Mortgage Loans',
      desc: 'Build or buy your dream home. Our housing loans provide long-term financing solutions with low, fixed interest rates to make homeownership a reality.',
      image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&q=80&w=800',
      badge: 'Long Term',
      color: 'bg-amber-600'
    }
  ];

  return (`;

content = content.replace('  return (', loanProductsArray);

const loanProductsSection = `
      {/* Our Loan Products - ZigZag Layout */}
      <section className="py-24 sm:py-32 bg-white border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6 space-y-24">
          <FadeInScroll className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-5xl md:text-7xl font-black text-black tracking-tighter leading-tight">
              {language === 'am' ? 'የብድር ምርቶቻችን' : 'Our Loan Products'}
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
                    <h3 className="text-4xl lg:text-5xl font-black tracking-tight text-slate-900 leading-tight">
                      {product.title}
                    </h3>
                    <p className="text-xl leading-relaxed text-slate-500 font-medium">
                      {product.desc}
                    </p>
                    <Button onClick={() => navigate('/services')} className="bg-black text-white hover:bg-slate-800 rounded-full px-8 py-6 font-black transition-transform hover:-translate-y-1 shadow-xl border-none mt-4">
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

      {/* Explore Our Ecosystem Section: Equb & Marketplace */}`;

content = content.replace('      {/* Explore Our Ecosystem Section: Equb & Marketplace */}', loanProductsSection);

fs.writeFileSync(file, content);
console.log('Done inserting loan products.');
