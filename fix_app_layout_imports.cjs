const fs = require('fs');

function updateImports(filePath) {
  let code = fs.readFileSync(filePath, 'utf8');
  
  // Public
  code = code.replace(/from '\.\/pages\/PublicWebsite'/g, "from './pages/public/PublicWebsite'");
  code = code.replace(/from '\.\/pages\/BlogDetailPage'/g, "from './pages/public/BlogDetailPage'");
  code = code.replace(/from '\.\.\/pages\/PublicWebsite'/g, "from '../pages/public/PublicWebsite'");
  code = code.replace(/from '\.\.\/pages\/BlogDetailPage'/g, "from '../pages/public/BlogDetailPage'");

  // Auth
  code = code.replace(/from '\.\/pages\/LoginPage'/g, "from './pages/auth/LoginPage'");
  code = code.replace(/from '\.\.\/pages\/LoginPage'/g, "from '../pages/auth/LoginPage'");

  // Member
  const memberPages = ['Dashboard', 'ProfilePage', 'SavingsPage', 'LoanApplicationPage', 'LoanDetailPage', 'MembershipApplication', 'ChatAssistant'];
  for (const p of memberPages) {
    code = code.replace(new RegExp(`from '\\.\\/pages\\/${p}'`, 'g'), `from './pages/member/${p}'`);
    code = code.replace(new RegExp(`from '\\.\\.\\/pages\\/${p}'`, 'g'), `from '../pages/member/${p}'`);
  }

  // Admin
  const adminPages = ['AdminPanel', 'AnalyticsDashboard', 'ManagementPage', 'MemberDetailPage', 'DatabaseManagement', 'UserManagement', 'JobManagement', 'PartnerManagement', 'NewsManagement', 'AdManagement', 'MarketplaceRequestsManagement', 'ContactMessages', 'AiChatHistory'];
  for (const p of adminPages) {
    code = code.replace(new RegExp(`from '\\.\\/pages\\/${p}'`, 'g'), `from './pages/admin/${p}'`);
    code = code.replace(new RegExp(`from '\\.\\.\\/pages\\/${p}'`, 'g'), `from '../pages/admin/${p}'`);
  }

  // Dashboard -> Admin
  const dashPages = ['HomePageEditor', 'AboutPageEditor', 'BlogManagement', 'NewsUpdates'];
  for (const p of dashPages) {
    code = code.replace(new RegExp(`from '\\.\\/pages\\/dashboard\\/${p}'`, 'g'), `from './pages/admin/${p}'`);
    code = code.replace(new RegExp(`from '\\.\\.\\/pages\\/dashboard\\/${p}'`, 'g'), `from '../pages/admin/${p}'`);
  }

  fs.writeFileSync(filePath, code);
  console.log(`Updated imports in ${filePath}`);
}

updateImports('src/App.tsx');
updateImports('src/components/Layout.tsx');

