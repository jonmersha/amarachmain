import React, { useState } from 'react';
import { Package, Building2, ChevronRight, Star, Tag } from 'lucide-react';

export const MobileMarketplace = () => {
  const [activeTab, setActiveTab] = useState<'catalog' | 'partners'>('catalog');

  const [products, setProducts] = useState<any[]>([]);
  const [partners, setPartners] = useState<any[]>([]);

  return (
    <div className="flex flex-col h-full">
      {/* Tabs */}
      <div className="flex p-4 gap-2 bg-white sticky top-0 z-10 shadow-sm">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`flex-1 py-3 px-4 rounded-2xl flex items-center justify-center gap-2 font-semibold transition-all ${
            activeTab === 'catalog' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Package size={18} />
          Catalog
        </button>
        <button
          onClick={() => setActiveTab('partners')}
          className={`flex-1 py-3 px-4 rounded-2xl flex items-center justify-center gap-2 font-semibold transition-all ${
            activeTab === 'partners' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-500'
          }`}
        >
          <Building2 size={18} />
          Partners
        </button>
      </div>

      {/* Content */}
      <div className="p-4 space-y-4">
        {activeTab === 'catalog' ? (
          <div className="grid gap-4">
            {products.length === 0 ? (
              <div className="text-center py-8 text-slate-500 bg-white rounded-2xl shadow-sm">
                No products available.
              </div>
            ) : (
              products.map(product => (
                <div key={product.id} className="bg-white rounded-2xl p-4 shadow-sm flex gap-4 items-center">
                  <img src={product.image} alt={product.name} className="w-20 h-20 rounded-xl object-cover" />
                  <div className="flex-1">
                    <div className="flex items-center gap-1 text-blue-600 mb-1">
                      <Tag size={12} />
                      <span className="text-xs font-semibold">{product.category}</span>
                    </div>
                    <h3 className="font-bold text-slate-900">{product.name}</h3>
                    <p className="text-blue-600 font-bold mt-1">{product.price}</p>
                  </div>
                  <ChevronRight className="text-slate-300" />
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {partners.length === 0 ? (
              <div className="text-center py-8 text-slate-500 bg-white rounded-2xl shadow-sm">
                No partners found.
              </div>
            ) : (
              partners.map(partner => (
                <div key={partner.id} className="bg-white rounded-2xl p-4 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                      <Building2 size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900">{partner.name}</h3>
                      <p className="text-sm text-slate-500">{partner.type}</p>
                      <div className="flex items-center gap-1 text-amber-500 mt-1">
                        <Star size={12} className="fill-current" />
                        <span className="text-xs font-bold">{partner.rating}</span>
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="text-slate-300" />
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
