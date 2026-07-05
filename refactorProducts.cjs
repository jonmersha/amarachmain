const fs = require('fs');
let content = fs.readFileSync('src/pages/public/Products.tsx', 'utf8');

const replacements = [
  [
    /{language === 'am' \? 'ወለድ' : \(language === 'om' \? 'Dhala' : 'Interest'\)}/g,
    "{t('interest_label')}"
  ],
  [
    /{language === 'am' \? 'ወለድ' : \(language === 'om' \? 'Kaffaltii' : 'Return Rate'\)}/g,
    "{t('return_rate_label')}"
  ],
  [
    /{language === 'am' \? 'ተጨማሪ ጥቅሞች እና መግለጫዎች' : \(language === 'om' \? 'Gosa qulqullinaa' : 'Account Privileges & Specs'\)}/g,
    "{t('saving_benefits_label')}"
  ],
  [
    /{language === 'am' \? 'አባላዊ የዕጣ ቁጠባ' : 'Peer-Rotating Pool'}/g,
    "{t('peer_rotating_pool')}"
  ],
  [
    /{language === 'am' \? 'እጣ ማውጫ እንዴት ይሰራል\?' : 'How the Lucky Draw Works'}/g,
    "{t('equb_how_it_works')}"
  ],
  [
    /{language === 'am'[\s\n]*\? 'እያንዳንዱ አባል በእኩል የጊዜ ልዩነት \(በቀን፣ በሳምንት ወይም በወር\) ድምርContribution ያስቀምጣል። በየዙሩ እጣ ይወጣል ፤ እድለኛ የሆነው አባል ምንም አይነት ወለድ ሳይታሰብበት ሙሉውን የእቁብ pot ይወስዳል!'[\s\n]*: 'Every participant contributes a fixed amount at standard intervals \(daily, weekly, or monthly\)\. A transparent lucky draw picks a winner for that cycle, who receives the entire pooled pot with zero interest or administrative deductions!'}/gm,
    "{t('equb_how_desc')}"
  ],
  [
    /{language === 'am' \? 'የብድር ቅድመ-ማሟያ' : 'Credit Pre-Qualification'}/g,
    "{t('equb_pre_qual')}"
  ],
  [
    /{language === 'am'[\s\n]*\? 'እቁብ ላይ የሚሳተፉ አባላት ከተራቸው ቀድመው የአጭር ጊዜ ብድር ለማግኘት የቁጠባ ታሪካቸውን በቅድሚያ መጠቀም ይችላሉ።'[\s\n]*: 'Subscribers can use their formal contribution history to fast-track matching short-term personal credit lines\.'}/gm,
    "{t('equb_pre_qual_desc')}"
  ],
  [
    /{language === 'am' \? 'ተጨማሪ ጥቅሞች' : 'Exclusive Benefits'}/g,
    "{t('exclusive_benefits')}"
  ],
  [
    /{language === 'am' \? 'የእርስዎ እቁቦች' : 'Your Equb Hub'}/g,
    "{t('equb_hub_title')}"
  ],
  [
    /{language === 'am' \? 'አዲስ እቁብ ይፍጠሩ እና ያሉዎትን ያስተዳድሩ።' : 'Create new Equbs and manage your active pools directly from here\.'}/g,
    "{t('equb_hub_desc')}"
  ],
  [
    /{language === 'am' \? 'የራስዎን እቁብ አሁኑኑ ይፍጠሩ!' : 'Ready to Start Your Own Equb\?'}/g,
    "{t('start_own_equb')}"
  ],
  [
    /{language === 'am'[\s\n]*\? 'በቀላሉ ቡድን ይፍጠሩ፣ አባላትን በአገናኝ ይጋብዙ እና እቁብዎን በዲጂታል መንገድ በነጻ ያስተዳድሩ።'[\s\n]*: 'Create your pool, invite friends or colleagues via link, and manage your rotating savings digitally for free\.'}/gm,
    "{t('start_own_equb_desc')}"
  ],
  [
    /{language === 'am' \? 'እቁብ ለመፍጠር ይግቡ' : 'Login to Create Equb'}/g,
    "{t('login_create_equb')}"
  ]
];

for (const [regex, replacement] of replacements) {
  content = content.replace(regex, replacement);
}

fs.writeFileSync('src/pages/public/Products.tsx', content);
console.log('Products refactored');
