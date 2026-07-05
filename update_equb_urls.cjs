const fs = require('fs');
const path = require('path');

const targetFiles = [
  'src/components/EqubManagement.tsx',
  'src/components/PublicEqubList.tsx',
  'src/pages/Dashboard.tsx',
  'src/pages/public/EqubJoinPage.tsx'
];

for (const file of targetFiles) {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf8');
    const newContent = content.replace(/\$\{import\.meta\.env\.VITE_API_URL \|\| ''\}\/api\/equbs/g, '${import.meta.env.VITE_EQUB_API_URL || import.meta.env.VITE_API_URL || \'\'}/api/equbs');
    if (content !== newContent) {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`Updated ${file}`);
    } else {
      console.log(`No changes made to ${file}`);
    }
  } else {
    console.log(`File not found: ${file}`);
  }
}
