const fs = require('fs');
const file = '/Users/yohannes/Desktop/project/sheger-gebeya/amarach/src/pages/public/Home.tsx';
let content = fs.readFileSync(file, 'utf8');

const startBlockStr = "      {/* Why Choose Us - Bento Grid */}";
const endBlockStr = "      {/* Core Mission Values (Bento Grid Layout) */}";

const startIdx = content.indexOf(startBlockStr);
const endIdx = content.indexOf(endBlockStr);

if (startIdx === -1 || endIdx === -1) {
  console.log("Could not find block boundaries");
  process.exit(1);
}

const blockToMove = content.substring(startIdx, endIdx);

// Remove block from its current location
content = content.substring(0, startIdx) + content.substring(endIdx);

const insertTarget = "      {/* Our Savings Products - ZigZag Layout */}";
const insertIdx = content.indexOf(insertTarget);

if (insertIdx === -1) {
  console.log("Could not find insertion point");
  process.exit(1);
}

// Insert before the target
content = content.substring(0, insertIdx) + blockToMove + content.substring(insertIdx);

fs.writeFileSync(file, content);
console.log("Moved successfully.");
