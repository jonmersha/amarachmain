const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

const regex = /<div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-7xl mx-auto">\s*\{LOAN_PRODUCTS\.map\(\(product, idx\) => \{.*?\}\)\}\s*<\/div>/s;

const newSection = `          {/* Horizontal Scrolling Layout */}
          <div className="relative w-full overflow-hidden">
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-8 pb-16 px-6 lg:px-[calc(50vw-36rem)] scrollbar-hide" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
              {LOAN_PRODUCTS.map((product) => (
                <FadeInScroll 
                  key={product.id} 
                  className={cn(
                    "snap-center shrink-0 w-[85vw] max-w-[600px] lg:w-[700px] lg:max-w-none relative overflow-hidden rounded-[40px] text-white flex flex-col group shadow-2xl transition-all min-h-[500px]",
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
                  
                  <div className="relative z-10 flex flex-col justify-between flex-grow p-10 lg:p-14">
                    <div className="flex justify-start">
                      <span className={cn(
                        "inline-flex items-center px-4 py-1.5 rounded-full text-white font-bold text-xs tracking-widest uppercase border border-white/20 backdrop-blur-md shadow-sm", 
                        product.color
                      )}>
                        {product.badge}
                      </span>
                    </div>
                    
                    <div className="mt-auto max-w-xl">
                      <h3 className="font-black tracking-tight mb-6 text-white text-4xl lg:text-5xl leading-tight">
                        {product.title}
                      </h3>
                      <p className="text-slate-300 font-medium text-lg lg:text-xl leading-relaxed">
                        {product.desc}
                      </p>
                      
                      <Button onClick={() => navigate('/products?tab=loans')} className="bg-white text-black hover:bg-slate-200 rounded-full px-8 py-5 font-black transition-transform hover:-translate-y-1 shadow-lg border-none mt-8">
                        {language === 'am' ? 'ተጨማሪ ያንብቡ' : 'Learn More'}
                        <ArrowRight size={18} className="ml-2" />
                      </Button>
                    </div>
                  </div>
                </FadeInScroll>
              ))}
            </div>
          </div>`;

if (regex.test(content)) {
  content = content.replace(regex, newSection);
  fs.writeFileSync(file, content);
  console.log('Replaced loan products with carousel successfully.');
} else {
  console.log('Could not find loan products regex match.');
}
