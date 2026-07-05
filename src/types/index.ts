import { Timestamp } from '../lib/db';

export type UserRole = 'super admin' | 'admin' | 'staff' | 'blogger' | 'member' | 'visitor';

export interface LoanProduct {
  name: string;
  description: string;
  interestRate: string;
  surcharge: string;
  maxDuration: number;
  features: string;
  image?: string;
}

export interface TeamMember {
  name: string;
  role: string;
  img: string;
}

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  img: string;
  role_en?: string;
  role_am?: string;
  role_om?: string;
  quote_en?: string;
  quote_am?: string;
  quote_om?: string;
}

export interface SavingsProduct {
  name: string;
  rate: string;
}

export interface License {
  issuingOrgan: string;
  subject: string;
  imageUrl: string;
  uniqueNumber: string;
}

export interface AboutPageConfig {
  heroImage?: string;
  storyTitle?: string;
  storyDescription?: string;
  storyImage?: string;
  missionTitle?: string;
  missionDescription?: string;
  visionTitle?: string;
  visionDescription?: string;
  regulatoryTitle?: string;
  regulatoryBadge?: string;
  regulatoryDescription?: string;
  licenseNumber?: string;
  regulatoryImage1?: string;
  regulatoryImage2?: string;
  licenses?: License[];
  valuesTitle?: string;
  managementTitle?: string;
  boardTitle?: string;
  testimonialsTitle?: string;
  orgStructureTitle?: string;
  orgStructureDescription?: string;
}

export interface HomeStats {
  customersReached?: string;
  loansFinanced?: string;
  totalSavings?: string;
  branchesOpened?: string;
}

export interface SystemConfig {
  mission: string;
  vision: string;
  history?: string;
  aboutPage?: AboutPageConfig;
  homeStats?: HomeStats;
  homePageContent?: Record<string, string>;
  loanProducts: LoanProduct[];
  savingsProducts?: SavingsProduct[];
  teamMembers?: TeamMember[];
  boardMembers?: TeamMember[];
  testimonials?: Testimonial[];
  heroSlides?: {
    title: string;
    subtitle: string;
    image: string;
    cta: string;
    badge: string;
    link?: string;
  }[];

  footerInfo?: {
    address: string;
    phone: string;
    email: string;
    socials: {
      facebook?: string;
      twitter?: string;
      linkedin?: string;
      googlePlus?: string;
      instagram?: string;
      telegram?: string;
      whatsapp?: string;
    };
  };
  publicSectionsVisibility?: {
    hero: boolean;
    trust: boolean;
    metrics: boolean;
    whyChooseUs: boolean;
    testimonials: boolean;
    ctas: boolean;
    blog?: boolean;
    pageProducts?: boolean;
    pageBlog?: boolean;
    pageAbout?: boolean;
    pageFaq?: boolean;
    pageContact?: boolean;
    pageEqub?: boolean;
    pageMarketplace?: boolean;
    aboutHero?: boolean;
    aboutRegulatory?: boolean;
    aboutValues?: boolean;
    aboutStructure?: boolean;
    aboutManagement?: boolean;
    aboutBoard?: boolean;
    aboutTestimonials?: boolean;
    productsHero?: boolean;
    productsList?: boolean;
    blogHero?: boolean;
    blogList?: boolean;
    faqHero?: boolean;
    faqList?: boolean;
    contactInfo?: boolean;
    contactForm?: boolean;
  };
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: UserRole;
  kycStatus: 'pending' | 'verified' | 'rejected';
  isMember: boolean;
  membershipStatus: 'none' | 'pending' | 'approved' | 'rejected' | 'suspended';
  lastLogin: Timestamp;
  totalVisits: number;
  location?: string;
  createdAt: Timestamp;
  membershipApplication?: any;
  canEditProfile?: boolean;
}

export interface SavingsAccount {
  id: string;
  userId: string;
  balance: number;
  type: 'regular' | 'fixed' | 'education';
  updatedAt: Timestamp;
}

export interface LoanApplication {
  id: string;
  userId: string;
  userName?: string;
  userPhoto?: string;
  amount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected' | 'disbursed' | 'repaid';
  interestRate: number;
  durationMonths: number;
  appliedAt: Timestamp;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'deposit' | 'withdrawal' | 'loan_repayment' | 'loan_disbursement';
  description: string;
  timestamp: Timestamp;
}

export interface MembershipApplication {
  id: string;
  userId: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  address: string;
  occupation: string;
  monthlyIncome: number;
  monthlySavingsGoal: number;
  photoURL: string;
  idCardURL: string;
  idCardBackURL?: string;
  guarantors: {
    name: string;
    phone: string;
    relationship: string;
  }[];
  status: 'pending' | 'approved' | 'rejected' | 'suspended';
  appliedAt: Timestamp;
}

export interface Partner {
  id: string;
  name: string;
  logoURL: string;
  order?: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

export interface BlogMedia {
  type: 'image' | 'video';
  url: string;
  caption?: string;
}

export interface BlogReference {
  title: string;
  url: string;
}

export interface BlogPost {
  id: string;
  title: string;
  titleAm?: string;
  excerpt: string;
  excerptAm?: string;
  content: string;
  contentAm?: string;
  date: string;
  category: string;
  categoryAm?: string;
  image: string;
  media?: BlogMedia[];
  references?: BlogReference[];
  authorId?: string;
  authorName?: string;
  authorImage?: string;
  authorEmail?: string;
}

export interface NewsUpdate {
  id: string;
  title: string;
  content: string;
  imageUrl?: string;
  type: 'notification' | 'update' | 'news';
  status: 'published' | 'draft';
  targetAudience: 'all' | 'members' | 'staff';
  createdAt: any; // Firestore Timestamp
}

export interface JobPosting {
  id?: string;
  title: string;
  department: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'internship';
  description: string;
  status: 'open' | 'closed';
  createdAt: any;
}

export interface BlogComment {
  id?: string;
  blogId: string;
  userId: string;
  authorName: string;
  authorPhotoURL?: string;
  content: string;
  parentId: string | null;
  createdAt: any; // Firestore Timestamp
  updatedAt: any;
}

export interface Advertisement {
  id: string;
  title: string;
  content: string;
  link?: string;
  linkText?: string;
  imageUrl?: string;
  active: boolean;
  textColor?: string;
  backgroundColor?: string;
  createdAt: any; // Firestore Timestamp
  placement?: 'top' | 'featured' | 'both';
}

export interface EqubMember {
  id: string;
  userId?: string;
  name: string;
  phone?: string;
  isDrawn: boolean;
  drawnRound: number | null;
  kycVerified: boolean;
  bankLinked: boolean;
  hasDefaulted: boolean;
  trustScore: number;
  status?: 'pending' | 'approved' | 'rejected';
}

export interface EqubPayment {
  round: number;
  paidMemberIds: string[];
}

export interface Equb {
  id?: string;
  creatorId: string;
  name: string;
  paymentAmount: number;
  poolSize: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  nextDrawDate: string;
  status: 'pending' | 'active' | 'completed';
  currentRound: number;
  members: EqubMember[];
  payments: EqubPayment[];
}
