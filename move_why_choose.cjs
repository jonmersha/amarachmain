const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

const whyChooseBlock = `      {/* Why Choose Us - Bento Grid */}
      {sectionsVisibility.whyChooseUs !== false && (
      <section className="py-24 sm:py-32 bg-white">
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
          
          {/* Horizontal scroll container */}
          <div ref={featuresCarouselRef} className="flex overflow-x-auto snap-x snap-mandatory gap-6 pb-8 -mx-6 px-6 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {WHY_CHOOSE_CARDS.map((card) => (
              <Card 
                key={card.id} 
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
                      <Button onClick={card.action.onClick} className="bg-white text-black hover:bg-slate-200 w-fit rounded-full px-6 py-6 font-black text-sm transition-all border-none shadow-xl">
                        {card.action.label}
                        <ArrowRight size={18} className="ml-2" />
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            ))}

          </div>
        </FadeInScroll>
      </section>
      )}`;

// remove from current position
content = content.replace(whyChooseBlock, '');

// insert after line 574.
const targetInsert = `      </section>
      )}`;
const replacementInsert = `      </section>
      )}

${whyChooseBlock}`;

content = content.replace(targetInsert, replacementInsert);

fs.writeFileSync(file, content);
console.log("Moved section!");
