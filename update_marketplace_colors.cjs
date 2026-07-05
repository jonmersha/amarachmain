const fs = require('fs');
const path = require('path');

const files = [
  'src/pages/public/MarketplacePage.tsx',
  'src/pages/public/MarketplaceProductsPage.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // General theme updates
  content = content.replace(/brand-primary/g, 'emerald-600');
  content = content.replace(/blue-100/g, 'emerald-100');
  content = content.replace(/blue-500/g, 'emerald-500');
  content = content.replace(/blue-300/g, 'emerald-300');
  content = content.replace(/blue-50/g, 'emerald-50');
  content = content.replace(/blue-900/g, 'emerald-900');
  content = content.replace(/blue-100/g, 'emerald-100');
  content = content.replace(/blue-950/g, 'emerald-950');

  // Replace indigo (which might be another accent) with emerald or black
  content = content.replace(/indigo-600/g, 'emerald-600');
  content = content.replace(/indigo-500/g, 'emerald-500');

  // Update hover states
  content = content.replace(/hover:bg-brand-primary-dark/g, 'hover:bg-emerald-700');

  fs.writeFileSync(file, content);
  console.log('Updated ' + file);
});
