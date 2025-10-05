import type { User, Post, Deal, Room, Comment, EntrepreneurProfile, InvestorProfile, CompanyProfile, ProfessionalProfile, PortfolioItem, Conversation } from './types';

// NOTE: Most mock data has been removed as the app now fetches data from a real API.
// Some data might be kept for isolated component testing or as placeholders.

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'خالد الأحمدي', title: 'مؤسس, شركة رؤية تك', avatarUrl: 'https://i.pravatar.cc/100?img=8', verificationTier: 'blue', role: 'entrepreneur' },
  { id: 'u2', name: 'فاطمة الزهراني', title: 'مستثمرة ملائكية', avatarUrl: 'https://i.pravatar.cc/100?img=5', verificationTier: 'black', role: 'investor' },
  { id: 'u3', name: 'يوسف المصري', title: 'خبير تسويق رقمي', avatarUrl: 'https://i.pravatar.cc/100?img=12', verificationTier: 'none', role: 'professional' },
  { id: 'u4', name: 'شركة حلول المستقبل', title: 'حلول برمجية مبتكرة', avatarUrl: 'https://picsum.photos/seed/logo2/100/100', verificationTier: 'gold', role: 'company' },
];
