const fs = require('fs');

const files = [
  'src/pages/public/MarketplacePage.tsx',
  'src/pages/public/MarketplaceProductsPage.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Restore cards to white / slate
  content = content.replace(/bg-emerald-900/g, 'bg-white');
  content = content.replace(/bg-emerald-800\/50\/50/g, 'bg-white');
  content = content.replace(/bg-emerald-800\/50/g, 'bg-slate-50');
  content = content.replace(/bg-emerald-800\/30\/60/g, 'bg-slate-100/60');
  content = content.replace(/bg-emerald-800\/30/g, 'bg-slate-100');
  content = content.replace(/bg-emerald-900\/90/g, 'bg-white/90');
  content = content.replace(/bg-emerald-600\/5/g, 'bg-emerald-600/5'); // keep

  // Restore borders
  content = content.replace(/border-emerald-700\/50\/50/g, 'border-slate-200/50');
  content = content.replace(/border-emerald-700\/50\/40/g, 'border-slate-200/40');
  content = content.replace(/border-emerald-700\/50/g, 'border-slate-200');

  // Restore text colors (soft colors)
  content = content.replace(/text-emerald-100/g, 'text-slate-600');
  content = content.replace(/text-emerald-200/g, 'text-slate-500');
  content = content.replace(/text-emerald-50/g, 'text-slate-700');

  // To restore text-white back to text-slate-900, we should carefully avoid replacing text-white on:
  // - bg-emerald-600 text-white
  // - bg-black text-white
  // - text-white inside buttons or hero sections.
  // We can do this by splitting the file line by line and looking for `className="... text-white ..."`
  let lines = content.split('\n');
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    if (line.includes('text-white')) {
      // If the line or surrounding context strongly implies it should be white, keep it.
      // E.g., it's a button, it's inside bg-emerald-600, bg-black, bg-emerald-950
      if (
        line.includes('bg-emerald-600') ||
        line.includes('bg-black') ||
        line.includes('bg-emerald-950') ||
        line.includes('bg-gradient-to-r') ||
        line.includes('bg-slate-900') ||
        line.includes('text-white text-[10px] font-black uppercase') || // badges
        line.includes('<ShoppingCart className="text-white"') || // specific icon
        line.includes('bg-emerald-900') || // wait, we just replaced it
        (i > 0 && lines[i-1].includes('bg-emerald-950')) ||
        (i > 0 && lines[i-1].includes('bg-black'))
      ) {
        continue;
      }
      
      // If it's a card title, description, or input text, replace with text-slate-800 or text-slate-900
      lines[i] = line.replace(/text-white/g, 'text-slate-900');
    }
  }
  content = lines.join('\n');

  fs.writeFileSync(file, content);
  console.log('Restored cards in ' + file);
});
