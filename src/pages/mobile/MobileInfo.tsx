import React from 'react';
import { Newspaper, Info, Phone, Mail, MapPin } from 'lucide-react';

export const MobileInfo = () => {
  const newsItems = [
    { id: 1, title: 'Annual General Meeting 2026', date: 'June 10, 2026', excerpt: 'Join us for the 2026 AGM to discuss our financial performance and future goals.' },
    { id: 2, title: 'New Vehicle Financing Rates', date: 'May 28, 2026', excerpt: 'We are pleased to announce reduced interest rates on new vehicle financing for all active members.' },
    { id: 3, title: 'Partnership with TechZone', date: 'May 15, 2026', excerpt: 'Get up to 10% discount on electronics when you purchase through Sheger Gebeya.' }
  ];

  return (
    <div className="flex flex-col h-full p-4 space-y-6">
      
      {/* About Section */}
      <section>
        <div className="flex items-center gap-2 mb-3 text-blue-600">
          <Info size={20} />
          <h2 className="text-xl font-bold text-slate-900">About SACCO</h2>
        </div>
        <div className="bg-white p-5 rounded-2xl shadow-sm text-sm text-slate-600 leading-relaxed border border-slate-100">
          <p>
            Sheger Gebeya is a unified marketplace bringing together Amarach and Awach SACCOs. 
            We aim to empower our members with seamless financing for daily needs, vehicles, housing, and consumer goods.
          </p>
        </div>
      </section>

      {/* News & Updates Section */}
      <section>
        <div className="flex items-center gap-2 mb-3 text-blue-600">
          <Newspaper size={20} />
          <h2 className="text-xl font-bold text-slate-900">News & Updates</h2>
        </div>
        <div className="space-y-3">
          {newsItems.map(news => (
            <div key={news.id} className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
              <span className="text-xs font-semibold text-blue-500 mb-1 block">{news.date}</span>
              <h3 className="font-bold text-slate-900 text-md mb-1">{news.title}</h3>
              <p className="text-sm text-slate-500 line-clamp-2">{news.excerpt}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section className="pb-10">
        <h2 className="text-xl font-bold text-slate-900 mb-3">Contact Us</h2>
        <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="flex items-center gap-3 p-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
              <Phone size={18} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Phone</p>
              <p className="font-bold text-slate-900">+251 911 234 567</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 border-b border-slate-50">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
              <Mail size={18} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Email</p>
              <p className="font-bold text-slate-900">info@shegergebeya.com</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-4">
            <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
              <MapPin size={18} />
            </div>
            <div>
              <p className="text-xs text-slate-500">Address</p>
              <p className="font-bold text-slate-900">Bole Road, Addis Ababa</p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
};
