export interface User {
  id: string;
  name: string;
  title: string;
  avatarUrl: string;
  verificationTier: VerificationTier;
  role: UserRole;
  isFollowedByCurrentUser?: boolean;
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

export type DealStatus = 'live' | 'closing_soon' | 'fully_funded';

export interface Deal {
  id: string;
  companyId: string;
  title: string;
  companyLogoUrl: string;
  coverImageUrl: string;
  tagline: string;
  industry: string;
  location: string;
  stage: 'Pre-Seed' | 'Seed' | 'Series A' | 'Series B';
  valuation: number;
  fundingGoal: number;
  raisedAmount: number;
  minInvestment: number;
  securityType: 'SAFE' | 'Equity' | 'Convertible Note';
  closingDate: string; // ISO date string e.g. "2024-12-31"
  leadInvestor?: {
    name: string;
    avatarUrl: string;
  };
  deckUrl: string;
  summary: string;
  highlights: string[];
  isVerified: boolean;
  status: DealStatus;
  interestedCount: number;
  reviewStatus: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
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

// --- NOTIFICATION TYPES ---
export type NotificationType = 'like' | 'comment' | 'follow';

export interface Notification {
  id: string;
  type: NotificationType;
  actor: User;
  post?: Pick<Post, 'id' | 'content'>;
  timestamp: string;
  isRead: boolean;
}

// --- WALLET TYPES ---
export interface Wallet {
  balance: number; // Stored in SAR
}


// --- NEW PROFILE TYPES ---

export type UserRole = 'entrepreneur' | 'investor' | 'company' | 'professional' | 'admin';
export type ViewType = 'home' | 'feed' | 'deals' | 'rooms' | 'chat' | 'jobs' | 'profile' | 'settings' | 'verification' | 'createDeal' | 'hiring' | 'admin';
export type VerificationTier = 'none' | 'blue' | 'gold' | 'black';
export type VerificationStatus = 'none' | 'pending' | 'approved' | 'rejected';

export interface VerificationRequest {
    id: string;
    userId: string;
    user: User;
    tier: 'blue' | 'gold';
    status: VerificationStatus;
    submittedAt: string;
    documents: {
        id_document?: string;
        business_license?: string;
    };
    rejectionReason?: string;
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
  isFollowedByCurrentUser?: boolean;
  wallet: Wallet;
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
    id: string;
    title: string;
    type: 'Full-time' | 'Part-time' | 'Contract';
    location: string;
}

export interface JobListing extends Job {
  company: User;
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


// --- HIRING / ATS TYPES ---

export interface CandidateNote {
  id: string;
  author: User;
  content: string;
  createdAt: string; // ISO Date
}

export interface InterviewFeedback {
    id: string;
    interviewer: User;
    rating: number; // e.g., 1-5
    pros: string;
    cons: string;
    recommendation: 'strong_hire' | 'hire' | 'no_hire';
    submittedAt: string; // ISO Date
}

export interface Interview {
    id: string;
    candidateId: string;
    jobId: string;
    type: 'Phone Screen' | 'Technical Interview' | 'Team Fit' | 'Final Round';
    link: string; // e.g., Google Meet link
    scheduledAt: string; // ISO Date
    interviewers: User[];
    feedback: InterviewFeedback[];
    status: 'scheduled' | 'pending_feedback' | 'completed' | 'canceled';
}

export interface CandidateAIAnalysis {
  strengths: string[];
  discussionPoints: string[];
  interviewQuestions: string[];
}

export interface Candidate {
    id: string;
    name: string;
    avatarUrl: string;
    university: string;
    degree: string;
    score: number;
    stageId: string; // Foreign key to PipelineStage
    jobId: string;   // Foreign key to JobOpening
    email: string;
    phone: string;
    resumeUrl: string;
    resumeText?: string;
    appliedDate: string; // ISO Date
    notes: CandidateNote[];
    interviews: Interview[];
    aiAnalysis?: CandidateAIAnalysis;
}

export interface PipelineStage {
    id: string;
    title: string;
    jobId: string; // Foreign key to JobOpening
    candidates?: Candidate[];
}

export interface JobOpening {
    id: string;
    companyId: string;
    title: string;
    location: string;
    type: 'Full-time' | 'Part-time' | 'Contract';
    salaryMin: number;
    salaryMax: number;
    description: string;
    requirements: { mustHave: string[]; niceToHave: string[] };
    responsibilities: string[];
    benefits: string[];
    pipeline: PipelineStage[];
    totalCandidates: number;
    newCandidates: number;
    reviewStatus: 'pending' | 'approved' | 'rejected';
    rejectionReason?: string;
    seniorityLevel?: 'Junior' | 'Mid-Level' | 'Senior' | 'Lead';
    reportingTo?: string;
    closingDate?: string; // ISO date string
}

export interface HiringDashboardData {
    jobs: JobOpening[];
}

// --- SEARCH ---
export interface GroundingChunk {
  web: {
    uri: string;
    title: string;
  };
}

export interface GroundedSearchData {
  answer: string;
  sources: GroundingChunk[];
}

export type SearchResult = 
  | { type: 'user'; data: User }
  | { type: 'deal'; data: Deal }
  | { type: 'post'; data: Post }
  | { type: 'grounded_search'; data: GroundedSearchData };

// --- ADMIN ---
export interface AdminDashboardStats {
    pendingVerifications: number;
    pendingDeals: number;
    pendingJobs: number;
    totalUsers: number;
    totalDeals: number;
    totalJobs: number;
}