const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

const regex = /<div className="space-y-32">\s*\{LOAN_PRODUCTS\.map\(\(product, idx\) => \{.*?\}\)\}\s*<\/div>/s;

const newSection = `<div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-7xl mx-auto">
            {LOAN_PRODUCTS.map((product, idx) => {
              const isLarge = idx === 0 || idx === 3;
              
              return (
                <FadeInScroll 
                  key={product.id} 
                  className={cn(
                    "relative overflow-hidden rounded-[40px] text-white flex flex-col group shadow-2xl transition-all",
                    isLarge ? "md:col-span-2 min-h-[450px] lg:min-h-[500px]" : "md:col-span-1 min-h-[450px]",
                    product.color
                  )}
                >
                  <div className="absolute inset-0 z-0 bg-slate-950">
                    <img 
                      src={product.image} 
                      alt={product.title} 
                      className="w-full h-full object-cover opacity-50 transition-transform duration-1000 group-hover:scale-105" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-slate-900/10" />
                  </div>
                  
                  <div className={cn("relative z-10 flex flex-col justify-between flex-grow", isLarge ? "p-10 lg:p-16" : "p-8 lg:p-10")}>
                    <div className="flex justify-start">
                      <span className={cn(
                        "inline-flex items-center px-4 py-1.5 rounded-full text-white font-bold text-xs tracking-widest uppercase border border-white/20 backdrop-blur-md shadow-sm", 
                        product.color
                      )}>
                        {product.badge}
                      </span>
                    </div>
                    
                    <div className={cn("mt-auto", isLarge ? "max-w-3xl" : "")}>
                      <h3 className={cn("font-black tracking-tight mb-4 text-white", isLarge ? "text-4xl lg:text-5xl" : "text-3xl")}>
                        {product.title}
                      </h3>
                      <p className={cn("text-slate-300 font-medium", isLarge ? "text-xl leading-relaxed" : "text-lg")}>
                        {product.desc}
                      </p>
                      
                      <Button onClick={() => navigate('/products?tab=loans')} className="bg-white text-black hover:bg-slate-200 rounded-full px-6 py-5 font-black transition-transform hover:-translate-y-1 shadow-lg border-none mt-8">
                        {language === 'am' ? 'ተጨማሪ ያንብቡ' : 'Learn More'}
                        <ArrowRight size={18} className="ml-2" />
                      </Button>
                    </div>
                  </div>
                </FadeInScroll>
              );
            })}
          </div>`;

if (regex.test(content)) {
  content = content.replace(regex, newSection);
  fs.writeFileSync(file, content);
  console.log('Replaced loan products successfully.');
} else {
  console.log('Could not find loan products regex match.');
}
