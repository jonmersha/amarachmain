const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('const FadeInScroll')) {
  content = content.replace(
    'export const Home = () => {',
    `const FadeInScroll = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-50px" }}
    transition={{ duration: 0.6, ease: "easeOut" }}
    className={className}
  >
    {children}
  </motion.div>
);

export const Home = () => {`
  );
}

content = content.replace(
  /<div className="(max-w-7xl mx-auto px-6[^"]*)"([^>]*)>([\s\S]*?)<\/div>(\s*)<\/section>/g,
  '<FadeInScroll className="$1"$2>$3</FadeInScroll>$4</section>'
);

fs.writeFileSync(file, content);
console.log('Done replacing FadeInScroll in Home.tsx');
