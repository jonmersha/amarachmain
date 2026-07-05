const fs = require('fs');

let content = fs.readFileSync('src/pages/public/Home.tsx', 'utf8');

content = content.replace(/className="bg-brand-secondary text-blue-950 hover:bg-blue-900/g, 'className="bg-brand-secondary text-blue-950 hover:bg-brand-secondary/80');

fs.writeFileSync('src/pages/public/Home.tsx', content);
console.log('Fixed hover colors');
