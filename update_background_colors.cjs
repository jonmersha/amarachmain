const fs = require('fs');

const files = [
  'src/pages/public/MarketplacePage.tsx',
  'src/pages/public/MarketplaceProductsPage.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Page background
  content = content.replace(/bg-\[#f5f5f7\]/g, 'bg-emerald-950');

  // Cards and containers
  content = content.replace(/bg-white/g, 'bg-emerald-900');
  content = content.replace(/bg-slate-50/g, 'bg-emerald-800/50');
  content = content.replace(/bg-slate-100/g, 'bg-emerald-800/30');

  // Borders
  content = content.replace(/border-slate-100/g, 'border-emerald-700/50');
  content = content.replace(/border-slate-200/g, 'border-emerald-700/50');

  // Text colors for dark mode readability
  content = content.replace(/text-slate-600/g, 'text-emerald-100');
  content = content.replace(/text-slate-500/g, 'text-emerald-200');
  content = content.replace(/text-slate-700/g, 'text-emerald-50');
  content = content.replace(/text-slate-800/g, 'text-white');
  content = content.replace(/text-black/g, 'text-white');
  content = content.replace(/text-slate-900/g, 'text-white');

  fs.writeFileSync(file, content);
  console.log('Updated ' + file);
});
