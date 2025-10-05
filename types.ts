export interface User {
  id: string;
  name: string;
  title: string;
  avatarUrl: string;
  verificationTier: VerificationTier;
  role: UserRole;
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  timestamp: string;
}

export interface Post {
  id:string;
  author: User;
  content: string;
  imageUrl?: string;
  likes: string[]; // Array of user IDs
  comments: Comment[];
  shares: number;
  timestamp: string;
}

export interface Deal {
  id: string;
  title: string;
  description: string;
  industry: string;
  fundingGoal: string;
  companyLogoUrl: string;
}

export interface Room {
  id: string;
  topic: string;
  speakers: User[];
  listenersCount: number;
}

// --- CHAT TYPES ---
export type MessageType = 'text' | 'image';

export interface Attachment {
  url: string;
  type: 'image';
  name: string;
}

export interface ChatMessage {
  id: string;
  author: User;
  content: string;
  timestamp: string;
  type: MessageType;
  attachment?: Attachment;
  readBy: string[];
}

export interface Conversation {
  id: string;
  type: 'private' | 'group';
  name?: string; // For group chats
  participants: User[];
  messages: ChatMessage[];
  unreadCount: number;
}


// --- NEW PROFILE TYPES ---

export type UserRole = 'entrepreneur' | 'investor' | 'company' | 'professional';
export type ViewType = 'home' | 'feed' | 'deals' | 'rooms' | 'chat' | 'jobs' | 'profile' | 'settings' | 'verification';
export type VerificationTier = 'none' | 'blue' | 'gold' | 'black';
export type VerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

export interface VerificationRequest {
    id: string;
    userId: string;
    tier: 'blue' | 'gold';
    status: VerificationStatus;
    submittedAt: string;
    documents: {
        id_document?: string;
        business_license?: string;
    };
}


// Base Profile
export interface BaseProfile {
  user: User;
  bannerUrl: string;
  bio: string;
  country: string;
  connectionsCount: number;
  followersCount: number;
  verificationTier: VerificationTier;
}

// Entrepreneur Profile
export interface Milestone {
  date: string;
  description: string;
}
export interface EntrepreneurProfile extends BaseProfile {
  role: 'entrepreneur';
  startupName: string;
  stage: 'idea' | 'MVP' | 'seed' | 'seriesA';
  sector: string;
  website: string;
  traction: {
    mrr: number;
    users: number;
    growthPercentage: number;
  };
  milestones: Milestone[];
  funding: {
    amountSought: number;
    useOfFunds: string;
    deckUrl: string;
  };
}

// Investor Profile
export interface PortfolioItem {
  companyName: string;
  role: string;
  year: number;
  url: string;
  logoUrl: string;
}
export interface InvestorProfile extends BaseProfile {
  role: 'investor';
  thesis: {
    checkSizeMin: number;
    checkSizeMax: number;
    sectors: string[];
    geoFocus: string[];
    stageFocus: ('idea' | 'MVP' | 'seed' | 'seriesA')[];
    note: string;
  };
  portfolio: PortfolioItem[];
  bookingLink?: string;
}

// Company Profile
export interface CompanyMember {
    user: User;
    title: string;
}
export interface Product {
    name: string;
    description: string;
    link: string;
}
export interface Job {
    title: string;
    type: 'Full-time' | 'Part-time' | 'Contract';
    location: string;
}

export interface AIAgentConfig {
    enabled: boolean;
    systemInstruction: string;
}

export interface CompanyProfile extends BaseProfile {
  role: 'company';
  companyName: string;
  handle: string;
  sector: string;
  size: string; // e.g., "11-50 employees"
  website: string;
  team: CompanyMember[];
  products: Product[];
  jobs: Job[];
  aiAgent?: AIAgentConfig;
}

// Professional Profile
export interface Service {
    title: string;
    rate: string; // e.g., "$100/hr" or "Per Project"
    description: string;
}
export interface ProfessionalProfile extends BaseProfile {
  role: 'professional';
  skills: string[];
  yearsOfExperience: number;
  availability: 'immediate' | 'part-time' | 'full-time';
  services: Service[];
}

export type AnyProfile = EntrepreneurProfile | InvestorProfile | CompanyProfile | ProfessionalProfile;