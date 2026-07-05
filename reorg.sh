#!/bin/bash
set -e

echo "Creating directories..."
mkdir -p src/pages/public src/pages/auth src/pages/member src/pages/admin

echo "Moving Public files..."
mv src/pages/PublicWebsite.tsx src/pages/public/ || true
mv src/pages/BlogDetailPage.tsx src/pages/public/ || true

echo "Moving Auth files..."
mv src/pages/LoginPage.tsx src/pages/auth/ || true

echo "Moving Member files..."
mv src/pages/Dashboard.tsx src/pages/member/ || true
mv src/pages/ProfilePage.tsx src/pages/member/ || true
mv src/pages/SavingsPage.tsx src/pages/member/ || true
mv src/pages/LoanApplicationPage.tsx src/pages/member/ || true
mv src/pages/LoanDetailPage.tsx src/pages/member/ || true
mv src/pages/MembershipApplication.tsx src/pages/member/ || true
mv src/pages/ChatAssistant.tsx src/pages/member/ || true

echo "Moving Admin files..."
mv src/pages/AdminPanel.tsx src/pages/admin/ || true
mv src/pages/AnalyticsDashboard.tsx src/pages/admin/ || true
mv src/pages/ManagementPage.tsx src/pages/admin/ || true
mv src/pages/MemberDetailPage.tsx src/pages/admin/ || true
mv src/pages/DatabaseManagement.tsx src/pages/admin/ || true
mv src/pages/UserManagement.tsx src/pages/admin/ || true
mv src/pages/JobManagement.tsx src/pages/admin/ || true
mv src/pages/PartnerManagement.tsx src/pages/admin/ || true
mv src/pages/NewsManagement.tsx src/pages/admin/ || true
mv src/pages/AdManagement.tsx src/pages/admin/ || true
mv src/pages/MarketplaceRequestsManagement.tsx src/pages/admin/ || true
mv src/pages/ContactMessages.tsx src/pages/admin/ || true
mv src/pages/AiChatHistory.tsx src/pages/admin/ || true

echo "Moving Dashboard CMS files to Admin..."
mv src/pages/dashboard/* src/pages/admin/ || true
rmdir src/pages/dashboard || true

echo "Fixing imports in moved files..."
# For files moved from src/pages/ to src/pages/subfolder/, change '../' to '../../' 
# Exceptions: if they imported something from './public/something', it becomes '../public/something'

fix_imports() {
  local file=$1
  # Change ../ to ../../ (for components, lib, etc.)
  sed -i '' "s|from '../|from '../../|g" "$file"
  # Change ./public/ to ../public/
  sed -i '' "s|from './public/|from '../public/|g" "$file"
}

for file in src/pages/public/PublicWebsite.tsx src/pages/public/BlogDetailPage.tsx src/pages/auth/LoginPage.tsx src/pages/member/*.tsx src/pages/admin/*.tsx; do
  if [ -f "$file" ]; then
    # Skip files that were already in dashboard/ because they were already 1 level deep, 
    # except wait: dashboard/ files were moved to admin/, so their depth is the SAME. 
    # BUT I just globbed src/pages/admin/*.tsx so it includes them!
    # Let's filter out the ones that were originally in dashboard/
    filename=$(basename "$file")
    if [[ "$filename" == "AboutPageEditor.tsx" || "$filename" == "HomePageEditor.tsx" || "$filename" == "BlogManagement.tsx" || "$filename" == "NewsUpdates.tsx" ]]; then
      echo "Skipping depth update for $filename (depth hasn't changed)"
      continue
    fi
    fix_imports "$file"
  fi
done

echo "Done moving files and fixing their internal imports."
