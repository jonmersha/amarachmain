const fs = require('fs');
const file = 'src/components/EqubManagement.tsx';
let content = fs.readFileSync(file, 'utf8');

// Add Dices to lucide-react imports if missing
if (!content.includes('Dices')) {
  content = content.replace('Unlock', 'Unlock, Dices');
}

// Add framer-motion imports if missing
if (!content.includes('framer-motion')) {
  content = content.replace("import { cn } from '../lib/utils';", "import { cn } from '../lib/utils';\nimport { motion, AnimatePresence } from 'framer-motion';");
}

const portalCode = `
        {/* AMARACH EQUB DRAWS PORTAL */}
        {selectedEqub.status === 'active' && (
          <div className="bg-white rounded-[40px] border border-slate-200/80 shadow-xl overflow-hidden mb-8">
            <div className="p-8 sm:p-12 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              <div className="space-y-1.5 text-left">
                <span className="inline-flex items-center gap-1 bg-yellow-500/10 text-yellow-700 font-extrabold text-[9px] tracking-wider uppercase px-3 py-1 rounded-full border border-yellow-500/20">
                  <Dices size={10} className="animate-bounce" />
                  Active Equb Portal
                </span>
                <h3 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  Amarach Equb Draws Portal
                </h3>
                <p className="text-slate-500 text-sm font-medium">
                  Manage contributions and run the live randomized lucky draw simulation!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-1 px-4 sm:px-8 py-10">
              
              {/* Control Panel: Column 1 */}
              <div className="lg:col-span-4 p-4 space-y-8 border-b lg:border-b-0 lg:border-r border-slate-100">
                <div className="space-y-3">
                  <p className="text-xs font-black text-slate-400 uppercase tracking-widest text-left">
                    Current Cycle Pot Status
                  </p>
                  <div className="p-6 bg-slate-900 text-white rounded-2xl space-y-2 text-left relative overflow-hidden">
                    <div className="absolute right-3 bottom-1 text-white/5 font-black text-8xl pointer-events-none tracking-tighter shrink-0 select-none">
                      ETB
                    </div>
                    <p className="text-[9px] font-black tracking-widest text-yellow-400 uppercase">
                      {paidCount} / {totalCount} Members Paid
                    </p>
                    <h4 className="text-4xl font-black tracking-tight family-mono text-yellow-400">
                      {(paidCount * selectedEqub.paymentAmount).toLocaleString()} <span className="text-lg font-bold">ETB</span>
                    </h4>
                    <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                      Total pool amount available for the current round draw.
                    </p>
                  </div>
                </div>
              </div>

              {/* Member Avatars & Shuffling Screen: Column 2 */}
              <div className="lg:col-span-5 p-4 flex flex-col justify-between items-stretch bg-slate-50/40 rounded-3xl">
                <div className="space-y-4">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest text-left">
                    Equb Cohort Participation Status
                  </label>
                  <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto pr-2">
                    {sortedMembers.map((p, i) => {
                      const isPaid = currentPaymentRecord.paidMemberIds.includes(p.id);
                      return (
                      <div 
                        key={i}
                        className={\`p-3.5 rounded-2xl border transition-all flex flex-col justify-between text-left gap-2 \${
                          p.isDrawn 
                            ? 'bg-slate-100 border-slate-200 opacity-60' 
                            : isPaid 
                            ? 'bg-white border-slate-200' 
                            : 'bg-amber-50/50 border-amber-200/50'
                        }\`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs uppercase bg-slate-200 text-slate-700">
                            {p.name.substring(0,2)}
                          </span>
                          <div>
                            <p className="text-xs font-extrabold text-slate-950 leading-none truncate max-w-[100px]">
                              {p.name}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                          <span className={\`text-[8.5px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded \${
                            p.isDrawn 
                              ? 'bg-slate-200 text-slate-500' 
                              : isPaid 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                              : 'bg-amber-100 text-amber-800'
                          }\`}>
                            {p.isDrawn ? 'WON' : isPaid ? 'PAID' : 'UNPAID'}
                          </span>
                        </div>
                      </div>
                    )})}
                  </div>
                </div>

                {/* Shuffling Screen Card or Draw Button */}
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col justify-end">
                  <AnimatePresence mode="wait">
                    {isDrawing ? (
                      <motion.div 
                        key="drawing"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-purple-600 p-6 rounded-2xl text-white text-center space-y-3 shadow-lg shadow-purple-600/25"
                      >
                        <RefreshCw size={24} className="animate-spin text-yellow-400 mx-auto" />
                        <p className="text-xs font-black uppercase tracking-widest text-yellow-400">ROLLING LUCKY DRAW REEL...</p>
                        <h3 className="text-3xl font-black uppercase tracking-tight text-yellow-300 animate-pulse">{currentCandidate || '...'}</h3>
                      </motion.div>
                    ) : drawHash && !isDrawing ? (
                      <motion.div 
                        key="result"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        className="bg-emerald-950 border border-emerald-800 p-6 rounded-2xl text-white text-center space-y-4 shadow-lg shadow-emerald-950/20"
                      >
                        <Trophy size={28} className="text-yellow-400 mx-auto animate-bounce" />
                        <div className="space-y-1">
                          <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400">
                            CONGRATULATIONS! CYCLE LUCKY WINNER
                          </p>
                          <h3 className="text-3xl font-black uppercase tracking-tight text-yellow-300">{currentCandidate}</h3>
                        </div>
                        <p className="text-[10px] font-mono text-emerald-500 break-all bg-emerald-900/50 p-2 rounded">
                          Seed: {drawHash}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div key="ready" className="w-full">
                        <button
                          onClick={handleDrawWinner}
                          className="w-full bg-purple-600 hover:bg-purple-700 text-white py-4 text-sm font-black rounded-2xl shadow-xl flex items-center justify-center gap-3 uppercase tracking-wider relative overflow-hidden transition-colors"
                        >
                          <Dices size={18} className="text-yellow-300" />
                          Trigger Lucky Draw Wheel
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* History panel: Column 3 */}
              <div className="lg:col-span-3 p-4 flex flex-col justify-between items-stretch">
                <div className="space-y-4">
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest text-left">
                    Draw Rotation History
                  </label>

                  {selectedEqub.members.filter(m => m.isDrawn).length === 0 ? (
                    <div className="py-12 px-4 rounded-2xl border-2 border-dashed border-slate-200 text-center flex flex-col justify-center items-center justify-start gap-2 h-44">
                      <Calendar size={20} className="text-slate-300" />
                      <p className="text-[11px] font-extrabold text-slate-400 uppercase tracking-tight">
                        No cycles drawn yet
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {selectedEqub.members.filter(m => m.isDrawn).sort((a,b) => (a.drawnRound || 0) - (b.drawnRound || 0)).map((m, idx) => (
                        <div key={idx} className="p-3 bg-white border border-slate-150 rounded-xl flex items-center justify-between text-left">
                          <div className="space-y-0.5">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                              ROUND #{m.drawnRound}
                            </p>
                            <p className="text-xs font-extrabold text-slate-950 truncate max-w-[120px]">
                              {m.name}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
`;

// Insert the portal code right before `<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">`
const insertPoint = '<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">';
if (content.includes(insertPoint)) {
  content = content.replace(insertPoint, portalCode + '\n        ' + insertPoint);
}

// Remove the old modal
const modalStart = '{isDrawing && (';
if (content.includes(modalStart)) {
  const lines = content.split('\n');
  const modalStartLine = lines.findIndex(l => l.includes(modalStart));
  if (modalStartLine !== -1) {
    // Find the end of the modal. The modal ends with `)}` at the same indentation level.
    // We can just find `)}` that matches the block.
    // Looking at EqubManagement.tsx, the modal ends just before `</div>\n    );`
    // Let's just remove lines from modalStartLine until the line before `</div>\n    );`
    let modalEndLine = -1;
    for (let i = modalStartLine + 1; i < lines.length; i++) {
      if (lines[i].includes(')}')) {
        modalEndLine = i;
        break; // Wait, there might be nested `)}`. 
        // The modal is:
        // {isDrawing && (
        //   <div className="fixed inset-0 ...
        // ...
        // )}
      }
    }
    // Alternatively, I can just use string replace for the whole chunk.
    // Let's use regex
  }
}
// Actually, using regex:
content = content.replace(/\{isDrawing && \([\s\S]*?Selecting a winner securely[\s\S]*?<\/Card>\s*<\/div>\s*\)\}/, '');

fs.writeFileSync(file, content);
console.log('Successfully injected portal into EqubManagement.tsx');
