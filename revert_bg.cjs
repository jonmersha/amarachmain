const fs = require('fs');

const file1 = 'src/pages/public/MarketplacePage.tsx';
let c1 = fs.readFileSync(file1, 'utf8');
c1 = c1.replace('bg-emerald-950 font-sans', 'bg-[#f5f5f7] font-sans');
c1 = c1.replace('<h2 className="text-4xl sm:text-5xl font-black text-white tracking-tighter">{ui.comingSoonTitle}</h2>', '<h2 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter">{ui.comingSoonTitle}</h2>');
c1 = c1.replace('<p className="text-emerald-200 font-medium">', '<p className="text-slate-500 font-medium">');
c1 = c1.replace('<p className="font-black text-white">Cooperative Local Storage Sinking Mode Active</p>', '<p className="font-black text-slate-800">Cooperative Local Storage Sinking Mode Active</p>');
c1 = c1.replace('<p className="text-xs text-emerald-100 leading-relaxed font-semibold">', '<p className="text-xs text-slate-600 leading-relaxed font-semibold">');
fs.writeFileSync(file1, c1);

const file2 = 'src/pages/public/MarketplaceProductsPage.tsx';
let c2 = fs.readFileSync(file2, 'utf8');
c2 = c2.replace('bg-emerald-950 font-sans', 'bg-[#f5f5f7] font-sans');
c2 = c2.replace('<h1 className="text-4xl sm:text-5xl font-black text-white tracking-tighter flex items-center gap-3">', '<h1 className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tighter flex items-center gap-3">');
c2 = c2.replace('<ShoppingCart className="text-white" size={32} />', '<ShoppingCart className="text-emerald-600" size={32} />');
c2 = c2.replace('<p className="text-emerald-200 text-sm max-w-3xl leading-relaxed">', '<p className="text-slate-600 text-sm max-w-3xl leading-relaxed">');
c2 = c2.replace('<p className="font-black text-white">Cooperative Local Storage Sync Active</p>', '<p className="font-black text-amber-900">Cooperative Local Storage Sync Active</p>');
c2 = c2.replace('<p className="text-xs text-emerald-100 leading-relaxed font-semibold">', '<p className="text-xs text-amber-800 leading-relaxed font-semibold">');
c2 = c2.replace('bg-emerald-950 text-emerald-100 border-transparent', 'bg-[#f5f5f7] text-slate-600 border-transparent');
fs.writeFileSync(file2, c2);

console.log('Restored page backgrounds to original');
