import fs from 'fs';
import path from 'path';

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else { 
            if (file.endsWith('.ts') || file.endsWith('.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk('./src');
let changedCount = 0;

for (const file of files) {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;

    // Replace 'firebase/firestore' with relative path to db.ts
    if (content.includes("'firebase/firestore'") || content.includes('"firebase/firestore"')) {
        // Calculate relative path from this file to src/lib/db
        const dir = path.dirname(file);
        let rel = path.relative(dir, './src/lib/db');
        if (!rel.startsWith('.')) rel = './' + rel;
        
        content = content.replace(/['"]firebase\/firestore['"]/g, `'${rel}'`);
        changed = true;
    }

    if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        changedCount++;
        console.log('Updated:', file);
    }
}

console.log(`Updated ${changedCount} files.`);
