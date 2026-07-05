const fs = require('fs');
const file = 'src/pages/public/Products.tsx';
let content = fs.readFileSync(file, 'utf8');

const lines = content.split('\n');

// Find start and end of state block
const stateStart = lines.findIndex(l => l.includes('// INTERACTIVE EQUB DRAW SIMULATOR STATE'));
const stateEnd = lines.findIndex((l, i) => i > stateStart && l.includes('return ('));

// Find start and end of UI block
const uiStart = lines.findIndex(l => l.includes('{/* INTERACTIVE LUCKY DRAW PLAYGROUND SECTION */}'));
const uiEnd = lines.findIndex((l, i) => i > uiStart && l.includes('</motion.div>'));

if (stateStart !== -1 && uiStart !== -1) {
  // We need to carefully remove the UI block first so indices don't shift
  // Wait, UI block ends at </motion.div> which closes the equb-section wrapper. We need to keep the wrapper.
  // Let's just remove the UI section lines directly.
  
  const beforeUI = lines.slice(0, uiStart);
  // Look for the `</motion.div>` that corresponds to `key="equb-section"`.
  // Actually, there's `</AnimatePresence>` at line 760. 
  // Let's just slice from uiStart up to the line containing `</motion.div>` for the equb-section.
  // The line `</motion.div>` is at index 757.
  const afterUI = lines.slice(uiEnd); // includes </motion.div>

  let newLines = [...beforeUI, ...afterUI];

  // Now find state block in newLines
  const newStateStart = newLines.findIndex(l => l.includes('// INTERACTIVE EQUB DRAW SIMULATOR STATE'));
  const newStateEnd = newLines.findIndex((l, i) => i > newStateStart && l.includes('return ('));
  
  const beforeState = newLines.slice(0, newStateStart);
  const afterState = newLines.slice(newStateEnd);

  fs.writeFileSync(file, [...beforeState, ...afterState].join('\n'));
  console.log('Successfully removed playground from Products.tsx');
} else {
  console.log('Could not find markers');
}
