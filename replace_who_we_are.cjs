const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

const oldSectionRegex = /\{\/\* Core Mission Values below Hero \*\/\}.*?\{\/\* Prospectus Membership CTA \*\/\}/s;

const newSection = `      {/* Core Mission Values (Bento Grid Layout) */}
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
            <FadeInScroll className="lg:col-span-2 relative overflow-hidden rounded-[40px] bg-slate-900 text-white min-h-[400px] flex items-center shadow-2xl group">
              <div className="absolute inset-0 z-0">
                <img 
                  src="https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&q=80&w=1200" 
                  className="w-full h-full object-cover opacity-40 transition-transform duration-1000 group-hover:scale-105" 
                  alt="Mission" 
                />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent" />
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
                    {language === 'am' ? 'ራዕይ' : language === 'om' ? 'Mul\\'ata' : 'Our Vision'}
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
            <FadeInScroll className="relative overflow-hidden rounded-[40px] bg-[#f8f9fa] text-slate-900 min-h-[400px] flex flex-col justify-start p-10 lg:p-14 shadow-xl group border border-slate-200/80">
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]" />
              <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-[80px]" />
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white shadow-sm border border-slate-200 mb-6">
                  <ShieldCheck size={16} className="text-emerald-600" />
                  <span className="text-sm font-bold tracking-widest uppercase text-slate-800">
                    {language === 'am' ? 'ዋና እሴቶች' : language === 'om' ? 'Duudhaalee' : 'Core Values'}
                  </span>
                </div>
                <h3 className="text-3xl lg:text-4xl font-black mb-8 text-slate-900 leading-tight">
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
                        <Check size={18} className="text-emerald-600" strokeWidth={3} />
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

      {/* Prospectus Membership CTA */}`;

if (oldSectionRegex.test(content)) {
  content = content.replace(oldSectionRegex, newSection);
  fs.writeFileSync(file, content);
  console.log('Replaced successfully.');
} else {
  console.log('Regex did not match. Check file contents.');
}
