const fs = require('fs');

const file = 'src/pages/MembershipApplication.tsx';
let code = fs.readFileSync(file, 'utf8');

// Define the exact label texts of the fields that should be mandatory
const mandatoryLabels = [
  "Full Name (including grandfather's name) / ሙሉ ስም (ከአያት ስም ጋር)",
  "Gender / ጾታ",
  "Birth Date / የልደት ቀን",
  "Marital Status / የጋብቻ ሁኔታ",
  "Email Address / ኢሜይል",
  "Phone Number / ስልክ ቁጥር",
  "Sub-city / ክፍለ ከተማ",
  "Woreda / ወረዳ",
  "Kebele / ቀበሌ",
  "House Number / የቤት ቁጥር",
  "Profession Type / የሙያ ዓይነት",
  "Number of Shares / የእጣ ብዛት",
  "Estimated Monthly Income (ETB) / የወር ገቢ በብር",
  "Guaranteed Monthly Savings (ETB) / በየወሩ ለመቆጠብ ቃል የሚገቡት መጠን በብር",
  "Emergency Contact Full Name / የድንገተኛ ጊዜ ተጠሪ ሙሉ ስም",
  "Emergency Phone Number / የድንገተኛ ጊዜ ተጠሪ ስልክ ቁጥር",
  "Heir Full Name / የህጋዊ ወራሽ ሙሉ ስም",
  "Area Name / የሰፈር ስም",
  "Name / ስም", // for Guarantors
  "Phone / ስልክ",
  "Relationship / ዝምድና"
];

for (const labelText of mandatoryLabels) {
  // Add the * span to the label if it doesn't already have one
  const regex = new RegExp(`(<label[^>]*>\\s*${labelText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})\\s*(</label>)`, 'g');
  code = code.replace(regex, `$1 <span className="text-red-500 ml-1">*</span>$2`);
}

// We should also ensure `required` is added to the inputs that correspond to these.
// Since that's harder with regex, the * visual cue is the primary requirement "stred and red colored".
// Let's also update the email and phone inputs to handle the highlight logic when duplicateField is set.

code = code.replace(
  /className="w-full pl-10 pr-4 py-2\.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"\s*\n\s*placeholder="email@example.com"/,
  'className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all ${duplicateField === \'email\' ? \'border-red-500 bg-red-50 ring-2 ring-red-500/20 text-red-900\' : \'border-slate-200 focus:ring-2 focus:ring-blue-500\'}`}\n                  placeholder="email@example.com"'
);

code = code.replace(
  /className="w-full pl-10 pr-4 py-2\.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none transition-all"\s*\n\s*placeholder="\+251 \.\.\."/,
  'className={`w-full pl-10 pr-4 py-2.5 rounded-xl border outline-none transition-all ${duplicateField === \'phone\' ? \'border-red-500 bg-red-50 ring-2 ring-red-500/20 text-red-900\' : \'border-slate-200 focus:ring-2 focus:ring-blue-500\'}`}\n                  placeholder="+251 ..."'
);

fs.writeFileSync(file, code);
console.log("Done");
