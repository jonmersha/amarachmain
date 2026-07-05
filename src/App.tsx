/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, createContext, useContext } from 'react';
import { auth } from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser, signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { getDoc, setDoc, queryDocs } from './lib/api';
import { Timestamp } from './lib/db';
import { Loader2, WifiOff } from 'lucide-react';
import { UserProfile } from './types';
import { Layout } from './components/Layout';
import { PublicWebsite } from './pages/public/PublicWebsite';
import { Home } from './pages/public/Home';
import { Products } from './pages/public/Products';
import { About } from './pages/public/About';
import { BlogIndex } from './pages/public/BlogIndex';
import { FaqPage } from './pages/public/FaqPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/auth/LoginPage';
import { BlogDetailPage } from './pages/public/BlogDetailPage';
import { PWAPrompt } from './components/PWAPrompt';
import { Routes, Route, useNavigate, useParams, Navigate } from 'react-router-dom';
import { EqubJoinPage } from './pages/public/EqubJoinPage';

// --- Context ---

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  isBlogger: boolean;
  isMember: boolean;
  role: string;
}

export type Language = 'en' | 'am' | 'om';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  tEn: (key: string) => string;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  isAdmin: false,
  isStaff: false,
  isMember: false,
});

const LanguageContext = createContext<LanguageContextType>({
  language: 'am',
  setLanguage: () => {},
  t: (key) => key,
  tEn: (key) => key,
});

export const useAuth = () => useContext(AuthContext);
export const useLanguage = () => useContext(LanguageContext);

import { NewsPage } from './pages/public/NewsPage';
import { NewsDetailPage } from './pages/public/NewsDetailPage';
import { CareersPage } from './pages/public/CareersPage';
import { JobDetailsPage } from './pages/public/JobDetailsPage';
import { LegalPage } from './pages/public/LegalPage';
import { ProductDetailsPage } from './pages/public/ProductDetailsPage';
import { MarketplacePage } from './pages/public/MarketplacePage';
import { MarketplaceProductsPage } from './pages/public/MarketplaceProductsPage';
import { ProfilePage } from './pages/member/ProfilePage';
import { MembershipApplication } from './pages/member/MembershipApplication';
import { PageTracker } from './components/PageTracker';
import { MobileAppLayout } from './pages/mobile/MobileAppLayout';
import { MobileMarketplace } from './pages/mobile/MobileMarketplace';
import { MobilePortals } from './pages/mobile/MobilePortals';
import { MobileChat } from './pages/mobile/MobileChat';
import { MobileInfo } from './pages/mobile/MobileInfo';

const TRANSLATIONS: Record<Language, Record<string, string>> = {
  en: {
    home: 'Home',
    about: 'About',
    company: 'Company',
    updates: 'Updates',
    products: 'Product and service',
    loan_products: 'Loan Products',
    saving_products: 'Saving Products',
    equb_products: 'Amarach Equb',
    marketplace: 'Marketplace',
    blog: 'Blog',
    news: 'News',
    careers: 'Careers',
    join_now: 'Join Now',
    dashboard: 'Dashboard',
    logout: 'Logout',
    ai_assistant: 'AI Assistant',
    apply_membership: 'Apply for Membership',
    ask_placeholder: 'Ask about loans, savings, or membership...',
    welcome_msg: 'Hello! I am your Amarach SACCO assistant. How can I help you today?',
    mission: 'Mission',
    vision: 'Vision',
    our_mission: 'To empower our community through accessible, innovative, and transparent financial services that foster sustainable growth and prosperity.',
    our_vision: 'To be the leading digital-first SACCO in the region, recognized for excellence in member service and financial empowerment.',
    why_choose_us: 'Why Choose Amarach?',
    why_choose_us_desc: 'We combine community-driven values with world-class technology to provide you with the best financial experience.',
    secure_regulated: 'Secure & Regulated',
    secure_regulated_desc: 'Your deposits are fully insured and managed under strict regulatory oversight.',
    community_driven: 'Community Driven',
    community_driven_desc: 'Owned by members, for members. Every decision we make is for your benefit.',
    fast_approvals: 'Amarach Equb Draws',
    fast_approvals_desc: 'Contribute together, draw rotating capital with zero interest, and boost your credit score directly.',
    support_247: '24/7 Support',
    support_247_desc: 'Our dedicated staff are always here to help.',
    our_products: 'Our Financial Products',
    products_desc: 'Tailored solutions designed to meet your unique financial needs and help you achieve your goals.',
    get_started: 'How to Get Started',
    get_started_desc: 'Choose the level of engagement that fits your needs.',
    join_community: '1. Join the Community',
    join_community_desc: 'Subscribe to our updates, announcements, and general financial information. Perfect for staying informed about SACCO news and events.',
    full_membership: '2. Full Membership',
    full_membership_desc: 'A formal registration process for those ready to access full financial services, including loans and savings accounts.',
    our_story: 'Our Story',
    building_digital: 'Building a Digital-First Community.',
    members: 'Members',
    interest: 'Interest',
    support: 'Support',
    digital: 'Digital',
    success_stories: 'Member Success Stories',
    success_stories_desc: 'Hear from our community members who have transformed their financial futures with Amarach SACCO.',
    financial_solutions: 'Comprehensive Financial Solutions',
    financial_solutions_desc: 'We provide a robust suite of financial services designed to secure your future. From flexible personal and business credit options with competitive interest rates to high-yield savings plans that grow your capital, our mission is to provide you with the tools you need to achieve financial independence and long-term stability.',
    financial_literacy: 'Financial Literacy',
    financial_literacy_desc: 'Expert advice to help you manage your money better.',
    view_all: 'View All Articles',
    read_more: 'Read More',
    regulated_trusted: 'Regulated & Trusted By',
    hero_title_1: 'Financial Freedom Starts Here',
    hero_subtitle_1: 'Empowering our community through accessible, innovative, and transparent financial services.',
    hero_cta_1: 'Join Amarach Today',
    hero_badge_1: 'Trusted by 10,000+ Members',
    hero_title_2: 'Save Smart, Borrow Better',
    hero_subtitle_2: 'Experience a modern, digital-first approach to community banking and financial growth.',
    hero_cta_2: 'Explore Our Products',
    hero_badge_2: 'Low Interest Rates',
    hero_title_3: 'Your Future, Our Priority',
    hero_subtitle_3: 'We combine traditional community values with modern technology to serve you better.',
    hero_cta_3: 'Apply for Membership',
    hero_badge_3: '24/7 Support',
    contact_us: 'Contact Us',
    regulatory_info: 'Regulatory & Licensing',
    license_details: 'Amarach SACCO is fully registered and licensed by the Federal Cooperative Agency of Ethiopia. We operate under strict financial regulations to ensure the safety and security of our members\' assets.',
    license_no: 'License No: SACCO/ETH/2024-001',
    board_of_directors: 'Board of Directors',
    organizational_structure: 'Organizational Structure',
    org_desc: 'Our governance model is designed for transparency, accountability, and member-focused leadership.',
    core_values: 'Our Core Values',
    integrity: 'Integrity',
    integrity_desc: 'We uphold the highest ethical standards in all our financial dealings.',
    innovation: 'Innovation',
    innovation_desc: 'Leveraging technology to simplify and enhance financial services.',
    excellence: 'Excellence',
    excellence_desc: 'Committing to the highest quality in service and operational efficiency.',
    our_history: 'Our Journey',
    history_desc: 'Founded in 2024, Amarach SACCO was born from a vision to modernize traditional saving and credit cooperatives through digital transformation.',
    governance: 'Governance',
    leadership: 'Our Leadership',
    legal: 'Legal',
    privacy_policy: 'Privacy Policy',
    terms_of_service: 'Terms of Service',
    cookie_policy: 'Cookie Policy',
    newsletter: 'Newsletter',
    newsletter_desc: 'Get the latest financial tips and updates.',
    all_rights_reserved: 'All rights reserved.',
    footer_desc: 'Empowering communities through innovative digital financial solutions.',
    back_to_blog: 'Back to Blog',
    share_article: 'Share Article',
    ready_to_start: 'Ready to start your financial journey?',
    ready_to_start_desc: 'Join Amarach SACCO today and take control of your future.',
    get_started_now: 'Get Started Now',
    blog_title_1: '5 Tips for Smarter Savings',
    blog_excerpt_1: 'Learn how to optimize your monthly budget and grow your wealth faster with these simple steps.',
    blog_title_2: 'Understanding SACCO Benefits',
    blog_excerpt_2: 'Why joining a SACCO might be the best financial decision you make this year.',
    blog_title_3: 'Planning for Retirement',
    blog_excerpt_3: 'It\'s never too early to start. Discover our long-term fixed deposit options.',
    cat_financial_literacy: 'Financial Literacy',
    cat_community: 'Community',
    cat_planning: 'Planning',
    testi_role_1: 'Small Business Owner',
    testi_quote_1: 'The business loan I received helped me expand my shop. The process was incredibly fast and professional.',
    testi_role_2: 'Teacher',
    testi_quote_2: 'I love the high-interest savings account. It\'s so easy to manage everything from my phone. Truly a modern SACCO.',
    testi_role_3: 'Freelancer',
    testi_quote_3: 'The support team is a game changer. I get answers to my questions instantly, even late at night.',
    interest_rate: 'Interest Rate',
    max_duration: 'Max Duration',
    months: 'Months',
    apr: 'APR',
    service_charge: 'Service Charge',
    features_requirements: 'Features & Requirements',
    faq_title: 'Frequently Asked Questions',
    faq_subtitle: 'Everything you need to know about Amarach SACCO services and membership.',
    faq_q1: 'How do I join the SACCO?',
    faq_a1: 'You can join by signing in with your Google account on our website and applying for membership from your dashboard. Our team will review your application within 24 hours.',
    faq_q2: 'What are the interest rates for loans?',
    faq_a2: 'We offer competitive interest rates starting from 8% APR, depending on the loan product and your member status.',
    faq_q3: 'Is my money safe?',
    faq_a3: 'Yes, Amarach SACCO is fully regulated and your deposits are insured. we use world-class security to protect your data and funds.',
    faq_q4: 'Can I save regularly?',
    faq_a4: 'Absolutely! We have various savings plans, including fixed deposits and flexible daily savings, tailored to your goals.',
    leadership_title: 'Our Leadership',
    leadership_subtitle: 'Experienced professionals dedicated to your financial well-being.',
    contact_header: 'Get in Touch',
    contact_subheader: 'Have a question? We would love to hear from you. Send us a message and our team will respond as soon as possible.',
    send_message: 'Send Message',
    name: 'Name',
    email: 'Email',
    subject: 'Subject',
    message: 'Message',
    office_address: 'Main Office',
    address_detail: 'Amarach Tower, 4th Floor, Addis Ababa, Ethiopia',
    phone_number: 'Phone Number',
    email_address: 'Email Address',
    working_hours: 'Working Hours',
    working_hours_detail: 'Mon - Sat: 8:00 AM - 6:00 PM',
    quick_links: 'Quick Links',
    loan_product_1_name: 'Personal Loan',
    loan_product_1_desc: 'Flexible loans for your personal needs with competitive rates.',
    loan_product_2_name: 'Business Growth Loan',
    loan_product_2_desc: 'Empower your business with our specialized credit solutions.',
    loan_product_3_name: 'Emergency Loan',
    loan_product_3_desc: 'Quick access to funds when you need them most.',
    'Personal Loan': 'Personal Loan',
    'Business Growth Loan': 'Business Growth Loan',
    'Emergency Loan': 'Emergency Loan',
    prompt_loan_products: 'What loan products do you offer?',
    prompt_how_to_join: 'How do I become a member?',
    regular_savings: 'Regular Savings',
    fixed_time_savings: 'Fixed Time Savings',
    regular_savings_rate: '7%',
    fixed_time_savings_rate: '12% - 15%',
    prompt_interest_rates: 'What are your interest rates?',
    discussion: 'Discussion',
    reply: 'Reply',
    reply_to: 'Reply to',
    post: 'Post',
    post_comment: 'Post Comment',
    leave_comment: 'Leave a comment',
    thoughts_placeholder: 'What are your thoughts?',
    cancel: 'Cancel',
    login_to_participate: 'You must be logged in to participate in the discussion.',
    no_comments: 'No comments yet. Be the first to start the conversation!',
    just_now: 'Just now',
    confirm_delete_comment: 'Are you sure you want to delete this comment?',
    faq: 'FAQ',
    learn_more: 'Learn More',
    apply_now: 'Apply Now',
    rating_desc: '4.9/5 User Rating',
    start_journey: 'Start Your Journey',
    explore_loans: 'Explore Loans',
    download_app: 'Download App',
    modern_banking: 'Modern Banking',
    trusted_partner: 'Trusted Financial Partner',
    community_growth: 'Community Growth',
    enter_dashboard: 'Enter Dashboard',
    sync_products: 'Synchronizing latest financial products...',
    trusted_by_industry: 'Trusted by Industry Leaders & Regulatory Bodies',
    satisfaction: 'Satisfaction',
    years_exp: 'Years Exp',
    capital_label: 'Capital',
    impact_numbers: 'Our impact in numbers',
    start_saving: 'Start Saving',
    savings_plans: 'Savings Plans',
    insured_deposits: 'Insured Deposits',
    daily_dividends: 'Daily Dividends',
    grow_wealth: 'Grow Your Wealth',
    grow_wealth_desc: 'Our high-yield savings plans are designed for the modern investor. Secure, transparent, and built for your future.',
    recommended: 'Recommended',
    news_updates: 'News & Updates',
    event_invitations: 'Event Invitations',
    financial_tips_list: 'Financial Tips',
    apply_loans: 'Apply for Loans',
    high_interest_savings_list: 'High-Interest Savings',
    voting_rights: 'Voting Rights',
    message_sent_success: 'Your message has been sent successfully!',
    message_sent_error: 'Failed to send message. Please try again later.',
    please_fill_all_fields: 'Please fill in all required fields.',
    sending: 'Sending...',
    name_placeholder: 'Your Full Name',
    email_placeholder: 'your@email.com',
    subject_placeholder: 'How can we help?',
    message_placeholder: 'Tell us more about your inquiry...',
    built_on_trust: 'Built on Trust, Scaled for Growth.',
    learn_more_nav: 'Learn More',
    apply_now_btn: 'Apply Now',
    user_rating: 'User Rating',
    download_app_btn: 'Download App',
    community_growth_badge: 'Community Growth',
    modern_banking_badge: 'Modern Banking',
    trusted_partner_badge: 'Trusted Financial Partner',
    login_slogan: 'Your digital partner for financial growth',
    continue_with_google: 'Continue with Google',
    secure_auth_desc: 'Secure, encrypted authentication',
    reading_now: 'reading now',
    post_not_found: 'Post not found',
    go_back: 'Go Back',
    gallery_media: 'Gallery & Media',
    references_links: 'References & Links',
    copy_link: 'Copy Link',
    share: 'Share',
    welcome_back: 'Welcome back',
    accounts_today_desc: 'Here\'s what\'s happening with your accounts today.',
    statement: 'Statement',
    quick_deposit: 'Quick Deposit',
    unlock_full_services: 'Unlock Full Financial Services',
    unlock_full_services_desc: 'Thank For Joining. Apply for full SACCO membership to access loans, high-interest savings, and more.',
    total_savings: 'Total Savings',
    active_loans_label: 'Active Loans',
    membership_status_label: 'Membership Status',
    recent_transactions: 'Recent Transactions',
    savings_goals: 'Savings Goals',
    view_all_btn: 'View All',
    manage_btn: 'Manage',
    etb: 'ETB',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    active: 'Active',
    None: 'None',
    advanced_analytics: 'Advanced Analytics',
    operational_insights: 'Operational insights and user activity monitoring.',
    total_users: 'Total Users',
    active_now: 'Active Now',
    total_loans_capital: 'Total Loans Capital',
    membership_distribution: 'Membership Distribution',
    loan_status_overview: 'Loan Status Overview',
    regional_impact: 'Regional Impact',
    others_region: 'Others',
    geographic_insights: 'Geographic Insights',
    recent_user_activity: 'Recent User Activity',
    last_login: 'Last Login',
    customers_reached: 'Users Reached',
    loans_financed: 'Loans Financed',
    active_members: 'Active Members',
    fast_approvals_desc_title: 'Transparent Rotating P2P Equb Pools',
    secure_banking: 'Guaranteed Social Trust',
    secure_banking_desc: 'Every equb lottery cycle is fully automated, ledger-audited, and regulated by cooperative compliance.',
    testimonials_home_title: 'Trusted by Thousands of Members',
    view_all_stories: 'View All Success Stories',
    financial_future_ready: 'Ready for Your Financial Future?',
    mobile_banking: 'Modern Mobile Banking',
    mobile_banking_desc: 'Manage your accounts, transfer funds, and pay bills on the go.',
    instant_loans: 'Digital Instant Loans',
    instant_loans_desc: 'Access credit limits based on your savings history instantly.',
    smart_savings: 'Smart Savings Vaults',
    smart_savings_desc: 'High-yield goal-based savings with compound interest benefits.',
    safety_first: 'Safety & Compliance',
    safety_first_desc: 'Fully regulated by federal cooperative agencies for total peace of mind.',
    equb_join_back_home: 'Back to Home',
    equb_invited: 'You\'ve been invited!',
    equb_join_subtitle: 'Join "{equbName}" and start saving together.',
    equb_contribution: 'Contribution',
    equb_start_date: 'Start Date',
    equb_members_count: 'Members',
    equb_started_warning: 'This Equb has already started and cannot accept new members.',
    equb_full_warning: 'This Equb is full.',
    equb_login_to_join: 'Login to Join',
    equb_login_warning: 'You must be an authenticated member of Amarach to participate in Equbs.',
    equb_join_btn: 'Join Equb Securely',
    equb_join_disclaimer: 'By joining, you agree to the contribution schedule. You must complete KYC before participating in the draw.',
    equb_no_active_found: 'No Active Equbs Found',
    equb_no_active_desc: 'There are no public Equbs available to join right now. Be the first to create one!',
    equb_digital_badge: 'Digital Equb',
    equb_active_title: 'Active Equbs',
    equb_active_subtitle: 'Discover and join active savings pools.',
    equb_recruiting: 'Recruiting',
    equb_in_progress: 'In Progress',
    equb_capacity: 'Capacity',
    equb_round_warning: 'Currently in round {round}. No longer accepting new members.',
    equb_full_soon_warning: 'This Equb is full and will start soon.',
    equb_already_joined: 'Already Joined / Manage',
    equb_join_this: 'Join This Equb',
    equb_closed_new: 'Closed to new members',
    equb_active_equbs_card: 'Active Equbs',
    equb_view_equbs: 'View Equbs',
    equb_your_active_equbs: 'Your Active Equbs',
    equb_track_status: 'Track the status of your joined Equb pools.',
    equb_explore_more: 'Explore More Equbs',
    equb_shares: 'Share(s)',
    products_equb_title: 'Amarach Digital Equb',
    products_savings_title: 'Secure Savings Methods',
    return_rate_label: 'Interest Rate',
    products_loans_title: 'Available Loan Options',
    interest_label: 'Interest',
    equb_how_it_works: 'How It Works',
    equb_how_desc: 'Every participant contributes a set amount per cycle. A transparent draw selects the winner, who takes the entire pool without any interest!',
    equb_pre_qual: 'Pre-Qualification',
    equb_pre_qual_desc: 'Build a strong savings history to quickly qualify for our other fast short-term loans.',
    exclusive_benefits: 'Exclusive Benefits',
    equb_hub_title: 'Your Equb Hub',
    equb_hub_desc: 'Create new pools or manage your existing ones right from your dashboard.',
    start_own_equb: 'Ready to start your own?',
    start_own_equb_desc: 'Form a group, invite friends via link, and easily manage collections for free.',
    login_create_equb: 'Login to Create Equb',
    peer_rotating_pool: 'Peer Rotating Pool',
    saving_benefits_label: 'Savings Benefits',
    daily_equb: 'Daily Traders Equb',
    daily_equb_cycle: 'Daily',
    daily_equb_desc: 'Designed for small businesses, members save daily and exchange via a rotating draw.',
    daily_equb_benefits: 'Zero interest loans and simple process.',
    premium_equb: 'Home & Auto Equb',
    premium_equb_cycle: 'Monthly',
    premium_equb_desc: 'Helps you accumulate down payments for major assets like houses or cars.',
    premium_equb_benefits: 'Directly linked to home and auto purchases.',
    social_equb: 'Education & Social Equb',
    social_equb_cycle: 'Weekly',
    social_equb_desc: 'Organized savings for tuition fees, weddings, and life events.',
    social_equb_benefits: 'Facilitates strong community support.',
  },
  am: {
    home: 'መነሻ',
    about: 'ስለ እኛ',
    company: 'ድርጅት',
    updates: 'ዝመናዎች',
    products: 'ምርቶች እና አገልግሎቶች',
    loan_products: 'የብድር አይነቶች',
    saving_products: 'አማራጭ ቁጠባ',
    equb_products: 'አማራጭ እቁብ',
    marketplace: 'ገበያ',
    blog: 'ብሎግ',
    news: 'ዜና',
    join_now: 'አሁኑኑ ይቀላቀሉ',
    dashboard: 'ዳሽቦርድ',
    logout: 'ውጣ',
    ai_assistant: 'AI ረዳት',
    apply_membership: 'ለአባልነት ያመልክቱ',
    ask_placeholder: 'ስለ ብድር፣ ቁጠባ ወይም አባልነት ይጠይቁ...',
    welcome_msg: 'ሰላም! እኔ የአማራጭ SACCO ረዳት ነኝ። ዛሬ እንዴት ልረዳዎት እችላለሁ?',
    mission: 'ተልዕኮ',
    vision: 'ራዕይ',
    our_mission: 'ቀጣይነት ያለው እድገትና ብልጽግናን የሚያበረታቱ ተደራሽ፣ ፈጠራ ያላቸው እና ግልጽ የፋይናንስ አገልግሎቶችን በመስጠት ማህበረሰባችንን ማብቃት።',
    our_vision: 'በአባል አገልግሎት የላቀ ብቃትና በፋይናንሳዊ አቅም ግንባታ የሚታወቅ በክልሉ ግንባር ቀደም ዲጂታል SACCO መሆን።',
    why_choose_us: 'ለምን አማራጭን ይመርጣሉ?',
    why_choose_us_desc: 'ምርጥ የፋይናንስ ተሞክሮ ለእርስዎ ለመስጠት በማህበረሰብ ላይ የተመሰረቱ እሴቶችን ከዓለም አቀፍ ቴክኖሎጂ ጋር እናጣምራለን።',
    secure_regulated: 'ደህንነቱ የተጠበቀ እና ቁጥጥር የሚደረግበት',
    secure_regulated_desc: 'ተቀማጭ ገንዘብዎ ሙሉ በሙሉ ዋስትና ያለው እና ጥብቅ የቁጥጥር ክትትል የሚደረግበት ነው።',
    community_driven: 'በማህበረሰብ የሚመራ',
    community_driven_desc: 'በአባላት የተያዘ፣ ለአባላት የሚሰራ። እያንዳንዱ የምንወስነው ውሳኔ ለእርስዎ ጥቅም ነው።',
    fast_approvals: 'የአማራጭ እቁብ እጣዎች',
    fast_approvals_desc: 'አባላት በጋራ መዋጮ በማድረግ ያለ ምንም ወለድ ተራ በተራ ሙሉውን የገንዘብ ድምር የሚያገኙበት ዲጂታል እቁብ።',
    support_247: 'የ24/7 ድጋፍ',
    support_247_desc: 'ታታሪ ሰራተኞቻችን ሁል ጊዜ ለመርዳት እዚህ አሉ።',
    our_products: 'የእኛ የፋይናንስ አገልግሎቶች',
    products_desc: 'የእርስዎን ልዩ የፋይናንስ ፍላጎቶች ለማሟላት እና ግቦችዎን ለማሳካት የተነደፉ መፍትሄዎች።',
    get_started: 'እንዴት እንደሚጀመር',
    get_started_desc: 'ከፍላጎትዎ ጋር የሚስማማውን የተሳትፎ ደረጃ ይምረጡ።',
    join_community: '1. ማህበረሰቡን ይቀላቀሉ',
    join_community_desc: 'የእኛን ወቅታዊ መረጃዎች፣ ማስታወቂያዎች እና አጠቃላይ የፋይናንስ መረጃዎችን ለማግኘት ይመዝገቡ። ስለ SACCO ዜናዎች እና ክስተቶች መረጃ ለማግኘት ፍጹም ነው።',
    full_membership: '2. ሙሉ አባልነት',
    full_membership_desc: 'ብድር እና የቁጠባ ሂሳቦችን ጨምሮ ሙሉ የፋይናንስ አገልግሎቶችን ለማግኘት ዝግጁ ለሆኑ መደበኛ የምዝገባ ሂደት።',
    our_story: 'የእኛ ታሪክ',
    building_digital: 'ዲጂታል-መጀመሪያ የሆነ ማህበረሰብ መገንባት።',
    members: 'አባላት',
    interest: 'ወለድ',
    support: 'ድጋፍ',
    digital: 'ዲጂታል',
    success_stories: 'የአባላት ስኬት ታሪኮች',
    success_stories_desc: 'የፋይናንስ የወደፊት ህይወታቸውን በአማራጭ SACCO የቀየሩ የማህበረሰባችንን አባላት ታሪክ ይስሙ።',
    financial_solutions: 'አጠቃላይ የፋይናንስ መፍትሄዎች',
    financial_solutions_desc: 'ወደፊትዎን ለመጠበቅ የተነደፉ ጠንካራ የፋይናንስ አገልግሎቶችን እናቀርባለን። ከተወዳዳሪ የወለድ መጠኖች ጋር ተለዋዋጭ የሆኑ የግል እና የንግድ ብድር አማራጮች እስከ ካፒታልዎን የሚያሳድጉ ከፍተኛ ምርታማ የቁጠባ ዕቅዶች፣ ተልእኳችን ፋይናንሳዊ ነፃነትን እና የረጅም ጊዜ መረጋጋትን ለማግኘት የሚያስፈልጉዎትን መሳሪያዎች ማቅረብ ነው።',
    financial_literacy: 'የፋይናንስ እውቀት',
    financial_literacy_desc: 'ገንዘብዎን በተሻለ ሁኔታ ለማስተዳደር የሚረዱ ባለሙያ ምክሮች።',
    view_all: 'ሁሉንም ጽሁፎች ይመልከቱ',
    read_more: 'ተጨማሪ ያንብቡ',
    regulated_trusted: 'ቁጥጥር የሚደረግበት እና የታመነ በ',
    hero_title_1: 'የፋይናንስ ነፃነት እዚህ ይጀምራል',
    hero_subtitle_1: 'ተደራሽ፣ ፈጠራ ያላቸው እና ግልጽ የፋይናንስ አገልግሎቶችን በመስጠት ማህበረሰባችንን ማብቃት።',
    hero_cta_1: 'ዛሬ አማራጭን ይቀላቀሉ',
    hero_badge_1: 'በ10,000+ አባላት የታመነ',
    hero_title_2: 'በብልህነት ይቆጥቡ፣ በተሻለ ሁኔታ ይበደሩ',
    hero_subtitle_2: 'ለማህበረሰብ ባንክ እና ለፋይናንስ እድገት ዘመናዊ፣ ዲጂታል-መጀመሪያ የሆነ አቀራረብን ይለማመዱ።',
    hero_cta_2: 'ምርቶቻችንን ያስሱ',
    hero_badge_2: 'ዝቅተኛ የወለድ መጠኖች',
    hero_title_3: 'የእርስዎ የወደፊት ህይወት የእኛ ቅድሚያ የሚሰጠው ጉዳይ ነው',
    hero_subtitle_3: 'እርስዎን በተሻለ ሁኔታ ለማገልገል ባህላዊ የማህበረሰብ እሴቶችን ከዘመናዊ ቴክኖሎጂ ጋር እናጣምራለን።',
    hero_cta_3: 'ለአባልነት ያመልክቱ',
    hero_badge_3: 'የ24/7 ድጋፍ',
    contact_us: 'ያግኙን',
    regulatory_info: 'የቁጥጥር እና ፈቃድ መረጃ',
    license_details: 'አማራጭ SACCO ሙሉ በሙሉ በኢትዮጵያ ፌዴራል የህብረት ስራ ኤጀንሲ የተመዘገበ እና ፈቃድ ያለው ነው። የአባሎቻችንን ንብረት ደህንነት ለማረጋገጥ ጥብቅ የፋይናንስ ደንቦችን እንከተላለን።',
    license_no: 'የፈቃድ ቁጥር: SACCO/ETH/2024-001',
    board_of_directors: 'የዳይሬክተሮች ቦርድ',
    organizational_structure: 'የድርጅታዊ መዋቅር',
    org_desc: 'የእኛ የአመራር ሞዴል ለግልጽነት፣ ለተጠያቂነት እና በአባላት ላይ ያተኮረ አመራር እንዲሆን ተደርጎ የተነደፈ ነው።',
    core_values: 'ዋና እሴቶቻችን',
    integrity: 'ታማኝነት',
    integrity_desc: 'በሁሉም የፋይናንስ ተግባሮቻችን ውስጥ ከፍተኛውን የስነ-ምግባር ደረጃ እንከተላለን።',
    innovation: 'ፈጠራ',
    innovation_desc: 'የፋይናንስ አገልግሎቶችን ለማቃለል እና ለማሻሻል ቴክኖሎጂን እንጠቀማለን።',
    excellence: 'የላቀ ብቃት',
    excellence_desc: 'በአገልግሎት እና በአሠራር ቅልጥፍና ከፍተኛ ጥራትን ለማረጋገጥ እንተጋለን።',
    our_history: 'የእኛ ጉዞ',
    history_desc: 'እ.ኤ.አ. በ 2024 የተመሰረተው አማራጭ SACCO ፣ ባህላዊ የቁጠባ እና የብድር ማህበራትን በዲጂታል ለውጥ ለማዘመን ካለ ራዕይ የተወለደ ነው።',
    governance: 'አመራር',
    leadership: 'አመራሮቻችን',
    legal: 'ህጋዊ',
    privacy_policy: 'የግላዊነት መመሪያ',
    terms_of_service: 'የአገልግሎት ውሎች',
    cookie_policy: 'የኩኪ መመሪያ',
    newsletter: 'ጋዜጣ',
    newsletter_desc: 'የቅርብ ጊዜ የፋይናንስ ምክሮችን እና ወቅታዊ መረጃዎችን ያግኙ።',
    all_rights_reserved: 'መብቱ በህግ የተጠበቀ ነው።',
    footer_desc: 'በፈጠራ ዲጂታል የፋይናንስ መፍትሄዎች ማህበረሰቦችን ማብቃት።',
    back_to_blog: 'ወደ ብሎግ ተመለስ',
    share_article: 'ጽሑፉን ያጋሩ',
    ready_to_start: 'የፋይናንስ ጉዞዎን ለመጀመር ዝግጁ ነዎት?',
    ready_to_start_desc: 'ዛሬ አማራጭን ይቀላቀሉ እና የወደፊት ህይወትዎን ይቆጣጠሩ።',
    get_started_now: 'አሁኑኑ ይጀምሩ',
    blog_title_1: 'ለተሻለ ቁጠባ 5 ምክሮች',
    blog_excerpt_1: 'የወርሃዊ በጀትዎን እንዴት ማሻሻል እንደሚችሉ እና በእነዚህ ቀላል እርምጃዎች ሃብታችሁን በፍጥነት እንደሚያሳድጉ ይወቁ።',
    blog_title_2: 'የSACCO ጥቅሞችን መረዳት',
    blog_excerpt_2: 'ለምን SACCO መቀላቀል በዚህ አመት የሚወስኑት ምርጥ የፋይናንስ ውሳኔ ሊሆን ይችላል።',
    blog_title_3: 'ለጡረታ ማቀድ',
    blog_excerpt_3: 'ለመጀመር ጊዜው አልረፈደም። የእኛን የረጅም ጊዜ ቋሚ የቁጠባ አማራጮች ያግኙ።',
    cat_financial_literacy: 'የፋይናንስ እውቀት',
    cat_community: 'ማህበረሰብ',
    cat_planning: 'እቅድ ማውጣት',
    testi_role_1: 'የጥቃቅን ንግድ ባለቤት',
    testi_quote_1: 'የተቀበልኩት የንግድ ብድር ሱቄን እንዳስፋፋ ረድቶኛል። ሂደቱ በሚያስደንቅ ሁኔታ ፈጣን እና ባለሙያ ነበር።',
    testi_role_2: 'መምህር',
    testi_quote_2: 'ከፍተኛ ወለድ ያለውን የቁጠባ ሂሳብ እወዳለሁ። ሁሉንም ነገር ከስልኬ ማስተዳደር በጣም ቀላል ነው። በእውነት ዘመናዊ SACCO ነው።',
    testi_role_3: 'ፍሪላንሰር',
    testi_quote_3: 'የድጋፍ ቡድኑ ትልቅ ለውጥ ያመጣል። ለጥያቄዎቼ በፍጥነት ምላሽ አገኛለሁ፣ ምሽት ላይም ጭምር።',
    interest_rate: 'የወለድ መጠን',
    max_duration: 'ከፍተኛ ቆይታ',
    months: 'ወራት',
    apr: 'APR',
    service_charge: 'የአገልግሎት ክፍያ',
    features_requirements: 'ባህሪያት እና መስፈርቶች',
    faq: 'FAQ',
    faq_title: 'ተዘውትረው የሚጠየቁ ጥያቄዎች',
    faq_subtitle: 'ስለ አማራጭ SACCO አገልግሎቶች እና አባልነት ማወቅ ያለብዎት ነገር ሁሉ።',
    faq_q1: 'እንዴት SACCOን መቀላቀል እችላለሁ?',
    faq_a1: 'በድረ-ገፃችን ላይ በGoogle አካውንትዎ በመግባት እና ከዳሽቦርድዎ ለአባልነት በማመልከት መቀላቀል ይችላሉ። ቡድናችን ማመልከቻዎን በ24 ሰዓታት ውስጥ ይገመግማል።',
    faq_q2: 'ለብድሮች የወለድ መጠኖች ምን ያህል ናቸው?',
    faq_a2: 'እንደ ብድሩ አይነት እና እንደ አባልነት ደረጃዎ ከ 8% APR ጀምሮ ተወዳዳሪ የወለድ መጠኖችን እናቀርባለን።',
    faq_q3: 'ገንዘቤ ደህንነቱ የተጠበቀ ነው?',
    faq_a3: 'አዎ፣ አማራጭ SACCO ሙሉ በሙሉ ቁጥጥር የሚደረግበት እና ተቀማጭ ገንዘብዎ ዋስትና ያለው ነው። የእርስዎን ውሂብ እና ገንዘብ ለመጠበቅ የአለም ደረጃ ደህንነትን እንጠቀማለን።',
    faq_q4: 'በመደበኛነት መቆጠብ እችላለሁ?',
    faq_a4: 'በፍጹም! ለግቦችዎ ተስማሚ የሆኑ ቋሚ ቁጠባዎችን እና ተለዋዋጭ ዕለታዊ ቁጠባዎችን ጨምሮ የተለያዩ የቁጠባ እቅዶች አሉን።',
    leadership_title: 'የእኛ አመራር',
    leadership_subtitle: 'ለፋይናንስ ደህንነትዎ ቁርጠኛ የሆኑ ልምድ ያላቸው ባለሙያዎች።',
    contact_header: 'ያግኙን',
    contact_subheader: 'ጥያቄ አለዎት? ከእርስዎ መስማት እንወዳለን። መልእክት ይላኩልን እና ቡድናችን በተቻለ ፍጥነት ምላሽ ይሰጣል።',
    send_message: 'መልእክት ላክ',
    name: 'ስም',
    email: 'ኢሜይል',
    subject: 'ርዕሰ ጉዳይ',
    message: 'መልእክት',
    office_address: 'ዋና መሥሪያ ቤት',
    address_detail: 'አዲስ አባባ፣ ኢትዮጵያ',
    phone_number: 'ስልክ ቁጥር',
    email_address: 'ኢሜይል አድራሻ',
    working_hours: 'የሥራ ሰዓታት',
    working_hours_detail: 'ሰኞ - ቅዳሜ፡ ከጠዋቱ 2:00 - ከሰዓት 12:00',
    quick_links: 'ፈጣን ሊንኮች',
    regular_savings: 'መደበኛ ቁጠባ',
    fixed_time_savings: 'የጊዜ ገደብ ተቀማጭ',
    regular_savings_rate: '7%',
    fixed_time_savings_rate: '12% - 15%',
    loan_product_1_name: 'የመኪና ግዢ ብድር',
    loan_product_1_desc: 'ለመኪና ግዢ የሚውል ብድር',
    loan_product_2_name: 'የቤት ግዢ ወይም ማደሻ ብድር',
    loan_product_2_desc: 'ለቤት መግዣ መስሪያ ወይም ማደሻ የሚውል ብድር',
    loan_product_3_name: 'የንግድ ማስጀመሪያ ወይም ማስፋፊያ ብድር',
    loan_product_3_desc: 'ለንግድ ማስጀመሪያ ወይም ማስፋፊያ የሚውል ብድር',
    'Personal Loan': 'የግል ብድር',
    'Business Growth Loan': 'የንግድ ብድር',
    'Emergency Loan': 'የድንገተኛ ጊዜ ብድር',
    prompt_loan_products: 'ምን ዓይነት የብድር ምርቶችን ያቀርባሉ?',
    prompt_how_to_join: 'እንዴት አባል መሆን እችላለሁ?',
    prompt_interest_rates: 'የወለድ መጠኖችዎ ስንት ናቸው?',
    discussion: 'ውይይት',
    reply: 'መልስ',
    reply_to: 'ለ ... መልስ',
    post: 'ለጥፍ',
    post_comment: 'አስተያየት ይለጥፉ',
    leave_comment: 'አስተያየት ይተው',
    thoughts_placeholder: 'የእርስዎ ሃሳብ ምንድን ነው?',
    cancel: 'ሰርዝ',
    login_to_participate: 'በውይይቱ ለመሳተፍ መግባት አለብዎት።',
    no_comments: 'እስካሁን ምንም አስተያየት የለም። ውይይቱን ለመጀመር የመጀመሪያው ይሁኑ!',
    just_now: 'አሁን',
    confirm_delete_comment: 'ይህን አስተያየት በእርግጠኝነት መሰረዝ ይፈልጋሉ?',
    learn_more: 'ተጨማሪ ይወቁ',
    apply_now: 'አሁኑኑ ያመልክቱ',
    rating_desc: '4.9/5 የተጠቃሚዎች ደረጃ',
    start_journey: 'ጉዞዎን ይጀምሩ',
    explore_loans: 'ብድሮችን ያስሱ',
    download_app: 'አፕሊኬሽኑን ያውርዱ',
    modern_banking: 'ዘመናዊ ባንክ',
    trusted_partner: 'የታመነ የፋይናንስ አጋር',
    community_growth: 'የማህበረሰብ እድገት',
    enter_dashboard: 'ወደ ዳሽቦርድ ይግቡ',
    sync_products: 'የቅርብ ጊዜ የፋይናንስ ምርቶችን በማመሳሰል ላይ...',
    trusted_by_industry: 'በኢንዱስትሪ መሪዎች እና ተቆጣጣሪ አካላት የታመነ',
    satisfaction: 'እርካታ',
    years_exp: 'ዓመታት ልምድ',
    capital_label: 'ካፒታል',
    impact_numbers: 'ተጽኖአችን በቁጥር',
    start_saving: 'ቁጠባ ይጀምሩ',
    savings_plans: 'የቁጠባ እቅዶች',
    insured_deposits: 'ዋስትና ያለው ተቀማጭ',
    daily_dividends: 'ዕለታዊ ትርፍ',
    grow_wealth: 'ሃብታችሁን ያሳድጉ',
    grow_wealth_desc: 'የእኛ ከፍተኛ ወለድ የቁጠባ እቅዶች ለዘመናዊ ባለሀብቶች የተነደፉ ናቸው። ደህንነቱ የተጠበቀ፣ ግልጽ እና ለወደፊትዎ የተገነባ።',
    recommended: 'የሚመከር',
    news_updates: 'ዜና እና ዝመናዎች',
    event_invitations: 'የክስተት ግብዣዎች',
    financial_tips_list: 'የፋይናንስ ምክሮች',
    apply_loans: 'ለብድር ያመልክቱ',
    high_interest_savings_list: 'ከፍተኛ ወለድ ቁጠባዎች',
    voting_rights: 'የመምረጥ መብት',
    message_sent_success: 'መልእክትዎ በተሳካ ሁኔታ ተልኳል!',
    message_sent_error: 'መልእክቱን መላክ አልተቻለም። እባክዎ ቆይተው እንደገና ይሞክሩ።',
    please_fill_all_fields: 'እባክዎ ሁሉንም አስፈላጊ ቦታዎች ይሙሉ!',
    sending: 'በመላክ ላይ...',
    name_placeholder: 'ሙሉ ስምዎ',
    email_placeholder: 'ኢሜይልዎ',
    subject_placeholder: 'እንዴት ልንረዳዎ እንችላለን?',
    message_placeholder: 'ስለ ጥያቄዎ የበለጠ ይንገሩን...',
    built_on_trust: 'በእምነት ላይ የተገነባ፣ ለዕድገት የተመቻቸ።',
    learn_more_nav: 'ተጨማሪ ይወቁ',
    apply_now_btn: 'አሁኑኑ ያመልክቱ',
    user_rating: 'የተጠቃሚዎች ደረጃ',
    download_app_btn: 'አፕሊኬሽኑን ያውርዱ',
    community_growth_badge: 'የማህበረሰብ እድገት',
    modern_banking_badge: 'ዘመናዊ ባንክ',
    trusted_partner_badge: 'የታመነ የፋይናንስ አጋር',
    login_slogan: 'ለንግድ እድገትዎ ዲጂታል አጋርዎ',
    continue_with_google: 'በGoogle ይቀጥሉ',
    secure_auth_desc: 'ደህንነቱ የተጠበቀ እና የተመሰጠረ ማረጋገጫ',
    reading_now: 'አሁን እያነበቡ ነው',
    post_not_found: 'ጥሁፉ አልተገኘም',
    go_back: 'ተመለስ',
    gallery_media: 'ጋለሪ እና ሚዲያ',
    references_links: 'ማጣቀሻዎች እና ሊንኮች',
    copy_link: 'ሊንኩን ቅዳ',
    share: 'አጋራ',
    welcome_back: 'እንኳን በደህና መጡ',
    accounts_today_desc: 'ዛሬ በሂሳብዎ ውስጥ ምን እየተከናወነ እንዳለ ይመልከቱ።',
    statement: 'መግለጫ',
    quick_deposit: 'ፈጣን ተቀማጭ',
    unlock_full_services: 'ሙሉ የፋይናንስ አገልግሎቶችን ያግኙ',
    unlock_full_services_desc: 'ስለተቀላቀሉን እናመሰግናለን። የብድር እና ከፍተኛ ወለድ ቁጠባ ጥቅሞችን ለማግኘት የሳኮ (SACCO) ሙሉ አባል ይሁኑ።',
    total_savings: 'ጠቅላላ ቁጠባ',
    active_loans_label: 'ንቁ ብድሮች',
    membership_status_label: 'የአባልነት ሁኔታ',
    recent_transactions: 'የቅርብ ጊዜ ግብይቶች',
    savings_goals: 'የቁጠባ ግቦች',
    view_all_btn: 'ሁሉንም ይመልከቱ',
    manage_btn: 'ያስተዳድሩ',
    etb: 'ብር',
    pending: 'በመጠባበቅ ላይ',
    approved: 'ጸድቋል',
    rejected: 'ውድቅ ተደርጓል',
    active: 'ንቁ',
    None: 'ምንም',
    advanced_analytics: 'የላቀ ትንታኔ',
    operational_insights: 'የአሠራር ግንዛቤዎች እና የተጠቃሚ እንቅስቃሴ ክትትል',
    total_users: 'ጠቅላላ ተጠቃሚዎች',
    active_now: 'አሁን ንቁ የሆኑ',
    total_loans_capital: 'ጠቅላላ የብድር ካፒታል',
    membership_distribution: 'የአባልነት ስርጭት',
    loan_status_overview: 'የብድር ሁኔታ አጠቃላይ እይታ',
    regional_impact: 'የክልል ተፅእኖ',
    others_region: 'ሌሎች',
    geographic_insights: 'ጂኦግራፊያዊ ግንዛቤዎች',
    recent_user_activity: 'የቅርብ ጊዜ የተጠቃሚ እንቅስቃሴ',
    last_login: 'የመጨረሻው ግባ',
    customers_reached: 'ተደራሽ የሆኑ ተጠቃሚዎች',
    loans_financed: 'የተሰጡ ብድሮች',
    active_members: 'ንቁ አባላት',
    fast_approvals_desc_title: 'ግልፅ እና አስተማማኝ የጋራ እቁብ',
    secure_banking: 'የታመነ ማህበራዊ ዋስትና',
    secure_banking_desc: 'እያንዳንዱ የዲጂታል እጣ ዙር ሙሉ በሙሉ በፍትሃዊነት የሚከናወን እና በህብረት ስራ ኤጀንሲ የታመነ ነው።',
    testimonials_home_title: 'በሺዎች በሚቆጠሩ አባላት የታመነ',
    view_all_stories: 'ሁሉንም የስኬት ታሪኮች ይመልከቱ',
    financial_future_ready: 'ለፋይናንስ የወደፊት ሁኔታዎ ዝግጁ ነዎት?',
    mobile_banking: 'ዘመናዊ የሞባይል ባንክ',
    mobile_banking_desc: 'አካውንቶችዎን ያስተዳድሩ፣ ገንዘብ ያስተላልፉ እና ሂሳቦችን በጉዞ ላይ ይክፈሉ።',
    instant_loans: 'ዲጂታል ፈጣን ብድሮች',
    instant_loans_desc: 'በቁጠባ ታሪክዎ ላይ በመመስረት የብድር ገደቦችን ወዲያውኑ ያግኙ።',
    smart_savings: 'ብልጥ የቁጠባ ቮልት',
    smart_savings_desc: 'ከግቢ ወለድ ጥቅሞች ጋር ከፍተኛ ምርት ግብ ላይ የተመሰረተ ቁጠባ።',
    safety_first: 'ደህንነት እና ተገዢነት',
    safety_first_desc: 'ለሙሉ ሰላም በፌዴራል የህብረት ስራ ኤጀንሲዎች ሙሉ በሙሉ ቁጥጥር ይደረግበታል።',
    equb_join_back_home: 'ወደ መነሻ ተመለስ',
    equb_invited: 'ተጋብዘዋል!',
    equb_join_subtitle: '"{equbName}"ን ተቀላቀሉ እና አብረው መቆጠብ ይጀምሩ።',
    equb_contribution: 'መዋጮ',
    equb_start_date: 'የሚጀመርበት ቀን',
    equb_members_count: 'አባላት',
    equb_started_warning: 'ይህ እቁብ አስቀድሞ ተጀምሯል እና አዳዲስ አባላትን መቀበል አይችልም።',
    equb_full_warning: 'ይህ እቁብ ሞልቷል።',
    equb_login_to_join: 'ለመቀላቀል ይግቡ',
    equb_login_warning: 'በእቁብ ለመሳተፍ የተረጋገጠ የአማራጭ አባል መሆን አለብዎት።',
    equb_join_btn: 'እቁቡን በደህንነት ይቀላቀሉ',
    equb_join_disclaimer: 'በመቀላቀል የመዋጮ መርሃ ግብሩን ተስማምተዋል። በእጣው ከመሳተፍዎ በፊት የKYC መረጃዎን ማሟላት አለብዎት።',
    equb_no_active_found: 'ምንም ንቁ እቁብ የለም',
    equb_no_active_desc: 'በአሁኑ ጊዜ የሚሳተፉበት እቁብ የለም። አዲስ እቁብ መፍጠር ይችላሉ።',
    equb_digital_badge: 'ዲጂታል እቁብ',
    equb_active_title: 'እቁቦች',
    equb_active_subtitle: 'ለመቀላቀል ዝግጁ የሆኑትን እቁቦች ይመልከቱ።',
    equb_recruiting: 'ተሳታፊ በመጠበቅ ላይ',
    equb_in_progress: 'በሂደት ላይ',
    equb_capacity: 'አቅም',
    equb_round_warning: 'በአሁኑ ጊዜ በዙር {round} ላይ ይገኛል። አዳዲስ አባላትን መቀበል አቁሟል።',
    equb_full_soon_warning: 'ይህ እቁብ ሞልቷል እና በቅርቡ ይጀምራል።',
    equb_already_joined: 'አስቀድመው ተቀላቅለዋል / ያስተዳድሩ',
    equb_join_this: 'ይህን እቁብ ይቀላቀሉ',
    equb_closed_new: 'ለአዳዲስ አባላት ዝግ ነው',
    equb_active_equbs_card: 'ንቁ እቁቦች',
    equb_view_equbs: 'እቁቦችን ይመልከቱ',
    equb_your_active_equbs: 'የእርስዎ ንቁ እቁቦች',
    equb_track_status: 'የተቀላቀሉትን እቁቦች ሁኔታ ይከታተሉ።',
    equb_explore_more: 'ተጨማሪ እቁቦችን ያስሱ',
    equb_shares: 'እጣ(ዎች)',
    products_equb_title: 'አማራጭ ዲጂታል እቁብ',
    equb_how_it_works: 'እንዴት እንደሚሰራ',
    equb_how_desc: 'እያንዳንዱ ተሳታፊ በየዙሩ የተወሰነ መጠን ያዋጣል። ግልጽ በሆነ እጣ አሸናፊው ይመረጣል፤ አሸናፊውም ምንም ወለድ ሳይከፍል ሙሉውን ገንዘብ ይወስዳል!',
    equb_pre_qual: 'የብድር ቅድመ-ብቃት',
    equb_pre_qual_desc: 'አጭር ጊዜ ብድሮችን በፍጥነት ለማግኘት ጠንካራ የቁጠባ ታሪክ ይገንቡ።',
    exclusive_benefits: 'ልዩ ጥቅሞች',
    equb_hub_title: 'የእርስዎ እቁብ ማዕከል',
    equb_hub_desc: 'አዳዲስ እቁቦችን ይፍጠሩ ወይም ያሉትን ከዳሽቦርድዎ ያስተዳድሩ።',
    start_own_equb: 'የራስዎን ለመጀመር ዝግጁ ነዎት?',
    start_own_equb_desc: 'ቡድን ይፍጠሩ፣ ጓደኞችን በሊንክ ይጋብዙ፣ እና መሰብሰቡን በነጻ ያስተዳድሩ።',
    login_create_equb: 'እቁብ ለመፍጠር ይግቡ',
    peer_rotating_pool: 'የጋራ እቁብ',
    saving_benefits_label: 'የቁጠባ ጥቅሞች',
    daily_equb: 'የዕለት ነጋዴዎች እቁብ',
    daily_equb_cycle: 'በየቀኑ',
    daily_equb_desc: 'ለአነስተኛ ነጋዴዎች የተዘጋጀ፤ አባላት በየቀኑ እየቆጠቡ በእጣ ይለዋወጣሉ።',
    daily_equb_benefits: 'ከወለድ ነጻ የሆነ ብድር እና ቀላል አሰራር።',
    premium_equb: 'የቤት እና የመኪና እቁብ',
    premium_equb_cycle: 'በየወሩ',
    premium_equb_desc: 'ለቤት ወይም መኪና ግዢ የሚሆን ቅድመ ክፍያ ለማጠራቀም ይረዳል።',
    premium_equb_benefits: 'ከቤት እና መኪና ግዢ ጋር በቀጥታ የተገናኘ።',
    social_equb: 'የትምህርት እና የማህበራዊ እቁብ',
    social_equb_cycle: 'በየሳምንቱ',
    social_equb_desc: 'ለትምህርት ክፍያ፣ ለሰርግ እና ለተለያዩ የህይወት ክስተቶች የተዘጋጀ ቁጠባ።',
    social_equb_benefits: 'ጠንካራ የማህበረሰብ ትስስርን ያመቻቻል።',
  },
  om: {
    home: 'Mana',
    about: 'Waa’ee Keenya',
    company: 'Dhaabbata',
    updates: 'Haaromsawwan',
    products: 'Oomishaalee fi Tajaajila',
    loan_products: 'Oomishaalee Liqii',
    saving_products: 'Oomishaalee Qusannaa',
    equb_products: 'Oomishaalee Equb',
    marketplace: 'Gabaa',
    blog: 'Blog',
    news: 'Oduu',
    careers: 'Hojiiwwan',
    join_now: 'Amma Miseensa Ta’aa',
    dashboard: 'Dashboard',
    logout: 'Ba’i',
    ai_assistant: 'Gargaaraa AI',
    apply_membership: 'Miseensummaa Gaafadhu',
    ask_placeholder: 'Waa’ee liqii, qusannaa ykn miseensummaa gaafadhu...',
    welcome_msg: 'Akkam! Ani gargaaraa Amarach SACCO ti. Har’a akkamitti si gargaaruu danda’a?',
    mission: 'Ergama',
    vision: 'Mul’ata',
    our_mission: 'Tajaajila faayinaansii dorgomaa, ammayyaa fi ifa ta’e dhiyeessuun guddina itti fufiinsa qabu mirkaneessuun hawaasa keenya gahoomsuu.',
    our_vision: 'Tajaajila miseensotaa fi gahoomsa faayinaansiitiin beekamaa ta’uun naannicha keessatti SACCO dijitaalaa jalqabaa ta’uu.',
    why_choose_us: 'Maaliif Amarach Filattu?',
    why_choose_us_desc: 'Muuxannoo faayinaansii gaarii isiniif kennuuf duudhaalee hawaasa irratti hundaa’an teeknooloojii sadarkaa addunyaa waliin walitti makuun hojjanna.',
    secure_regulated: 'Amansiisaa fi To’atamaa',
    secure_regulated_desc: 'Qusannaan keessan guutummaatti wabii kan qabuu fi to’annoo cimaa jala kan jiruudha.',
    community_driven: 'Hawaasaan Kan Geggeeffamu',
    community_driven_desc: 'Miseensotaan kan qabame, miseensotaaf kan hojjetu. Murteen nuti dabarsinu hundi faayidaa keessaniifi.',
    fast_approvals: 'Equb fi Carraa Amarach',
    fast_approvals_desc: 'Miseensonni waliin qusachuu fi carraadhaan kaffaltii dhaabbataa dhala malee argachuu danda’u.',
    support_247: 'Deeggarsa 24/7',
    support_247_desc: 'Hojjettoonni keenya isin gargaaruuf yeroo hunda as jiru.',
    our_products: 'Oomishaalee Faayinaansii Keenya',
    products_desc: 'Furmaatawwan fedhii faayinaansii keessan addaa guutuufi galma keessan bira ga’uuf qophaa’an.',
    get_started: 'Akkamitti Jalqabama',
    get_started_desc: 'Sadarkaa hirmaannaa fedhii keessan waliin deemu filadhaa.',
    join_community: '1. Hawaasa Keenyaatti Dabalamuu',
    join_community_desc: 'Oduuwwan, beeksisawwanii fi odeeffannoo faayinaansii waliigalaa keenyaaf kaffaltii tokko malee galmaa’aa.',
    full_membership: '2. Miseensummaa Guutuu',
    full_membership_desc: 'Adeemsa galmee idilee miseensota tajaajila faayinaansii guutuu, liqii fi herrega qusannaa dabalatee argachuuf qophaa’aniif.',
    our_story: 'Seenaa Keenya',
    building_digital: 'Hawaasa Dijitaala-Jalqabaa Ijaaruu.',
    members: 'Miseensota',
    interest: 'Dhala',
    support: 'Deeggarsa',
    digital: 'Dijitaala',
    success_stories: 'Seenaa Milkaa’ina Miseensotaa',
    success_stories_desc: 'Miseensota hawaasa keenya tajaajila Amarach SACCO tiin jireenya faayinaansii isaanii jijjiiratan irraa dhaga’aa.',
    financial_literacy: 'Hubannoo Faayinaansii',
    financial_literacy_desc: 'Gorsa ogeessotaa mala itti maallaqa keessan akka gaariitti bulchitan isiniif dhiyeessinu.',
    view_all: 'Barreeffamoota Hunda Ilaali',
    read_more: 'Dabalata Dubbisi',
    regulated_trusted: 'Kan To’atamee fi Kan Amaname',
    hero_title_1: 'Bilisummaan Faayinaansii Asitti Jalqaba',
    hero_subtitle_1: 'Tajaajila faayinaansii dorgomaa, ammayyaa fi ifa ta’e dhiyeessuun hawaasa keenya gahoomsuu.',
    hero_cta_1: 'Har’a Amarachitti Dabalamaa',
    hero_badge_1: 'Miseensota 10,000+ olitti Amaname',
    hero_title_2: 'Akka Gaariitti Qusadhaa, Akka Gaariitti Liqayyaa',
    hero_subtitle_2: 'Baankii hawaasaa fi guddina faayinaansiif mala ammayyaa, dijitaala-jalqabaa ta’ee dhandhamaa.',
    hero_cta_2: 'Oomishaalee Keenya Ilaalaa',
    hero_badge_2: 'Dhala Xiqqaa',
    hero_title_3: 'Fuuldurri Keessan Dhimma Keenya Isa Jalqabaati',
    hero_subtitle_3: 'Isin tajaajiluuf duudhaalee hawaasaa aadaa teeknooloojii ammayyaa waliin walitti makna.',
    hero_cta_3: 'Miseensummaaf Galmaa’aa',
    hero_badge_3: 'Deeggarsa 24/7',
    contact_us: 'Nu Dubbisaa',
    legal: 'Seera',
    privacy_policy: 'Imaammata Dhuunfaa',
    terms_of_service: 'Haalawwan Tajaajilaa',
    cookie_policy: 'Imaammata Kuukii',
    newsletter: 'Xalayaa Oduu',
    newsletter_desc: 'Gorsa faayinaansii fi oduuwwan dhiyeenyaa argadhaa.',
    all_rights_reserved: 'Mirgi hundi seeraan kan eegame.',
    footer_desc: 'Mala faayinaansii dijitaalaa ammayyeessuun hawaasa gahoomsuu.',
    back_to_blog: 'Gara Blogtti Deebi’i',
    share_article: 'Barreeffama Hiruu',
    ready_to_start: 'Adeemsa faayinaansii keessan jalqabuuf qophaasitami?',
    ready_to_start_desc: 'Har’a Amarach SACCOtti dabalamuun fuuldura keessan harkatti galfadhaa.',
    get_started_now: 'Amma Jalqabaa',
    blog_title_1: 'Qusannaa Gaariif Gorsa 5',
    blog_excerpt_1: 'Mala itti bajata keessan mijeessitanii fi qabeenya keessan saffisaan guddistan baradhaa.',
    blog_title_2: 'Faayidaa SACCO Hubachuu',
    blog_excerpt_2: 'Maaliif SACCOtti dabalamuun murtee faayinaansii gaarii waggaa kana keessatti murteessitun ta’uu danda’a.',
    blog_title_3: 'Sooramaaf Karoorsuu',
    blog_excerpt_3: 'Jalqabuuf yoomiyyuu hin barfanne. Filannoowwan qusannaa yeroo dheeraa keenya bari.',
    cat_financial_literacy: 'Hubannoo Faayinaansii',
    cat_community: 'Hawaasa',
    cat_planning: 'Karoorsuu',
    testi_role_1: 'Abbaa Qabeenyaa Hojii Xiqqaa',
    testi_quote_1: 'Liqiin daldalaa ani argadhe suuqii koo ballisuuf na gargaareera. Adeemsichi saffisaa fi ogummaan kan guutame ture.',
    testi_role_2: 'Barsiisaa',
    testi_quote_2: 'Herrega qusannaa dhala guddaa qabu kana baay’ee jaalladha. Bilbila koo irraa waan hundumaa bulchuun baay’ee salphaadha.',
    testi_role_3: 'Freelancer',
    testi_quote_3: 'Gargaarsi garee deeggarsaa baay’ee cimaadha. Gaaffii koo dhiqqa’aadhumatti deebii argadha.',
    interest_rate: 'Sadarkaa Dhalaa',
    max_duration: 'Yeroo Dheeraa',
    months: 'Ji’oota',
    apr: 'APR',
    service_charge: 'Kaffaltii Tajaajilaa',
    features_requirements: 'Amaloota fi Ulaagaalee',
    faq: 'Gaaffiiwwan Yeroo Baay’ee Gaafataman (FAQ)',
    faq_title: 'Gaaffiiwwan Yeroo Baay’ee Gaafataman',
    faq_subtitle: 'Waa’ee tajaajila Amarach SACCO fi miseensummaa waan beekuu qabdan hunda.',
    faq_q1: 'Akkaamittin SACCOtti dabalamuu danda’a?',
    faq_a1: 'Websaayitii keenya irratti herrega banachuun dashboard keessan irraa miseensummaaf galmaa’uu dandeessu.',
    faq_q2: 'Dhalaan liqii meeqa?',
    faq_a2: 'Akka gosa oomishaa fi sadarkaa miseensummaa keessaniitti dhalaa dorgomaa 8% APR irraa jalqabu ni dhiyeessina.',
    faq_q3: 'Maallaqni koo amansiisaadhaa?',
    faq_a3: 'Eeyyee, Amarach SACCO guutummaatti kan to’atamee fi qusannaan keessan wabii kan qabudha.',
    faq_q4: 'Yeroo hunda qusachuu nan danda’aa?',
    faq_a4: 'Baay’ee mijeessinee jirra! Karoora qusannaa adda addaa fedhii keessan irratti hundaa’e qabna.',
    leadership_title: 'Geggeessitoota Keenya',
    leadership_subtitle: 'Ogeessota jireenya faayinaansii keessan mijeessuuf of kennan.',
    contact_header: 'Nu Dubbisaa',
    contact_subheader: 'Gaaffii qabduu? Isin irraa dhaga’uu feena. Ergaa nuuf ergaa.',
    send_message: 'Ergaa Ergi',
    name: 'Maqaa',
    email: 'Imeeyilii',
    subject: 'Dhimma',
    message: 'Ergaa',
    office_address: 'Waajjira Guddaa',
    address_detail: 'Finfinnee, Itiyoophiyaa',
    phone_number: 'Lakk. Bilbilaa',
    email_address: 'Teessoo Imeeyilii',
    working_hours: 'Sa’aatii Hojii',
    working_hours_detail: 'Wiixata - Wiixata: 2:00 AM - 6:00 PM',
    quick_links: 'Linkiiwwan Saffisaa',
    'Personal Loan': 'Liqii Dhuunfaa',
    'Business Growth Loan': 'Liqii Guddina Daldalaa',
    'Emergency Loan': 'Liqii Muddamaa',
    prompt_loan_products: 'Gosa liqii akkamii dhiyeessitu?',
    prompt_how_to_join: 'Akkaamittin miseensa ta’uu danda’a?',
    prompt_interest_rates: 'Dhalaan keessan meeqa?',
    learn_more: 'Dabalata Bari',
    apply_now: 'Amma Galmaa’i',
    rating_desc: 'Sadarkaa Fayyadamtootaa 4.9/5',
    start_journey: 'Adeemsa Keessan Jalqabaa',
    explore_loans: 'Liqiiwwan Ilaali',
    download_app: 'Appii Buufadhu',
    modern_banking: 'Baankii Ammayyaa',
    trusted_partner: 'Hiriyyaa Faayinaansii Amanamaa',
    community_growth: 'Guddina Hawaasaa',
    enter_dashboard: 'Dashboard Gali',
    sync_products: 'Oomishaalee faayinaansii dhiyeenyatti mijeessaa jirra...',
    trusted_by_industry: 'Geggeessitoota Industrii fi qaamolee to’annootiin kan amanamu',
    satisfaction: 'Gammachuu',
    years_exp: 'Waggaa Muuxannoo',
    capital_label: 'Kaappitaala',
    impact_numbers: 'Dhiibbaa keenya lakkoofsaan',
    start_saving: 'Qusachuu Jalqabaa',
    savings_plans: 'Karoora Qusannaa',
    insured_deposits: 'Qusannaa Wabii Qabu',
    daily_dividends: 'Bu’aa Guyyuu',
    grow_wealth: 'Qabeenya Keessan Guddisaa',
    grow_wealth_desc: 'Karoorri qusannaa keenya dhala guddaa qabu invastaroota ammayyaaf qophaa’e. Amansiisaa, ifa fi fuuldura keessaniif kan ijaarame.',
    recommended: 'Kan Filatame',
    news_updates: 'Oduu fi Haaromsa',
    event_invitations: 'Affeerraa Sagantaa',
    financial_tips_list: 'Gorsa Faayinaansii',
    apply_loans: 'Liqiif Galmaa’aa',
    high_interest_savings_list: 'Qusannaa Dhala Guddaa',
    voting_rights: 'Mirga Filannoo',
    message_sent_success: 'Ergaan keessan milkaa’inaan ergameera!',
    message_sent_error: 'Ergaa erguun hin danda’amne. Maaloo booda irra deebi’aa yaalaa.',
    please_fill_all_fields: 'Maaloo bakka barbaachisoo hunda guutaa!',
    sending: 'Ergaa jira...',
    name_placeholder: 'Maqaa Guutuu',
    email_placeholder: 'Imeeyilii keessan',
    subject_placeholder: 'Akkamitti si gargaaruu dandeenya?',
    message_placeholder: 'Waa’ee gaaffii keessanii dabalataan nuuf himaa...',
    built_on_trust: 'Amanummaa irratti kan ijaarame, guddinaaf kan mijate.',
    learn_more_nav: 'Dabalata Bari',
    apply_now_btn: 'Amma Galmaa’i',
    user_rating: 'Sadarkaa Fayyadamtootaa',
    download_app_btn: 'Appii Buufadhu',
    community_growth_badge: 'Guddina Hawaasaa',
    modern_banking_badge: 'Baankii Ammayyaa',
    trusted_partner_badge: 'Hiriyaa Faayinaansii Amanamaa',
    login_slogan: 'Guddina faayinaansii keessaniif hiriyaa dijitaalaa keessan',
    continue_with_google: 'Google’n Itti fufaa',
    secure_auth_desc: 'Mirkaneessa amansiisaa fi iccitidhaan qabame',
    reading_now: 'amma dubbisaa jiru',
    post_not_found: 'Barreeffamni hin argamne',
    go_back: 'Deebi’i',
    gallery_media: 'Gallery fi Miidiyaa',
    references_links: 'Wabiiwwan fi Linkiiwwan',
    copy_link: 'Linkii Koppii Godhi',
    share: 'Hiri',
    welcome_back: 'Baga nagaan dhuftan',
    accounts_today_desc: 'Herrega keessan keessatti har’a maaltu ta’aa akka jiru ilaalaa.',
    statement: 'Ibsa Herregaa',
    quick_deposit: 'Qusannaa Saffisaa',
    unlock_full_services: 'Tajaajila Faayinaansii Guutuu Argadhaa',
    unlock_full_services_desc: 'Wan Gar Kegn Dhufatniif Guddaa insin galteffana,Liqii, qusannaa dhala guddaa qabu fi kkf argachuuf miseensummaa guutuuf galmaa’aa.',
    total_savings: 'Waligala Qusannaa',
    active_loans_label: 'Liqii Hojii Irra Jiru',
    membership_status_label: 'Haala Miseensummaa',
    recent_transactions: 'Giriitiiwwan Dhiyeenyaa',
    savings_goals: 'Galma Qusannaa',
    view_all_btn: 'Hunda Ilaali',
    manage_btn: 'Bulchi',
    etb: 'ETB',
    pending: 'Eeggannaa irra',
    approved: 'Mirkanaa’eera',
    rejected: 'Kuffifameera',
    active: 'Hojii irra',
    None: 'Homaa',
    advanced_analytics: 'Xiinxala Olaanaa',
    operational_insights: 'Ilaalcha hojii fi hordoffii sochii tajaajilamtootaa.',
    total_users: 'Waligala Tajaajilamtootaa',
    active_now: 'Amma Hojii Irra Kan Jiran',
    total_loans_capital: 'Kaappitaala Liqii Waligalaa',
    membership_distribution: 'Rabsama Miseensummaa',
    loan_status_overview: 'Ilaalcha Waligalaa Haala Liqii',
    regional_impact: 'Dhiibbaa Naannoo',
    others_region: 'Kanneen biroo',
    geographic_insights: 'Xiinxala Naannoo',
    recent_user_activity: 'Sochii Tajaajilamtootaa Dhiyeenyaa',
    last_login: 'Login isa dhumaa',
    customers_reached: 'Tajaajilamtoota Ga’an',
    loans_financed: 'Liqiiwwan Kennaman',
    active_members: 'Miseensota Qajeelfamaa',
    fast_approvals_desc_title: 'Istaandardii Equb Hirmaattotaa Ifa Ta’e',
    secure_banking: 'Wabummaa fi Keeyyata Hawaasummaa',
    secure_banking_desc: 'Carraan equb hundi kan qindaa’ee fi to’annaadhaan kan mirkanaa’e dha.',
    testimonials_home_title: 'Kumaatama miseensotaan kan amaname',
    view_all_stories: 'Seenaawwan milkaa’inaa hunda ilaali',
    financial_future_ready: 'Fuuldura faayinaansii keessaniif qophiidhaa?',
    mobile_banking: 'Baankii Moobaayilaa Ammayyaa',
    mobile_banking_desc: 'Akkaawuntii keessan bulchaa, maallaqa dabarsaa, fi kafaltiiwwan karaa irra jirtan kaffalaa.',
    instant_loans: 'Liqii Saffisaa Diijitaalaa',
    instant_loans_desc: 'Seenaa qusannaa keessan irratti hundaa’uun daangaa liqii battalatti argadhaa.',
    smart_savings: 'Misooma Qusannaa Smart',
    smart_savings_desc: 'Qusannaa galma irratti hundaa’ee fi dhala dahataa qabu.',
    safety_first: 'Nageenya fi Of-eeggannoo',
    safety_first_desc: 'Guutummaatti ejensiiwwan hojii gamtaa federaalaatiin kan to’atamu.',
    license_certifies: "Heeyyamni kun guutummaatti seera faayinaansii fi hojii gamtaa biyyaalessaa kabajuu keenya mirkaneessa, kana kan to'atu ",
    reg_cert_doc: "Waraqaa Ragaa To'annoo / Galmee Heeyyamaa",
    what_drives_us: "Wanti Nu Kakaasu",
    core_values_desc: "Qajeeltoowwan kunniin murtee nuti dabarsinu hunda kan qajeelchan yoo ta'u, sirna faayinaansii isin itti amanuu dandeessan ijaaruu keenya mirkaneessu.",
    general_assembly: "Kora Waliigalaa",
    general_assembly_desc: "Qaama murtee dabarsu isa ol'aanaa miseensota galmaa'an hunda of keessatti qabatu.",
    board_of_directors_desc: "Bakka bu'oota filataman kanneen kallattii tarsiimoo fi to'annoo kennan.",
    supervisory_committee: "Koree To'annoo",
    supervisory_committee_desc: "To'annoo keessaa, kabajamuu odiitii fi sadarkaalee naamusaa mirkaneessuu.",
    management_team: "Garee Hojii Raawwachiiftuu",
    management_team_desc: "Ogeeyyii hojii raawwachiiftuu kanneen hojiiwwanii fi tajaajila guyyaa guyyaa hogganan.",
    audit_committee: "Koree Odiitii",
    executive_management: "Hojii Raawwachiiftuu Ol'aanaa",
    products_loans_title: "Mala Liqii Hojjataa",
    products_savings_title: "Mala Qusannaa Amanamaa",
    products_equb_title: "Equb Diijitaalaa Amarach",
    products_equb_desc: "Sirna qusannaa diijitaalaa miseensota gidduutti naanna'u, kan carraa dhugaa qabu, fi hordoffii ifa ta'e qabu.",
    reg_savings: "Qusannaa Idilee",
    reg_savings_desc: "Miseensonni salphaatti qusannaa isaanii gara dachaa liqiitti akka jijjiiran kan gargaaru.",
    reg_savings_features: "Dhala ji'aan herregamu, kaappitaala xiqqaa qarshii 100, tajaajila diijitaalaa tolaa.",
    fixed_term_deposit: "Isteeshiinii Qusannaa Murtaa’aa",
    fixed_term_desc: "Qusannaa yeroo murtaa’aaf dhala raajii argamsiisu.",
    fixed_term_features: "Wabummaa liqii ta’uu danda’a, qusannaa xiqqaan qarshii 5,000.",
    asset_savings: "Qusannaa Meeshaa ykn Target Qoqobbii",
    asset_savings_desc: "Konkolaataa ykn meeshaalee manaaf kan kaayyeffatame.",
    asset_savings_features: "Liqii soostiyyoof qophaa’e, kaffaltii fooyya'aa.",
    daily_equb: "Equb daldalaa guyyaa",
    daily_equb_cycle: "Guyya guyyaan",
    daily_equb_desc: "Daldaltoota xixiqqoof kan qophaa’e, miseensonni guyyaa hunda qusatanii carraadhaan waljijjiiru.",
    daily_equb_benefits: "Liqii dhala hin qabne fi salphoo.",
    premium_equb: "Equb manaa fi konkolaataa",
    premium_equb_cycle: "Ji’aan",
    premium_equb_desc: "Kaffaltii dursaa qabeenya gurguddoo guuttachuuf kan gargaaru.",
    premium_equb_benefits: "Walitti hidhamiinsa bittaa manaafi konkolaataa.",
    social_equb: "Equb barumsaa fi hawaasummaa",
    social_equb_cycle: "Torbanitti",
    social_equb_desc: "Galiiwwan barnootaa, gaa’elaa fi dhimmoota jireenyaaf qusannaa qindaaye.",
    social_equb_benefits: "Mijeessa xiyyeeffannoo hawaasummaa.",
    equb_how_it_works: "Akkaataan Carraan Itti Hojjetu",
    equb_how_desc: "Hirmaataan hundi yeroo murtaa'e keessatti maallaqa walfakkaatu buusa. Carraan ifa ta'e mo'ataa filata, mo'ataanis maallaqa walitti qabame hunda dhala malee fudhata!",
    equb_pre_qual: "Madaallii Liqii Duraa",
    equb_pre_qual_desc: "Miseensonni seenaa qusannaa isaanii fayyadamun liqii yeroo gabaabaa saffisaan argachuu danda'u.",
    exclusive_benefits: "Faayidaa Addaa",
    equb_hub_title: "Haba Equb Keessanii",
    equb_hub_desc: "Equb haaraa uumi fi kan qabdu asumaan to'adhu.",
    start_own_equb: "Equb Mataa Keessanii Jalqabuuf Qophiidhaa?",
    start_own_equb_desc: "Garee uumi, hiriuyyoota kee linkiin afeeri, qusannaa kees tola to'adhu.",
    login_create_equb: "Equb Uumuuf Seeni",
    peer_rotating_pool: "Qusannaa Garee",
    saving_benefits_label: "Gosa qulqullinaa",
    interest_label: "Dhala",
    return_rate_label: "Kaffaltii"
  }
};

const BlogRouteWrapper = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  return (
    <BlogDetailPage 
      id={id || ''} 
      onBack={() => navigate('/')} 
    />
  );
};

export const logout = () => signOut(auth);

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState<Language>('en');
  const [isServerDown, setIsServerDown] = useState(false);

  const navigate = useNavigate();

  const t = (key: string) => TRANSLATIONS[language][key] || key;
  const tEn = (key: string) => TRANSLATIONS['en'][key] || key;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Optimistically load cached profile to avoid long white screen during network/quota issues
        const cachedStr = localStorage.getItem('cached_profile_' + firebaseUser.uid);
        if (cachedStr) {
          try {
            const parsed = JSON.parse(cachedStr);
            setProfile(parsed);
            setLoading(false); // resolve loading early!
          } catch (e) {}
        }
        
        try {
          // Wrap in a timeout to force an error if API hangs
          const fetchPromise = getDoc('users', firebaseUser.uid);
          const timeoutPromise = new Promise<never>((_, reject) => setTimeout(() => reject(new Error("Timeout fetching profile")), 4000));
          let userData = (await Promise.race([fetchPromise, timeoutPromise])) as unknown as UserProfile | null;
          
          if (userData) {
            
            // Force admin role for hardcoded emails if not already set
            const userEmail = firebaseUser.email?.toLowerCase();
            const isAdminEmail = userEmail === 'hirasoftwareaddis@gmail.com' || userEmail === 'jonmersha@gmail.com';
            if (isAdminEmail && userData.role !== 'admin') {
              userData.role = 'admin';
              try {
                // Disabled to conserve Firebase free tier write quotas
                // await setDoc(doc(db, 'users', firebaseUser.uid), { role: 'admin' }, { merge: true });
              } catch (setAdminErr) {
                console.warn('Failed to update admin role on server (local cache is active):', setAdminErr);
              }
            }

            // Update last login and visit count
            try {
              // Disabled to conserve Firebase free tier write quotas
              // await setDoc(doc(db, 'users', firebaseUser.uid), {
              //   lastLogin: Timestamp.now(),
              //   totalVisits: (userData.totalVisits || 0) + 1
              // }, { merge: true });
            } catch (setDocErr) {
              console.warn('Failed to update last login statistics on server:', setDocErr);
            }
          } else {
            // Create new profile
            const email = firebaseUser.email || '';
            let overrideMembershipObj: any = {};
            
            if (email) {
              try {
                const apps = await queryDocs('membershipApplications', [
                  { type: 'where', field: 'email', op: '==', value: email }
                ]);
                if (apps.length > 0) {
                  const appData = apps[0];
                  
                  try {
                    if (appData.userId !== firebaseUser.uid) {
                      await setDoc('membershipApplications', appData.id, {
                        ...appData,
                        userId: firebaseUser.uid
                      }, true);
                    }
                  } catch (matchedLinkErr) {
                    console.warn('Failed to link membership application with registered user profile:', matchedLinkErr);
                  }
                  
                  if (appData.status === 'approved') {
                    overrideMembershipObj = {
                      isMember: true,
                      membershipStatus: 'approved'
                    };
                  } else if (appData.status === 'pending' || appData.status === 'rejected' || appData.status === 'suspended') {
                    overrideMembershipObj = {
                      membershipStatus: appData.status
                    };
                  }
                }
              } catch (err) {
                console.error('Error matching membership application on registration:', err);
              }
            }

            userData = {
              uid: firebaseUser.uid,
              email: email,
              displayName: firebaseUser.displayName || 'New User',
              photoURL: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${firebaseUser.displayName}`,
              role: (email.toLowerCase() === 'hirasoftwareaddis@gmail.com' || email.toLowerCase() === 'jonmersha@gmail.com') ? 'admin' : 'visitor',
              isMember: false,
              kycStatus: 'pending',
              membershipStatus: 'none',
              lastLogin: Timestamp.now(),
              totalVisits: 1,
              createdAt: Timestamp.now(),
              ...overrideMembershipObj
            };
            try {
              await setDoc('users', firebaseUser.uid, userData);
            } catch (createProfileErr) {
              console.warn('Failed to create new user profile on server:', createProfileErr);
            }
          }
          setProfile(userData);
          localStorage.setItem('cached_profile_' + firebaseUser.uid, JSON.stringify(userData));
        } catch (err) {
          console.error('Error pulling profile in App.tsx (loading offline backup):', err);
          
          // Local storage fallback for network outages
          const cachedProfile = localStorage.getItem('cached_profile_' + firebaseUser.uid);
          if (cachedProfile) {
            try {
              setProfile(JSON.parse(cachedProfile));
            } catch (jsonErr) {
              console.error('Failed to parse cached profile storage:', jsonErr);
              setProfile({
                uid: firebaseUser.uid,
                email: firebaseUser.email || '',
                displayName: firebaseUser.displayName || 'Offline User',
                photoURL: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${firebaseUser.displayName}`,
                role: 'visitor',
                isMember: false,
                kycStatus: 'pending',
                membershipStatus: 'none',
                lastLogin: Timestamp.now(),
                totalVisits: 1,
                createdAt: Timestamp.now()
              });
            }
          } else {
            setProfile({
              uid: firebaseUser.uid,
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || 'Offline User',
              photoURL: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${firebaseUser.displayName}`,
              role: 'visitor',
              isMember: false,
              kycStatus: 'pending',
              membershipStatus: 'none',
              lastLogin: Timestamp.now(),
              totalVisits: 1,
              createdAt: Timestamp.now()
            });
          }
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // Poll Server Health
  useEffect(() => {
    const checkServerHealth = async () => {
      try {
        const API_BASE = import.meta.env.VITE_API_URL || '';
        const res = await fetch(`${API_BASE}/api/health`);
        if (res.ok) {
          setIsServerDown(false);
        } else {
          setIsServerDown(true);
        }
      } catch (err) {
        setIsServerDown(true);
      }
    };

    // Initial check
    checkServerHealth();

    // Poll every 15 seconds
    const interval = setInterval(checkServerHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  // Initialize System Config if it doesn't exist
  useEffect(() => {
    const initConfig = async () => {
      try {
        const data = (await getDoc('config', 'settings')) as any;
        if (!data || !data.loanProducts?.[0]?.surcharge || !data.teamMembers || !data.blogs) {
          try {
            // Disabled to conserve Firebase free tier write quotas
            /*
            await setDoc('config', 'settings', {
              mission: data?.mission || "የቁጠባና ብድር አገልግሎት እንዲዳብርና እንዲስፋፋ ማድረግ፤ የአባላት ኢኮኖሚያዊ ችግሮችን በተባበረ ጥረት መከላከል፣ መቋቋም፤ አባላት ስለ ገንዘብ ቁጠባና ብድር የኀብረት ሥራ ማኀበር ጠቀሜታና አገልግሎት ትምህርትና ስልጠና እንዲያገኙ ማድረግ።",
              vision: data?.vision || "በአባል አገልግሎት የላቀ ብቃትና በፋይናንሳዊ አቅም ግንባታ የሚታወቅ በክልሉ ግንባር ቀደም ዲጂታል SACCO መሆን።",
              loanProducts: data?.loanProducts || [
                { name: 'የመኪና ግዢ ብድር', description: 'ለመኪና ግዢ የሚውል ብድር', interestRate: '12%', surcharge: '2%', maxDuration: 60, features: 'ተስተካከለ እና ያልዘገየ የቁጠባ እና የአክስዮን መጠን 4 እጥፍ፤ የቤት ካርታ፤ መኪና ሊብሬ፤ የባንክ ሼር ሰርተፍኬት፤ የጠለፋ /የአባል /የደሞዝ ዋስ ያስፈልጋል።' },
                { name: 'የቤት ግዢ ወይም ማደሻ ብድር', description: 'ለቤት መግዣ መስሪያ ወይም ማደሻ የሚውል ብድር', interestRate: '10%', surcharge: '2%', maxDuration: 120, features: 'ተስተካከለ እና ያልዘገየ የቁጠባ እና የአክስዮን መጠን 4 እጥፍ፤ የቤት ካርታ፤ የባንክ ሼር ሰርተፍኬት፤ የደሞዝ ዋስ ያስፈልጋል።' },
                { name: 'የንግድ ማስጀመሪያ ወይም ማስፋፊያ ብድር', description: 'ለንግድ ማስጀመሪያ ወይም ማስፋፊያ የሚውል ብድር', interestRate: '14%', surcharge: '2%', maxDuration: 36, features: 'ተስተካከለ እና ያልዘገየ የቁጠባ እና የአክስዮን መጠን 4 እጥፍ፤ የንግድ ፈቃድ፤ የንብረት ዋስትና ያስፈልጋል።' },
                { name: 'ማህበራዊ አገልግሎቶች ብድር', description: 'ለትምህርት፤ ለክርስትና፤ ለሰርግ፤ ለሃዘን እና ለሌሎች ማህበራዊ ጉዳዮች የሚውል ብድር', interestRate: '8%', surcharge: '1%', maxDuration: 12, features: 'ተስተካከለ እና ያልዘገየ የቁጠባ እና የአክስዮን መጠን 4 እጥፍ፤ የአባል ዋስትና ያስፈልጋል።' }
              ],
              savingsProducts: [
                { name: 'መደበኛ ቁጠባ', rate: '7%' },
                { name: 'የጊዜ ገደብ ተቀማጭ', rate: '12% - 15%' }
              ],
              teamMembers: data?.teamMembers || [
                { name: "Sirak", role: "CEO & Founder", img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400" },
                { name: "Martha Solomon", role: "COO", img: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400" },
                { name: "Samuel Bekele", role: "Head of Tech", img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400" },
                { name: "Hana Girma", role: "CFO", img: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=400" }
              ],
              testimonials: data?.testimonials || [
                { name: "Abebe Kebede", role: 'testi_role_1', quote: 'testi_quote_1', img: "https://i.pravatar.cc/150?u=abebe" },
                { name: "Sara Tadesse", role: 'testi_role_2', quote: 'testi_quote_2', img: "https://i.pravatar.cc/150?u=sara" },
                { name: "Dawit Mengistu", role: 'testi_role_3', quote: 'testi_quote_3', img: "https://i.pravatar.cc/150?u=dawit" }
              ],
              footerInfo: data?.footerInfo || {
                address: "44 ኪሎ ከናዝሬት ጀርባ አዲስ አራት ኪሎ የንግድ ማዕከል ህንፃ ላይ 3ኛ ፎቅ ቢሮ ቁጥር 301",
                phone: "+251 9 05 05 11 11",
                email: "support@amarach.com",
                socials: {
                  facebook: "https://facebook.com/amarach",
                  twitter: "https://twitter.com/amarach",
                  linkedin: "https://linkedin.com/company/amarach"
                }
              }
            }, { merge: true });
            */
          } catch (writeErr) {
            console.warn('Failed to pre-populate default system configuration setting (offline?):', writeErr);
          }
        }
      } catch (err) {
        console.error('Error initializing system config setting (using locally-saved cache configurations):', err);
      }
    };
    initConfig();
  }, []);

  const userEmail = user?.email?.toLowerCase();
  const isHardcodedAdmin = userEmail === 'hirasoftwareaddis@gmail.com' || userEmail === 'jonmersha@gmail.com';

  const authValue = React.useMemo(() => {
    const role = profile?.role || (isHardcodedAdmin ? 'super admin' : 'visitor');
    return {
      user,
      profile,
      loading,
      isSuperAdmin: role === 'super admin' || isHardcodedAdmin,
      isAdmin: role === 'admin' || role === 'super admin' || isHardcodedAdmin,
      isStaff: role === 'staff' || role === 'admin' || role === 'super admin' || isHardcodedAdmin,
      isBlogger: role === 'blogger' || role === 'admin' || role === 'super admin' || isHardcodedAdmin,
      isMember: profile?.isMember || role === 'member' || false,
      role: role,
    };
  }, [user, profile, loading, isHardcodedAdmin]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto" />
          <p className="text-slate-500 font-medium">በማረጋገጥ ላይ...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={authValue}>
      <LanguageContext.Provider value={{ language, setLanguage, t, tEn }}>
        <PageTracker />
        {isServerDown && (
          <div className="bg-red-50 border-b border-red-200 px-4 py-3 sticky top-0 z-[100] flex items-center justify-center gap-3">
            <WifiOff className="w-5 h-5 text-red-600 animate-pulse" />
            <p className="text-red-700 font-medium text-sm sm:text-base">
              ⚠️ Unable to connect to the server. Some features may be unavailable or outdated.
            </p>
          </div>
        )}
        <Routes>
          <Route path="/" element={
            <PublicWebsite 
              onLogin={() => navigate('/login')} 
              onEnterDashboard={() => navigate('/dashboard')}
            />
          }>
            <Route index element={<Home />} />
            <Route path="products" element={<Products />} />
            <Route path="products/:id" element={<ProductDetailsPage />} />
            <Route path="equb/join/:id" element={<EqubJoinPage />} />
            <Route path="marketplace" element={<MarketplacePage />} />
            <Route path="marketplace/products" element={<MarketplaceProductsPage />} />
            <Route path="blog" element={<BlogIndex />} />
            <Route path="about" element={<About />} />
            <Route path="news" element={<NewsPage />} />
            <Route path="news/:id" element={<NewsDetailPage />} />
            <Route path="careers" element={<CareersPage />} />
            <Route path="careers/:id" element={<JobDetailsPage />} />
            <Route path="privacy-policy" element={<LegalPage title="Privacy Policy" />} />
            <Route path="terms-of-service" element={<LegalPage title="Terms of Service" />} />
            <Route path="cookie-policy" element={<LegalPage title="Cookie Policy" />} />
            <Route path="faq" element={<FaqPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="blog/:id" element={<BlogRouteWrapper />} />
            <Route path="profile" element={user ? <ProfilePage /> : <Navigate to="/login" />} />
            <Route path="membership" element={user ? <MembershipApplication onCancel={() => navigate('/profile')} onSuccess={() => navigate('/profile?tab=membership')} /> : <Navigate to="/login" />} />
          </Route>
          <Route path="/login" element={user ? <Navigate to="/" /> : <LoginPage />} />
          <Route path="/dashboard/*" element={user ? <Layout onBackToPublic={() => navigate('/')} /> : <Navigate to="/login" />} />
          <Route path="/app" element={<MobileAppLayout />}>
            <Route index element={<MobileMarketplace />} />
            <Route path="portals" element={<MobilePortals />} />
            <Route path="chat" element={<MobileChat />} />
            <Route path="info" element={<MobileInfo />} />
          </Route>
        </Routes>
        <PWAPrompt />
      </LanguageContext.Provider>
    </AuthContext.Provider>
  );
}
