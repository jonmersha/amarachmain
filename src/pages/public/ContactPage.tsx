import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MapPin, Phone, Mail, Clock, ArrowRight, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui';
import { useLanguage } from '../../App';
import { useOutletContext } from 'react-router-dom';
import { SystemConfig } from '../../types';
import { cn } from '../../lib/utils';
import { db } from '../../lib/db';
import { collection, addDoc, serverTimestamp } from '../../lib/db';
import { toast } from 'react-hot-toast';

const ContactForm = () => {
  const { t } = useLanguage();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error(t('please_fill_all_fields' as any) || 'Please fill all fields');
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'contact_messages'), {
        ...formData,
        status: 'unread',
        createdAt: serverTimestamp()
      });
      toast.success(t('message_sent_success' as any) || 'Message sent successfully!');
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error(t('message_sent_error' as any) || 'Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-12 md:p-16 rounded-[48px] bg-white border-none">
      <form className="space-y-8" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">{t('name')}</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              className="w-full px-6 py-5 rounded-2xl border-none bg-[#f5f5f7] focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all placeholder:text-slate-400 font-medium"
              placeholder={t('name_placeholder' as any) || "Your Name"}
            />
          </div>
          <div className="space-y-3">
            <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">{t('email')}</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="w-full px-6 py-5 rounded-2xl border-none bg-[#f5f5f7] focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all placeholder:text-slate-400 font-medium"
              placeholder={t('email_placeholder' as any) || "your@email.com"}
            />
          </div>
        </div>
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">{t('subject')}</label>
          <input
            type="text"
            value={formData.subject}
            onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
            className="w-full px-6 py-5 rounded-2xl border-none bg-[#f5f5f7] focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all placeholder:text-slate-400 font-medium"
            placeholder={t('subject_placeholder' as any) || "Regarding what?"}
          />
        </div>
        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">{t('message')}</label>
          <textarea
            rows={5}
            required
            value={formData.message}
            onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
            className="w-full px-6 py-5 rounded-2xl border-none bg-[#f5f5f7] focus:bg-white focus:ring-2 focus:ring-black outline-none transition-all placeholder:text-slate-400 font-medium resize-none"
            placeholder={t('message_placeholder' as any) || "How can we help you?"}
          ></textarea>
        </div>
        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-8 rounded-2xl text-lg font-black bg-black text-white hover:bg-slate-800 transition-all border-none flex items-center justify-center gap-3 disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="animate-spin" size={22} />
              {t('sending' as any) || 'Sending...'}
            </>
          ) : (
            <>
              {t('send_message')}
              <ArrowRight size={22} />
            </>
          )}
        </Button>
      </form>
    </div>
  );
};

export const ContactPage = () => {
  const { t } = useLanguage();
  const { config } = useOutletContext<{ config: SystemConfig | null }>();
  const visibility = config?.publicSectionsVisibility || {} as any;

  return (
    <section className="py-32 px-6 bg-[#f5f5f7] min-h-screen">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          {visibility.contactInfo !== false && (
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-16"
            >
              <div className="space-y-6">
                <div className="text-brand-primary font-bold text-[11px] uppercase tracking-[0.2em]">{t('contact_us')}</div>
                <h2 className="text-5xl md:text-7xl font-black text-black leading-[0.9] tracking-tighter">{t('contact_header')}</h2>
                <p className="text-xl text-slate-500 leading-relaxed max-w-lg">{t('contact_subheader')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-12">
                {[
                  { icon: MapPin, title: 'office_address', detail: 'address_detail', color: 'blue' },
                  { icon: Phone, title: 'phone_number', detail: '+251 11 123 4567\n+251 91 123 4567', color: 'emerald' },
                  { icon: Mail, title: 'email_address', detail: 'support@amarach.com\ninfo@amarach.com', color: 'purple' },
                  { icon: Clock, title: 'working_hours', detail: 'working_hours_detail', color: 'amber' }
                ].map((item, i) => (
                  <div key={i} className="space-y-4">
                    <div className={cn(
                      "w-12 h-12 rounded-2xl flex items-center justify-center transition-transform hover:scale-110 duration-300",
                      item.color === 'blue' ? "bg-blue-50 text-blue-600" :
                        item.color === 'emerald' ? "bg-emerald-50 text-emerald-600" :
                          item.color === 'purple' ? "bg-purple-50 text-purple-600" :
                            "bg-amber-50 text-amber-600"
                    )}>
                      <item.icon size={24} strokeWidth={1.5} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-950 text-lg mb-1">{t(item.title)}</h4>
                      <p className="text-slate-500 text-sm whitespace-pre-line leading-relaxed">{t(item.detail as any)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {visibility.contactForm !== false && (
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <ContactForm />
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
};
