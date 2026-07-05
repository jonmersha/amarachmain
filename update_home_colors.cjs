const fs = require('fs');

let content = fs.readFileSync('src/pages/public/Home.tsx', 'utf8');

// Replace backgrounds
content = content.replace(/bg-slate-950/g, 'bg-blue-950');
content = content.replace(/bg-slate-900/g, 'bg-brand-primary');
content = content.replace(/bg-slate-800/g, 'bg-blue-900');
content = content.replace(/bg-slate-700/g, 'bg-blue-800');

// Replace gradients
content = content.replace(/from-slate-950/g, 'from-blue-950');
content = content.replace(/via-slate-950/g, 'via-blue-950');
content = content.replace(/to-slate-950/g, 'to-blue-950');

content = content.replace(/from-slate-900/g, 'from-brand-primary');
content = content.replace(/via-slate-900/g, 'via-brand-primary');
content = content.replace(/to-slate-900/g, 'to-brand-primary');

content = content.replace(/from-slate-800/g, 'from-blue-900');
content = content.replace(/via-slate-800/g, 'via-blue-900');
content = content.replace(/to-slate-800/g, 'to-blue-900');

// Replace borders
content = content.replace(/border-slate-800/g, 'border-blue-800');
content = content.replace(/border-slate-700/g, 'border-blue-700');

// Replace accents
content = content.replace(/bg-emerald-500/g, 'bg-brand-secondary');
content = content.replace(/bg-emerald-600/g, 'bg-brand-secondary');
content = content.replace(/bg-indigo-500/g, 'bg-brand-secondary');
content = content.replace(/bg-indigo-600/g, 'bg-brand-secondary');
content = content.replace(/bg-purple-600/g, 'bg-brand-secondary');
content = content.replace(/bg-purple-500/g, 'bg-brand-secondary');
content = content.replace(/bg-teal-500/g, 'bg-brand-secondary');
content = content.replace(/bg-teal-600/g, 'bg-brand-secondary');
content = content.replace(/bg-amber-600/g, 'bg-brand-secondary');

content = content.replace(/text-emerald-500/g, 'text-brand-secondary');
content = content.replace(/text-emerald-600/g, 'text-brand-secondary');
content = content.replace(/text-indigo-500/g, 'text-brand-secondary');
content = content.replace(/text-indigo-600/g, 'text-brand-secondary');

// Hover states
content = content.replace(/hover:bg-slate-800/g, 'hover:bg-blue-900');
content = content.replace(/hover:bg-slate-700/g, 'hover:bg-blue-800');
content = content.replace(/hover:bg-slate-900/g, 'hover:bg-brand-primary');

// Change text-slate-900 to text-blue-950 for better matching
content = content.replace(/text-slate-900/g, 'text-blue-950');

// Button specific color changes
content = content.replace(/bg-black text-white/g, 'bg-brand-secondary text-blue-950');
content = content.replace(/bg-white text-black/g, 'bg-brand-secondary text-blue-950');
content = content.replace(/bg-white text-slate-900/g, 'bg-brand-secondary text-blue-950');
content = content.replace(/bg-white text-blue-950/g, 'bg-brand-secondary text-blue-950');

// Hover states for the changed buttons
content = content.replace(/hover:bg-slate-100/g, 'hover:bg-brand-secondary/90');
content = content.replace(/hover:bg-slate-200/g, 'hover:bg-brand-secondary/90');

fs.writeFileSync('src/pages/public/Home.tsx', content);
console.log('Colors updated successfully in Home.tsx');
