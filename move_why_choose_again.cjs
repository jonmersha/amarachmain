const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

const whyChooseRegex = /(\s*\{\/\* Why Choose Us - Bento Grid \*\/\}[\s\S]*?\{\/\* Horizontal scroll container \*\/\}[\s\S]*?<\/section>\s*\n\s*\}\))/s;

let match = content.match(whyChooseRegex);
if (!match) {
  console.log("Could not find Why Choose Us block");
  process.exit(1);
}

const whyChooseBlock = match[1];

// Remove it from its current location
content = content.replace(whyChooseRegex, '');

// Insert it before Our Savings Products
const insertRegex = /(\s*\{\/\* Our Savings Products - ZigZag Layout \*\/\}[\s\S]*?<section className="py-24 sm:py-32 bg-slate-50 border-t border-slate-200">)/s;
content = content.replace(insertRegex, `\n${whyChooseBlock}\n$1`);

fs.writeFileSync(file, content);
console.log('Moved Why Choose section successfully again.');
