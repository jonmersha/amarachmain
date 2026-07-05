import React from 'react';
import { motion } from 'motion/react';
import { User as UserIcon, ShieldCheck, Landmark, Award, Landmark as BankIcon, Users as UsersIcon, ShieldAlert, ArrowLeft } from 'lucide-react';
import { Card, Badge } from '../../components/ui';
import { useLanguage } from '../../App';
import { useOutletContext } from 'react-router-dom';
import { SystemConfig } from '../../types';

export const About = () => {
  const { t } = useLanguage();
  const { config } = useOutletContext<{ config: SystemConfig | null }>();
  const [selectedImage, setSelectedImage] = React.useState<string | null>(null);
  const about = config?.aboutPage || {};
  const visibility = config?.publicSectionsVisibility || {} as any;

  // Standard board members information
  const boardMembers = [
    { name: "Dr. Aster Lemma", role: "Chairperson of the Board", img: "" },
    { name: "Ato Bekele Shiferaw", role: "Vice Chairperson", img: "" },
    { name: "W/ro Selamawit Tadesse", role: "Board Secretary", img: "" },
    { name: "Ato Dawit Mekonnen", role: "Financial Expert & Board Member", img: "" },
    { name: "W/ro Tigist Abreha", role: "Board Member", img: "" }
  ];

  return (
    <div className="space-y-0">
      {/* Regulatory & License Information Section - MOVED TO TOP */}
      {visibility.aboutRegulatory !== false && (
      <section className="py-32 px-6 bg-[#f5f5f7]">
        <div className="max-w-7xl mx-auto space-y-24">
          
          <div className="text-center max-w-3xl mx-auto space-y-6 mb-16">
            <Badge className="bg-emerald-100 text-emerald-700 border-none px-4 py-1.5 rounded-full font-bold uppercase tracking-wider text-[10px]">
              {about.regulatoryBadge || t('regulated_trusted') || "Regulated & Trusted"}
            </Badge>
            <h2 className="text-5xl md:text-6xl font-black text-black tracking-tighter">{about.regulatoryTitle || t('regulatory_info') || "Regulatory & Licensing"}</h2>
            <p className="text-lg text-slate-600 leading-relaxed">
              {about.regulatoryDescription || t('license_details') || "Amarach SACCO is fully registered and licensed by the Federal Cooperative Agency of Ethiopia. We operate under strict financial regulations to ensure the safety and security of our members' assets."}
            </p>
          </div>

          <div className="space-y-32">
            {(about.licenses && about.licenses.length > 0 ? about.licenses : [
              {
                issuingOrgan: "Addis Ababa City Administration Cooperative Agency",
                subject: "Savings and Credit Cooperative License",
                uniqueNumber: about.licenseNumber || "SACCO/ETH/2024-001",
                imageUrl: about.regulatoryImage1 || ""
              }
            ]).map((license, index) => (
              <div key={index} className={`flex flex-col gap-16 items-center ${index % 2 !== 0 ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}>
                {/* Text Content */}
                <div className="w-full lg:w-1/2 space-y-8">
                  <div className="inline-flex items-center gap-3 p-3 bg-white rounded-2xl shadow-sm">
                    <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
                      <BankIcon size={24} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('legal') || "Legal Information"}</p>
                      <p className="text-sm font-bold text-slate-950">{license.uniqueNumber}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <Badge className="bg-blue-50 text-blue-600 border-none text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full">
                      {license.issuingOrgan}
                    </Badge>
                    <h3 className="text-4xl md:text-5xl font-black text-slate-950 tracking-tight leading-tight">{license.subject}</h3>
                    <p className="text-lg text-slate-500 leading-relaxed">
                      {t('license_certifies')}{license.issuingOrgan}.
                    </p>
                  </div>
                </div>

                {/* Large Card Image */}
                <div className="w-full lg:w-1/2">
                  <div 
                    className="relative rounded-[40px] overflow-hidden shadow-2xl group cursor-zoom-in border-8 border-white"
                    onClick={() => license.imageUrl && setSelectedImage(license.imageUrl)}
                  >
                    <div className="aspect-[4/3] bg-slate-100 relative">
                      {license.imageUrl ? (
                        <img 
                          src={license.imageUrl} 
                          alt={license.subject} 
                          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700" 
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <Award size={64} />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-brand-primary/0 group-hover:bg-brand-primary/10 transition-colors flex items-center justify-center">
                         <div className="opacity-0 group-hover:opacity-100 bg-white p-4 rounded-full shadow-2xl transform translate-y-8 group-hover:translate-y-0 transition-all duration-300">
                            <Award size={24} className="text-brand-primary" />
                         </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </section>
      )}

      {/* About Section - Hero / Story */}
      {visibility.aboutHero !== false && (
      <section className="py-32 px-6 bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto space-y-24">
          <div className="flex flex-col items-center text-center max-w-4xl mx-auto space-y-8">
            <Badge className="bg-brand-primary/5 text-brand-primary border-none uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-full">
              {t('our_story')}
            </Badge>
            <h2 className="text-5xl md:text-7xl lg:text-[90px] font-black text-black leading-[1] tracking-tighter">
              {about.storyTitle || t('building_digital')}
            </h2>
            <p className="text-xl md:text-2xl text-slate-500 leading-relaxed font-medium">
              {about.storyDescription || config?.history || t('history_desc') || "Founded in 2024, Amarach SACCO was born from a vision to modernize traditional saving and credit cooperatives through digital transformation."}
            </p>
          </div>

          <div className="relative rounded-[40px] overflow-hidden shadow-2xl">
            <div className="aspect-[4/3] md:aspect-[21/9] bg-slate-100">
              <img 
                src={about.storyImage || "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&q=80&w=2000"} 
                alt={about.storyTitle || t('our_story')} 
                className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-[2s] ease-out"
              />
            </div>
            
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent flex items-end p-6 md:p-12 lg:p-16">
               <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
                 <div className="bg-white/90 backdrop-blur-xl border border-white/50 p-8 rounded-3xl text-slate-900 shadow-xl transition-all hover:bg-white">
                   <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                     <div className="w-12 h-12 rounded-xl bg-brand-primary/10 flex items-center justify-center">
                       <ShieldCheck size={24} className="text-brand-primary" />
                     </div>
                     {about.missionTitle || t('mission')}
                   </h3>
                   <p className="text-slate-600 leading-relaxed text-lg">
                     {config?.mission || t('our_mission')}
                   </p>
                 </div>
                 <div className="bg-white/90 backdrop-blur-xl border border-white/50 p-8 rounded-3xl text-slate-900 shadow-xl transition-all hover:bg-white">
                   <h3 className="text-2xl font-bold mb-4 flex items-center gap-3">
                     <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                       <Landmark size={24} className="text-blue-600" />
                     </div>
                     {about.visionTitle || t('vision')}
                   </h3>
                   <p className="text-slate-600 leading-relaxed text-lg">
                     {config?.vision || t('our_vision')}
                   </p>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Core Values Section */}
      {visibility.aboutValues !== false && (
      <section className="py-32 px-6 bg-slate-950 text-white relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[500px] bg-brand-primary/20 blur-[150px] rounded-full mix-blend-screen opacity-50" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-24">
            <div className="max-w-2xl space-y-4 text-left">
              <Badge className="bg-brand-primary/10 text-brand-primary border-none uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-full">
                {t('what_drives_us')}
              </Badge>
              <h2 className="text-5xl md:text-7xl font-black text-white tracking-tighter">
                {about.valuesTitle || t('core_values') || "Our Core Values"}
              </h2>
            </div>
            <p className="text-slate-400 text-lg max-w-sm leading-relaxed text-left md:text-right pb-4">
              {t('core_values_desc')}
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { title: 'integrity', icon: ShieldCheck, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
              { title: 'innovation', icon: Landmark, color: 'text-blue-400', bg: 'bg-blue-400/10' },
              { title: 'excellence', icon: Award, color: 'text-brand-primary', bg: 'bg-brand-primary/10' }
            ].map((value, i) => (
              <div key={i} className={`p-10 md:p-12 rounded-[40px] bg-white/5 border border-white/10 backdrop-blur-md transition-all duration-700 hover:bg-white/10 group ${i === 1 ? 'md:translate-y-12' : ''}`}>
                <div className={`w-20 h-20 rounded-[24px] ${value.bg} flex items-center justify-center mb-10 group-hover:scale-110 transition-transform duration-500`}>
                  <value.icon size={40} className={value.color} />
                </div>
                <div className="space-y-4">
                  <h3 className="text-3xl font-bold text-white tracking-tight">{t(value.title)}</h3>
                  <p className="text-slate-400 leading-relaxed text-lg">{t(`${value.title}_desc`)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Organizational Structure Section */}
      {visibility.aboutStructure !== false && (
      <section className="py-32 px-6 bg-black text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/10 blur-[150px] -translate-y-1/2 translate-x-1/2" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge className="bg-brand-primary/20 text-brand-primary border-none font-bold uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-full">
                  {t('governance') || "Governance"}
                </Badge>
                <h2 className="text-5xl md:text-7xl font-black tracking-tighter text-white">{about.orgStructureTitle || t('organizational_structure') || "Organizational Structure"}</h2>
                <p className="text-slate-400 text-lg leading-relaxed max-w-lg">
                  {about.orgStructureDescription || t('org_desc') || "Our governance model is designed for transparency, accountability, and member-focused leadership."}
                </p>
              </div>
              <div className="space-y-6">
                 {[
                   { label: t('general_assembly'), desc: t('general_assembly_desc') },
                   { label: t('board_of_directors'), desc: t('board_of_directors_desc') },
                   { label: t('supervisory_committee'), desc: t('supervisory_committee_desc') },
                   { label: t('management_team'), desc: t('management_team_desc') }
                 ].map((item, i) => (
                   <div key={i} className="flex gap-6 items-start group">
                     <div className="w-10 h-10 rounded-full bg-brand-primary/20 flex items-center justify-center text-brand-primary font-black shrink-0 group-hover:bg-brand-primary group-hover:text-white transition-all duration-300">{i+1}</div>
                     <div>
                       <h4 className="text-xl font-bold mb-1 tracking-tight">{item.label}</h4>
                       <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                     </div>
                   </div>
                 ))}
              </div>
            </div>
            <div className="relative p-12 bg-white/5 backdrop-blur-md rounded-[60px] border border-white/10 hidden lg:block">
               <div className="flex flex-col items-center gap-12">
                  <div className="w-48 h-20 bg-brand-primary rounded-2xl flex items-center justify-center font-bold text-center p-4 shadow-xl">{t('general_assembly')}</div>
                  <div className="w-1 h-12 bg-white/10" />
                  <div className="w-48 h-20 bg-blue-600 rounded-2xl flex items-center justify-center font-bold text-center p-4 shadow-xl">{t('board_of_directors')}</div>
                  <div className="flex gap-12 items-center">
                    <div className="w-40 h-16 bg-white/10 rounded-xl flex items-center justify-center text-xs font-bold text-center opacity-60">{t('supervisory_committee')}</div>
                    <div className="w-40 h-16 bg-white/10 rounded-xl flex items-center justify-center text-xs font-bold text-center opacity-60">{t('audit_committee')}</div>
                  </div>
                  <div className="w-1 h-12 bg-white/10" />
                  <div className="w-48 h-20 bg-white/20 rounded-2xl flex items-center justify-center font-bold text-center p-4 shadow-lg">{t('executive_management')}</div>
               </div>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Management Team Section */}
      {visibility.aboutManagement !== false && (
      <section className="py-32 px-6 bg-[#f5f5f7]">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl text-left space-y-4 mb-24">
            <Badge className="bg-brand-primary/5 text-brand-primary border-none uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-full">
              {t('leadership') || "Our Leadership"}
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black text-black leading-[1] tracking-tighter">{about.managementTitle || t('executive_management')}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {(Array.isArray(config?.teamMembers) ? config.teamMembers : []).map((leader, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group text-left space-y-6"
              >
                <div className="relative">
                  <div className="aspect-[4/5] rounded-[40px] overflow-hidden grayscale hover:grayscale-0 transition-all duration-700">
                    {leader.img ? (
                      <img src={leader.img} alt={leader.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-slate-200 flex items-center justify-center">
                        <UserIcon className="text-slate-400" size={48} />
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-slate-950 mb-1 group-hover:text-brand-primary transition-colors">{leader.name}</h4>
                  <p className="text-brand-primary text-xs font-bold uppercase tracking-widest">{leader.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Board of Directors Section */}
      {visibility.aboutBoard !== false && (
      <section className="py-32 px-6 bg-white border-t border-slate-200/50">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl text-left space-y-4 mb-24">
            <Badge className="bg-indigo-50 text-indigo-600 border-none uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-full">
              Governance
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black text-black leading-[1] tracking-tighter">{about.boardTitle || t('board_of_directors')}</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {(Array.isArray(config?.boardMembers) && config.boardMembers.length > 0 ? config.boardMembers : boardMembers).map((boardMember, i) => (
              <motion.div
                key={`board-${i}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group text-left space-y-6"
              >
                <div className="relative">
                  <div className="aspect-[4/5] rounded-[40px] overflow-hidden transition-all duration-700">
                    {boardMember.img ? (
                      <img src={boardMember.img} alt={boardMember.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-indigo-50 flex items-center justify-center">
                        <UserIcon className="text-indigo-200" size={48} />
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="text-2xl font-bold text-slate-950 mb-1 group-hover:text-indigo-600 transition-colors">{boardMember.name}</h4>
                  <p className="text-indigo-600 text-xs font-bold uppercase tracking-widest">{boardMember.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Testimonials - Standard Success Stories */}
      {visibility.aboutTestimonials !== false && (
      <section className="py-32 bg-[#020617] text-white overflow-hidden relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-brand-primary/10 blur-[200px] rounded-full mix-blend-screen pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 mb-24 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-3xl space-y-4">
              <Badge className="bg-brand-primary/20 text-brand-primary border-none uppercase tracking-widest text-[10px] px-4 py-1.5 rounded-full">
                {t('success_stories') || "Success Stories"}
              </Badge>
              <h2 className="text-5xl md:text-7xl font-black text-white leading-[1] tracking-tighter">
                {about.testimonialsTitle || t('success_stories_desc') || "Hear From Our Members"}
              </h2>
            </div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 pb-12">
            {((Array.isArray(config?.testimonials) && config.testimonials.length > 0) ? config.testimonials : [
               { quote: "Amarach SACCO completely transformed how I manage my savings. The digital platform is incredibly intuitive.", name: "Abebe Kebede", role: "Entrepreneur", img: "" },
               { quote: "Securing a loan used to be a hassle. With Amarach, the transparency and speed are simply unmatched.", name: "Sara Tadesse", role: "Software Engineer", img: "" }
            ]).map((tItem, i) => (
              <div key={i} className={`p-10 md:p-14 rounded-[40px] bg-white/5 border border-white/10 backdrop-blur-xl hover:bg-white/10 transition-all duration-700 group flex flex-col justify-between ${i % 2 !== 0 ? 'md:translate-y-12' : ''}`}>
                <div className="space-y-8">
                  <div className="text-6xl text-brand-primary/40 font-serif leading-none group-hover:text-brand-primary transition-colors duration-500">“</div>
                  <p className="text-2xl md:text-3xl font-medium text-white/90 leading-relaxed tracking-tight italic">
                    {tItem.quote}
                  </p>
                </div>
                <div className="flex items-center gap-5 pt-12 mt-auto">
                  <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 border-2 border-white/10 group-hover:border-brand-primary/50 transition-colors duration-500">
                    {tItem.img ? (
                      <img src={tItem.img} alt={tItem.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-white/10 flex items-center justify-center text-white/50">
                        <UserIcon size={24} />
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-white tracking-tight">{tItem.name}</h4>
                    <p className="text-xs font-bold text-brand-primary uppercase tracking-[0.1em]">{tItem.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      )}
      {/* Image Modal Preview */}
      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md transition-all animate-in fade-in duration-300"
          onClick={() => setSelectedImage(null)}
        >
          <div 
            className="relative max-w-5xl w-full max-h-[90vh] flex flex-col items-center gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute -top-12 right-0">
               <button 
                 onClick={() => setSelectedImage(null)}
                 className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all"
               >
                 <ShieldAlert size={24} className="rotate-45" />
               </button>
            </div>
            <motion.img 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={selectedImage} 
              alt="License Preview" 
              className="w-full h-full object-contain rounded-3xl shadow-2xl border border-white/10"
            />
            <p className="text-white/60 text-sm font-medium tracking-tight">{t('reg_cert_doc')}</p>
          </div>
        </div>
      )}
    </div>
  );
};
