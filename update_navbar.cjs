const fs = require('fs');
const file = 'src/components/PublicNavbar.tsx';

let content = fs.readFileSync(file, 'utf8');

// 1. Flatten the products submenu
content = content.replace(
  `    ...(sectionsVisibility.pageProducts !== false ? [{
      name: 'products',
      items: [
        { name: 'loan_products', path: '/products?tab=loans' },
        { name: 'saving_products', path: '/products?tab=savings' },
        { name: 'equb_products', path: '/products?tab=equb' }
      ]
    }] : []),`,
  `    ...(sectionsVisibility.pageProducts !== false ? [
      { name: 'loan_products', path: '/products?tab=loans' },
      { name: 'saving_products', path: '/products?tab=savings' },
      { name: 'equb_products', path: '/products?tab=equb' }
    ] : []),`
);

// 2. Increase menu text size
content = content.replace(
  `"flex items-center gap-1 text-sm font-semibold transition-colors tracking-tight pb-2 pt-2",`,
  `"flex items-center gap-1 text-[15px] font-bold transition-colors tracking-tight pb-2 pt-2",`
);

content = content.replace(
  `"text-sm font-semibold transition-colors tracking-tight",`,
  `"text-[15px] font-bold transition-colors tracking-tight",`
);

// Change the inner dropdown item text size for 'company' dropdown
content = content.replace(
  `className="block px-5 py-2.5 text-sm font-bold text-slate-600 hover:text-brand-primary hover:bg-slate-50 transition-colors"`,
  `className="block px-5 py-2.5 text-[15px] font-bold text-slate-600 hover:text-brand-primary hover:bg-slate-50 transition-colors"`
);

fs.writeFileSync(file, content);
console.log('Navbar updated successfully.');
