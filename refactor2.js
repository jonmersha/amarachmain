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

    // We look for imports like `import { db } from '../../lib/firebase'`
    // And replace `lib/firebase` with `lib/db`
    // We only replace if the line has `import ` and `{ db }` and `/firebase`
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (line.includes('import') && (line.includes('{ db }') || line.includes('db,')) && line.includes('firebase')) {
            lines[i] = line.replace(/firebase/g, 'db');
            changed = true;
        }
    }

    if (changed) {
        fs.writeFileSync(file, lines.join('\n'), 'utf8');
        changedCount++;
        console.log('Updated db import in:', file);
    }
}

console.log(`Updated ${changedCount} files.`);
