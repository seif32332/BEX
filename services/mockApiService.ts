// This file simulates a real backend API service.
// It holds data in memory, processes mutations, and emits events for real-time updates.

import { socketService } from './socketService';
// FIX: Added PipelineStage to the import list to resolve 'Cannot find name' error.
import type { Post, Comment, User, AnyProfile, VerificationRequest, Conversation, JobListing, Notification, Deal, JobOpening, Candidate, CandidateNote, Interview, InterviewFeedback, Wallet, SearchResult, ChatMessage, Attachment, UserRole, ViewType, VerificationTier, VerificationStatus, BaseProfile, Milestone, EntrepreneurProfile, PortfolioItem, InvestorProfile, CompanyMember, Product, Job, AIAgentConfig, CompanyProfile, Service, ProfessionalProfile, PipelineStage, AdminDashboardStats, CandidateAIAnalysis } from "../types";
import { generateAgentResponse, performGroundedSearch, analyzeCandidate } from './geminiService';

// --- MOCK DATABASE ---
let MOCK_USERS: User[] = [
  { id: 'user-1-entrepreneur', name: 'علي الأحمد', title: 'مؤسس, Flow', avatarUrl: `https://i.pravatar.cc/150?u=user-1`, verificationTier: 'gold', role: 'entrepreneur', isFollowedByCurrentUser: true },
  { id: 'user-2-investor', name: 'فاطمة الزهراء', title: 'مستثمر ملائكي', avatarUrl: `https://i.pravatar.cc/150?u=user-2`, verificationTier: 'blue', role: 'investor', isFollowedByCurrentUser: false },
  { id: 'user-3-company', name: 'شركة التقنية المبتكرة', title: 'تكنولوجيا المعلومات', avatarUrl: `https://i.pravatar.cc/150?u=user-3`, verificationTier: 'gold', role: 'company' },
  { id: 'user-4-professional', name: 'خالد عبدالله', title: 'مصمم واجهات استخدام', avatarUrl: `https://i.pravatar.cc/150?u=user-4`, verificationTier: 'none', role: 'professional' },
  { id: 'user-5-investor', name: 'سارة مراد', title: 'شريك, VC Ventures', avatarUrl: `https://i.pravatar.cc/150?u=user-5`, verificationTier: 'black', role: 'investor', isFollowedByCurrentUser: true },
  { id: 'user-6-company', name: 'Bex', title: 'شبكة مهنية', avatarUrl: `https://i.pravatar.cc/150?u=user-6`, verificationTier: 'gold', role: 'company' },
  { id: 'user-admin', name: 'مدير المنصة', title: 'مشرف', avatarUrl: `https://i.pravatar.cc/150?u=admin`, verificationTier: 'black', role: 'admin' },
];

let MOCK_POSTS: Post[] = [
  { id: 'post-1', author: MOCK_USERS[0], content: 'متحمس للإعلان عن جولتنا الاستثمارية الجديدة! نحن نغير مستقبل التكنولوجيا المالية.', imageUrl: 'https://images.unsplash.com/photo-1600096194534-95cf5ece1469?q=80&w=800', likes: ['user-2-investor', 'user-5-investor'], comments: [], shares: 12, timestamp: 'منذ 5 دقائق' },
  { id: 'post-2', author: MOCK_USERS[1], content: 'أبحث دائمًا عن الشركات الناشئة المبتكرة في مجال التكنولوجيا النظيفة. إذا كنت تبني شيئًا مثيرًا للاهتمام، فتواصل معي.', likes: [], comments: [], shares: 5, timestamp: 'منذ ساعتين' },
  { id: 'post-3', author: MOCK_USERS[5], content: 'يسرنا في Bex الإعلان عن إطلاق ميزة "الغرف الصناعية" الجديدة. انضموا للنقاشات المباشرة مع قادة الفكر في مختلف القطاعات. #Bex #تواصل #ابتكار', likes: ['user-1-entrepreneur', 'user-2-investor', 'user-4-professional'], comments: [{id: 'c-1', author: MOCK_USERS[0], content: "ميزة رائعة! بالتوفيق.", timestamp: "منذ ساعة"}], shares: 25, timestamp: 'منذ 5 ساعات' },
];

let MOCK_DEALS: Deal[] = [
    // FIX: Added missing 'reviewStatus' property to satisfy the Deal type.
    { id: 'deal-1', companyId: 'user-1-entrepreneur', title: 'جولة تمويلية (Seed) لشركة Flow', companyLogoUrl: `https://i.pravatar.cc/150?u=user-1`, coverImageUrl: 'https://images.unsplash.com/photo-1556740738-b6a63e27c4df?w=800', tagline: 'منصة لإدارة التدفقات النقدية للشركات الصغيرة والمتوسطة', industry: 'تقنية مالية', location: 'الرياض, السعودية', stage: 'Seed', valuation: 5000000, fundingGoal: 500000, raisedAmount: 150000, minInvestment: 25000, securityType: 'SAFE', closingDate: '2024-12-31', leadInvestor: { name: MOCK_USERS[4].name, avatarUrl: MOCK_USERS[4].avatarUrl}, deckUrl: '#', summary: 'Flow هي منصة SaaS تساعد الشركات على التنبؤ بتدفقاتها النقدية وتحسينها. نستهدف سوقًا ضخمًا ونموًا سريعًا.', highlights: ['فريق ذو خبرة عالية', 'منتج أولي مثبت', 'شراكات استراتيجية'], isVerified: true, status: 'live', interestedCount: 42, reviewStatus: 'approved' },
    // FIX: Added missing 'reviewStatus' property to satisfy the Deal type.
    { id: 'deal-2', companyId: 'user-3-company', title: 'جولة تمويلية (Series A) لشركة InnovateTech', companyLogoUrl: `https://i.pravatar.cc/150?u=user-3`, coverImageUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800', tagline: 'حلول ذكاء اصطناعي لتحسين كفاءة المصانع', industry: 'ذكاء اصطناعي', location: 'دبي, الإمارات', stage: 'Series A', valuation: 25000000, fundingGoal: 5000000, raisedAmount: 4800000, minInvestment: 100000, securityType: 'Equity', closingDate: '2024-10-15', deckUrl: '#', summary: 'نقدم حلولاً تعتمد على الذكاء الاصطناعي لتقليل الهدر وزيادة الإنتاجية في القطاع الصناعي.', highlights: ['عقود مع شركات كبرى', 'براءة اختراع مسجلة', 'نمو سنوي 300%'], isVerified: true, status: 'closing_soon', interestedCount: 18, reviewStatus: 'approved' },
];

let MOCK_ROOMS: any[] = [
    { id: 'room-1', topic: 'مستقبل التكنولوجيا المالية في الشرق الأوسط', speakers: [MOCK_USERS[0], MOCK_USERS[1], MOCK_USERS[4]], listenersCount: 128 },
    { id: 'room-2', topic: 'استراتيجيات النمو للشركات الناشئة B2B', speakers: [MOCK_USERS[2], MOCK_USERS[5]], listenersCount: 76 },
];

let MOCK_NOTIFICATIONS: Notification[] = [
    { id: 'notif-1', type: 'follow', actor: MOCK_USERS[1], timestamp: 'منذ 10 دقائق', isRead: false },
    { id: 'notif-2', type: 'like', actor: MOCK_USERS[4], post: { id: 'post-3', content: 'يسرنا في Bex الإعلان...' }, timestamp: 'منذ 30 دقيقة', isRead: false },
    { id: 'notif-3', type: 'comment', actor: MOCK_USERS[0], post: { id: 'post-3', content: 'يسرنا في Bex الإعلان...' }, timestamp: 'منذ ساعة', isRead: true },
];

let MOCK_PROFILES: AnyProfile[] = MOCK_USERS.map((user): AnyProfile => {
    const base: BaseProfile = { user, bannerUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=1200', bio: 'رائد أعمال شغوف ببناء منتجات تغير العالم.', country: 'الرياض, السعودية', connectionsCount: 120, followersCount: 540, verificationTier: user.verificationTier, wallet: { balance: 150000 }, isFollowedByCurrentUser: user.isFollowedByCurrentUser };
    if (user.role === 'entrepreneur') return { ...base, role: 'entrepreneur', startupName: 'Flow', stage: 'seed', sector: 'FinTech', website: 'https://flow.sa', traction: { mrr: 15000, users: 1200, growthPercentage: 25 }, milestones: [{date: '2023-01-01', description: 'تأسيس الشركة'}], funding: { amountSought: 500000, useOfFunds: 'تطوير المنتج والتسويق', deckUrl: '#' } };
    if (user.role === 'investor') return { ...base, role: 'investor', thesis: { checkSizeMin: 50000, checkSizeMax: 250000, sectors: ['FinTech', 'CleanTech'], geoFocus: ['MENA'], stageFocus: ['seed'], note: 'أؤمن بالفرق القوية التي تحل مشاكل حقيقية.'}, portfolio: [] };
    if (user.role === 'company') return { ...base, role: 'company', companyName: user.name, handle: '@innovate', sector: 'IT', size: '11-50', website: 'https://innovate.com', team: [], products: [], jobs: [], aiAgent: { enabled: user.id === 'user-3-company', systemInstruction: "You are a helpful assistant for InnovateTech." } };
    if (user.role === 'admin') return { ...base, role: 'professional', skills: [], yearsOfExperience: 0, availability: 'full-time', services: [] }; // Admin uses professional profile for now
    return { ...base, role: 'professional', skills: ['UI/UX Design', 'Figma'], yearsOfExperience: 5, availability: 'full-time', services: [] };
});

let MOCK_CONVERSATIONS: Conversation[] = [
    { id: 'convo-1', type: 'private', name: 'فاطمة الزهراء', participants: [MOCK_USERS[0], MOCK_USERS[1]], messages: [{id: 'msg-1', author: MOCK_USERS[0], content: 'مرحباً فاطمة، اطلعت على ملفك وأعجبت بخبرتك في التكنولوجيا المالية. هل يمكننا الحديث؟', timestamp: '10:30 ص', type: 'text', readBy: []}], unreadCount: 1 },
    { id: 'convo-2', type: 'private', name: 'خالد عبدالله', participants: [MOCK_USERS[0], MOCK_USERS[3]], messages: [{id: 'msg-2', author: MOCK_USERS[3], content: 'أهلاً علي، بالتأكيد. تصميم الواجهات هو شغفي.', timestamp: '11:15 ص', type: 'text', readBy: []}], unreadCount: 0 },
];

let MOCK_HIRING_DATA: { jobs: JobOpening[] } = {
    jobs: [
        { 
            id: 'job-1', 
            companyId: 'user-3-company', 
            title: 'Senior Frontend Engineer', 
            location: 'الرياض (عن بعد)', 
            type: 'Full-time', 
            salaryMin: 18000, 
            salaryMax: 25000, 
            description: 'نبحث عن مهندس واجهات أمامية ذو خبرة للانضمام إلى فريقنا وبناء الجيل القادم من منصتنا.', 
            requirements: { mustHave: ['React', 'TypeScript', 'TailwindCSS'], niceToHave: ['Next.js', 'GraphQL'] }, 
            responsibilities: ['تطوير واجهات مستخدم تفاعلية', 'التعاون مع المصممين ومديري المنتجات', 'كتابة اختبارات للشيفرة المصدرية'], 
            benefits: ['تأمين صحي شامل', 'ساعات عمل مرنة', 'ميزانية للتطوير المهني'], 
            totalCandidates: 5, 
            newCandidates: 2, 
            reviewStatus: 'approved',
            seniorityLevel: 'Senior',
            reportingTo: 'Head of Engineering',
            closingDate: '2024-12-15',
            pipeline: [
                 { id: 'stage-1', title: 'Applied', jobId: 'job-1', candidates: [{id: 'cand-1', name: 'سالم الغامدي', avatarUrl: 'https://i.pravatar.cc/150?u=cand-1', university: 'KSU', degree: 'CS', score: 4.8, stageId: 'stage-1', jobId: 'job-1', email: 'salem@example.com', phone: '966501234567', resumeUrl: '#', resumeText: 'خبير في React و TypeScript مع خبرة 5 سنوات في بناء تطبيقات ويب قابلة للتوسع. شغوف بتجربة المستخدم.', appliedDate: new Date().toISOString(), notes: [], interviews: []}] },
                 { id: 'stage-2', title: 'Screening', jobId: 'job-1', candidates: [] },
            ] 
        },
    ]
};

const MOCK_VERIFICATION_REQUESTS: Record<string, VerificationRequest> = {};

const db = {
    users: MOCK_USERS,
    posts: MOCK_POSTS,
    deals: MOCK_DEALS,
    rooms: MOCK_ROOMS,
    notifications: MOCK_NOTIFICATIONS,
    profiles: MOCK_PROFILES,
    conversations: MOCK_CONVERSATIONS,
    hiring: MOCK_HIRING_DATA,
    verificationRequests: MOCK_VERIFICATION_REQUESTS,
};

let currentUserId: string | null = 'user-admin'; // Default logged-in user

const findUser = (id: string): User | undefined => db.users.find(u => u.id === id);
const findProfile = (id: string): AnyProfile | undefined => db.profiles.find(p => p.user.id === id);

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const mockApi = {
    // --- AUTH ---
    auth: {
        async checkSession(): Promise<User | null> {
            await delay(200);
            if (!currentUserId) return null;
            const user = findUser(currentUserId);
            if (user) return user;
            throw new Error("Unauthorized");
        },
        async login({ email, password }: {email: string, password: string}): Promise<User> {
            await delay(500);
            const user = db.users.find(u => u.name.split(' ')[0].toLowerCase() + '@bex.com' === email.toLowerCase());
            if (user && password === 'password') {
                currentUserId = user.id;
                return user;
            }
            throw new Error("Unauthorized");
        },
        async logout(): Promise<void> {
            currentUserId = null;
            return;
        }
    },

    // --- POSTS ---
    async fetchPosts(): Promise<Post[]> { return [...db.posts].reverse(); },
    async createPost({ content, imageUrl }: { content: string, imageUrl?: string }): Promise<Post> {
        if (!currentUserId) throw new Error("Not authenticated");
        const author = findUser(currentUserId)!;
        const newPost: Post = { id: `post-${Date.now()}`, author, content, imageUrl, likes: [], comments: [], shares: 0, timestamp: 'الآن' };
        db.posts.push(newPost);
        socketService.emit('posts-updated', [...db.posts].reverse());
        return newPost;
    },
    async toggleLike(postId: string): Promise<Post> {
        if (!currentUserId) throw new Error("Not authenticated");
        const post = db.posts.find(p => p.id === postId);
        if (post) {
            const index = post.likes.indexOf(currentUserId);
            if (index > -1) post.likes.splice(index, 1);
            else post.likes.push(currentUserId);
            socketService.emit('posts-updated', [...db.posts].reverse());
            return post;
        }
        throw new Error("Post not found");
    },
    async addComment({ postId, content }: { postId: string, content: string }): Promise<Comment> {
        if (!currentUserId) throw new Error("Not authenticated");
        const post = db.posts.find(p => p.id === postId);
        const author = findUser(currentUserId)!;
        const newComment: Comment = { id: `c-${Date.now()}`, author, content, timestamp: 'الآن' };
        if (post) {
            post.comments.push(newComment);
            socketService.emit('posts-updated', [...db.posts].reverse());
            return newComment;
        }
        throw new Error("Post not found");
    },
    async sharePost(postId: string): Promise<Post> {
        const post = db.posts.find(p => p.id === postId);
        if (post) {
            post.shares++;
            socketService.emit('posts-updated', [...db.posts].reverse());
            return post;
        }
        throw new Error("Post not found");
    },

    // --- USERS / PROFILES ---
    async fetchProfile(userId: string): Promise<AnyProfile> { 
        const profile = findProfile(userId);
        if (profile) return profile;
        throw new Error("Profile not found");
    },
    async updateProfile(userId: string, data: Partial<AnyProfile>): Promise<AnyProfile> {
        const profileIndex = db.profiles.findIndex(p => p.user.id === userId);
        if (profileIndex > -1) {
            const currentProfile = db.profiles[profileIndex];
            // This spread creates a messy type, but we'll manage it with casts.
            const updatedProfile = { ...currentProfile, ...data };
            
            if (data.user) {
                updatedProfile.user = { ...currentProfile.user, ...data.user };
            }
            
            // FIX: Use 'in' operator to check for property existence on the partial type.
            // Cast `updatedProfile` and `data` to handle the investor-specific 'thesis' property.
             if (currentProfile.role === 'investor' && 'thesis' in data && data.thesis) {
                (updatedProfile as InvestorProfile).thesis = { ...(currentProfile as InvestorProfile).thesis, ...(data as Partial<InvestorProfile>).thesis };
            }

            // FIX: Cast the merged object back to AnyProfile.
            // The logic assumes the incoming `data` is valid for the `currentProfile`'s role.
            db.profiles[profileIndex] = updatedProfile as AnyProfile;
            socketService.emit('profile-updated', db.profiles[profileIndex]);
            return db.profiles[profileIndex];
        }
        throw new Error("Profile not found");
    },
    async fetchSuggestedUsers(): Promise<User[]> { return db.users.filter(u => u.id !== currentUserId && !u.isFollowedByCurrentUser); },
    async followUser(userId: string): Promise<AnyProfile> {
        const user = findUser(userId);
        if (user) user.isFollowedByCurrentUser = true;
        const profile = findProfile(userId);
        if (profile) {
            profile.isFollowedByCurrentUser = true;
            socketService.emit('profile-updated', profile);
            return profile;
        }
        throw new Error("Profile not found");
    },
    async unfollowUser(userId: string): Promise<AnyProfile> {
        const user = findUser(userId);
        if (user) user.isFollowedByCurrentUser = false;
        const profile = findProfile(userId);
        if (profile) {
            profile.isFollowedByCurrentUser = false;
            socketService.emit('profile-updated', profile);
            return profile;
        }
        throw new Error("Profile not found");
    },
    async fetchTeamMembers(): Promise<User[]> {
        return db.users.filter(u => u.role !== 'investor');
    },

    // --- DEALS ---
    async fetchDeals(): Promise<Deal[]> { return db.deals; },
    async fetchDealById(id: string): Promise<Deal> { 
        const deal = db.deals.find(d => d.id === id);
        if(deal) return deal;
        throw new Error("Deal not found");
    },
    // FIX: Updated createDeal signature and implementation to handle review status on the backend.
    async createDeal(dealData: Omit<Deal, 'id' | 'companyId' | 'companyLogoUrl' | 'raisedAmount' | 'interestedCount' | 'isVerified' | 'status' | 'reviewStatus' | 'rejectionReason'>): Promise<Deal> {
        if (!currentUserId) throw new Error("Not authenticated");
        const currentUser = findUser(currentUserId)!;
        const newDeal: Deal = { ...dealData, id: `deal-${Date.now()}`, companyId: currentUser.id, companyLogoUrl: currentUser.avatarUrl, raisedAmount: 0, interestedCount: 0, isVerified: false, status: 'live', reviewStatus: 'pending' };
        db.deals.unshift(newDeal);
        socketService.emit('deals-updated', [...db.deals]);
        return newDeal;
    },
    async investInDeal({dealId, amount}: {dealId: string, amount: number}): Promise<{ deal: Deal, wallet: Wallet }> {
        if (!currentUserId) throw new Error("Not authenticated");
        const deal = db.deals.find(d => d.id === dealId);
        const profile = findProfile(currentUserId);
        if (deal && profile) {
            deal.raisedAmount += amount;
            profile.wallet.balance -= amount;
            socketService.emit('deals-updated', [...db.deals]);
            socketService.emit('profile-updated', profile);
            return { deal, wallet: profile.wallet };
        }
         throw new Error("Deal or profile not found");
    },
    async fetchFeaturedDeals(): Promise<Deal[]> { return db.deals.slice(0, 2); },
    async fetchDealsByCompany(companyId: string): Promise<Deal[]> { return db.deals.filter(d => d.companyId === companyId); },

    // --- CHAT ---
    async fetchConversations(): Promise<Conversation[]> { return db.conversations; },
    async sendMessage({ conversationId, content, attachment: file }: { conversationId: string; content: string; attachment: File | null }): Promise<ChatMessage> {
        if (!currentUserId) throw new Error("Not authenticated");
        const conversation = db.conversations.find(c => c.id === conversationId);
        if (!conversation) throw new Error("Conversation not found");

        let attachmentData: Attachment | undefined;
        if (file) {
            attachmentData = { url: URL.createObjectURL(file), type: 'image', name: file.name };
        }

        const newMessage: ChatMessage = {
            id: `msg-${Date.now()}`,
            author: findUser(currentUserId)!,
            content,
            timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
            type: file ? 'image' : 'text',
            attachment: attachmentData,
            readBy: [currentUserId]
        };
        conversation.messages.push(newMessage);
        socketService.emit('conversations-updated', [...db.conversations]);
        
        const otherParticipant = conversation.participants.find(p => p.id !== currentUserId)!;
        const otherProfile = findProfile(otherParticipant.id)!;
        if (otherProfile.role === 'company' && otherProfile.aiAgent?.enabled) {
            await delay(1200);
            const history = conversation.messages.slice(-5);
            const responseText = await generateAgentResponse(otherProfile.aiAgent.systemInstruction, history, currentUserId);
            const agentMessage: ChatMessage = {
                id: `msg-${Date.now()}-ai`,
                author: otherParticipant,
                content: responseText,
                timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
                type: 'text',
                readBy: []
            };
            conversation.messages.push(agentMessage);
            socketService.emit('conversations-updated', [...db.conversations]);
        }
        
        return newMessage;
    },

    // --- OTHER ---
    async search(query: string): Promise<SearchResult[]> {
        const q = query.toLowerCase();
        
        // Keep local search
        const users: SearchResult[] = db.users.filter(u => u.name.toLowerCase().includes(q)).map(data => ({ type: 'user', data }));
        const deals: SearchResult[] = db.deals.filter(d => d.title.toLowerCase().includes(q)).map(data => ({ type: 'deal', data }));
        const posts: SearchResult[] = db.posts.filter(p => p.content.toLowerCase().includes(q)).map(data => ({ type: 'post', data }));
        const localResults = [...users, ...deals, ...posts];

        // Perform grounded search as well
        const groundedData = await performGroundedSearch(query);
        const groundedResult: SearchResult = { type: 'grounded_search', data: groundedData };
        
        // Return grounded result first if it has a non-error answer, then local results.
        if (groundedData.answer && !groundedData.answer.includes("عذرًا")) {
            return [groundedResult, ...localResults];
        }

        return localResults;
    },
    async fetchRooms(): Promise<any[]> { return db.rooms; },
    async fetchJobs(): Promise<JobListing[]> { return db.hiring.jobs.map(j => ({...j, company: findUser(j.companyId)! })) },
    // FIX: Added missing fetchJobOpeningById implementation.
    async fetchJobOpeningById(jobId: string): Promise<JobOpening> {
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) return job;
        throw new Error("Job not found");
    },
    async fetchNotifications(): Promise<Notification[]> { return db.notifications; },
    async markNotificationsAsRead(): Promise<void> {
        db.notifications.forEach(n => n.isRead = true);
        socketService.emit('notifications-updated', [...db.notifications]);
    },
    async fetchWallet(userId: string): Promise<Wallet> {
        const wallet = findProfile(userId)?.wallet;
        if (wallet) return wallet;
        throw new Error("Wallet not found");
    },
    async updateWalletBalance({userId, amount, type}: {userId: string, amount: number, type: 'deposit' | 'withdraw'}): Promise<Wallet> {
        const profile = findProfile(userId);
        if (profile) {
            if (type === 'deposit') profile.wallet.balance += amount;
            else profile.wallet.balance -= amount;
            socketService.emit('profile-updated', profile);
            return profile.wallet;
        }
        throw new Error("Profile not found");
    },
     async subscribeToTier(tier: 'blue' | 'gold'): Promise<AnyProfile> {
        if (!currentUserId) throw new Error("Not authenticated");
        const profile = findProfile(currentUserId);
        if (profile) {
            profile.verificationTier = tier;
            socketService.emit('profile-updated', profile);
            return profile;
        }
        throw new Error("Profile not found");
    },
    async fetchJobsDashboardData(): Promise<{ jobs: JobOpening[] }> { return db.hiring },
    async fetchJobPipeline(jobId: string): Promise<JobOpening> { 
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) return job;
        throw new Error("Job not found");
    },
    async fetchCandidateById(candidateId: string): Promise<Candidate> {
        for (const job of db.hiring.jobs) {
            for (const stage of job.pipeline) {
                const candidate = (stage.candidates || []).find(c => c.id === candidateId);
                if (candidate) return candidate;
            }
        }
        throw new Error("Candidate not found");
    },
    async generateCandidateAnalysis(candidateId: string): Promise<CandidateAIAnalysis> {
        await delay(2500); // Simulate network and AI processing time
        let candidate: Candidate | undefined;
        let job: JobOpening | undefined;

        for (const j of db.hiring.jobs) {
            for (const stage of j.pipeline) {
                const found = (stage.candidates || []).find(c => c.id === candidateId);
                if (found) {
                    candidate = found;
                    job = j;
                    break;
                }
            }
            if (candidate) break;
        }

        if (candidate && job && candidate.resumeText) {
            if (candidate.aiAnalysis) return candidate.aiAnalysis; // Return existing analysis if available

            const analysis = await analyzeCandidate(candidate.resumeText, job.title, job.description);
            candidate.aiAnalysis = analysis;
            socketService.emit('hiring-updated', { ...db.hiring });
            return analysis;
        }
        throw new Error("Candidate, job, or resume text not found.");
    },
    // FIX: Updated createJob signature and implementation to handle review status on the backend.
    async createJob(jobData: Omit<JobOpening, 'id' | 'companyId' | 'pipeline' | 'totalCandidates' | 'newCandidates' | 'reviewStatus' | 'rejectionReason'>): Promise<JobOpening> {
        if (!currentUserId) throw new Error("Not authenticated");
        const jobId = `job-${Date.now()}`;
        const newJob: JobOpening = {
            ...jobData,
            id: jobId,
            companyId: currentUserId,
            pipeline: [
                { id: `stage-${jobId}-1`, title: 'Applied', jobId, candidates: [] },
                { id: `stage-${jobId}-2`, title: 'Screening', jobId, candidates: [] },
                { id: `stage-${jobId}-3`, title: 'Interview', jobId, candidates: [] },
                { id: `stage-${jobId}-4`, title: 'Offer', jobId, candidates: [] },
                { id: `stage-${jobId}-5`, title: 'Hired', jobId, candidates: [] },
            ],
            totalCandidates: 0,
            newCandidates: 0,
            reviewStatus: 'pending',
        };
        db.hiring.jobs.unshift(newJob);
        socketService.emit('hiring-updated', { ...db.hiring });
        return newJob;
    },
    async moveCandidate({ candidateId, targetStageId, jobId }: { candidateId: string, targetStageId: string, jobId: string }): Promise<JobOpening> {
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) {
            let candidateToMove: Candidate | undefined;
            job.pipeline.forEach(stage => {
                const candidateIndex = (stage.candidates || []).findIndex(c => c.id === candidateId);
                if (candidateIndex > -1) {
                    [candidateToMove] = stage.candidates!.splice(candidateIndex, 1);
                }
            });
            if (candidateToMove) {
                const targetStage = job.pipeline.find(s => s.id === targetStageId);
                if (targetStage) {
                    candidateToMove.stageId = targetStageId;
                    if (!targetStage.candidates) targetStage.candidates = [];
                    targetStage.candidates.push(candidateToMove);
                }
            }
            socketService.emit('hiring-updated', { ...db.hiring });
            return job;
        }
        throw new Error("Job not found");
    },
    async addNoteToCandidate({ candidateId, content }: { candidateId: string, content: string }): Promise<Candidate> {
        if (!currentUserId) throw new Error("Not authenticated");
        let candidate: Candidate | undefined;
        for (const job of db.hiring.jobs) {
            for (const stage of job.pipeline) {
                const found = (stage.candidates || []).find(c => c.id === candidateId);
                if (found) { candidate = found; break; }
            }
            if (candidate) break;
        }
        if (candidate) {
            const newNote: CandidateNote = {
                id: `note-${Date.now()}`,
                author: findUser(currentUserId)!,
                content,
                createdAt: new Date().toISOString(),
            };
            candidate.notes.push(newNote);
            socketService.emit('hiring-updated', { ...db.hiring });
            return candidate;
        }
        throw new Error("Candidate not found");
    },
    async scheduleInterview({ candidateId, jobId, type, link, scheduledAt, interviewerIds }: { candidateId: string, jobId: string, type: Interview['type'], link: string, scheduledAt: string, interviewerIds: string[] }): Promise<Candidate> {
        let candidate: Candidate | undefined;
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if(job) {
            for (const stage of job.pipeline) {
                const found = (stage.candidates || []).find(c => c.id === candidateId);
                if (found) { candidate = found; break; }
            }
        }
        if (candidate) {
            const newInterview: Interview = {
                id: `interview-${Date.now()}`,
                candidateId,
                jobId,
                type,
                link,
                scheduledAt,
                interviewers: interviewerIds.map(id => findUser(id)!),
                feedback: [],
                status: 'pending_feedback',
            };
            candidate.interviews.push(newInterview);
            socketService.emit('hiring-updated', { ...db.hiring });
            return candidate;
        }
        throw new Error("Candidate not found");
    },
    async submitInterviewFeedback({ candidateId, interviewId, feedback }: { candidateId: string, interviewId: string, feedback: Omit<InterviewFeedback, 'id' | 'interviewer' | 'submittedAt'> }): Promise<Candidate> {
        if (!currentUserId) throw new Error("Not authenticated");
        let candidate: Candidate | undefined;
        for (const job of db.hiring.jobs) {
            for (const stage of job.pipeline) {
                const found = (stage.candidates || []).find(c => c.id === candidateId);
                if (found) { candidate = found; break; }
            }
            if (candidate) break;
        }
        if (candidate) {
            const interview = candidate.interviews.find(i => i.id === interviewId);
            if (interview) {
                const newFeedback: InterviewFeedback = {
                    ...feedback,
                    id: `feedback-${Date.now()}`,
                    interviewer: findUser(currentUserId)!,
                    submittedAt: new Date().toISOString(),
                };
                interview.feedback.push(newFeedback);
                if (interview.feedback.length === interview.interviewers.length) {
                    interview.status = 'completed';
                }
                socketService.emit('hiring-updated', { ...db.hiring });
                return candidate;
            }
        }
        throw new Error("Candidate or interview not found");
    },
    async addStage({ jobId, title }: { jobId: string, title: string }): Promise<JobOpening> {
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) {
            const newStage: PipelineStage = {
                id: `stage-${Date.now()}`,
                title,
                jobId,
                candidates: [],
            };
            job.pipeline.push(newStage);
            socketService.emit('hiring-updated', { ...db.hiring });
            return job;
        }
        throw new Error("Job not found");
    },
    async renameStage({ jobId, stageId, newTitle }: { jobId: string, stageId: string, newTitle: string }): Promise<JobOpening> {
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) {
            const stage = job.pipeline.find(s => s.id === stageId);
            if (stage) {
                stage.title = newTitle;
                socketService.emit('hiring-updated', { ...db.hiring });
                return job;
            }
        }
        throw new Error("Job or stage not found");
    },
    async deleteStage({ jobId, stageId }: { jobId: string, stageId: string }): Promise<JobOpening> {
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) {
            const stageIndex = job.pipeline.findIndex(s => s.id === stageId);
            if (stageIndex > 0) { // Can't delete the first stage
                const [deletedStage] = job.pipeline.splice(stageIndex, 1);
                const prevStage = job.pipeline[stageIndex - 1];
                if (deletedStage.candidates) {
                    prevStage.candidates = [...(prevStage.candidates || []), ...deletedStage.candidates];
                }
                socketService.emit('hiring-updated', { ...db.hiring });
                return job;
            }
        }
        throw new Error("Job or stage not found or cannot be deleted");
    },
    async reorderStages({ jobId, orderedStageIds }: { jobId: string, orderedStageIds: string[] }): Promise<JobOpening> {
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) {
            job.pipeline = orderedStageIds.map(id => job.pipeline.find(s => s.id === id)!);
            socketService.emit('hiring-updated', { ...db.hiring });
            return job;
        }
        throw new Error("Job not found");
    },
    async fetchVerificationStatus(): Promise<VerificationRequest | null> {
        if (!currentUserId) return null;
        return db.verificationRequests[currentUserId] || null;
    },
    async submitVerification({ tier, documents }: { tier: 'blue' | 'gold', documents: { id_document?: File | null, business_license?: File | null } }): Promise<VerificationRequest> {
        if (!currentUserId) throw new Error("Not authenticated");
        // FIX: Added missing 'user' property to satisfy the VerificationRequest type.
        const newRequest: VerificationRequest = {
            id: `vr-${Date.now()}`,
            userId: currentUserId,
            user: findUser(currentUserId)!,
            tier,
            status: 'pending',
            submittedAt: new Date().toISOString(),
            documents: {
                id_document: documents.id_document ? `path/to/${documents.id_document.name}` : undefined,
                business_license: documents.business_license ? `path/to/${documents.business_license.name}` : undefined,
            },
        };
        db.verificationRequests[currentUserId] = newRequest;
        
        // Simulate review process
        setTimeout(() => {
            if (db.verificationRequests[currentUserId!]?.status === 'pending') {
                 db.verificationRequests[currentUserId!].status = 'approved';
                 console.log(`Verification request for ${currentUserId} automatically approved.`);
            }
        }, 10000); // 10 seconds

        return newRequest;
    },

    // --- ADMIN ---
    async fetchAdminDashboardStats(): Promise<AdminDashboardStats> {
        await delay(300);
        const pendingVerifications = Object.values(db.verificationRequests).filter(v => v.status === 'pending').length;
        const pendingDeals = db.deals.filter(d => d.reviewStatus === 'pending').length;
        const pendingJobs = db.hiring.jobs.filter(j => j.reviewStatus === 'pending').length;
        const totalUsers = db.users.length;
        const totalDeals = db.deals.length;
        const totalJobs = db.hiring.jobs.length;
        return { pendingVerifications, pendingDeals, pendingJobs, totalUsers, totalDeals, totalJobs };
    },
    async fetchPendingVerifications(): Promise<VerificationRequest[]> {
        await delay(300);
        return Object.values(db.verificationRequests).filter(v => v.status === 'pending');
    },
    async updateVerificationStatus({ requestId, status, reason }: { requestId: string, status: 'approved' | 'rejected', reason?: string }): Promise<VerificationRequest> {
        await delay(300);
        const request = Object.values(db.verificationRequests).find(v => v.id === requestId);
        if (request) {
            request.status = status;
            if (status === 'rejected' && reason) request.rejectionReason = reason;
            if (status === 'approved') {
                const profile = findProfile(request.userId);
                if (profile) {
                    // This is for subscription payment. Status is approved now, but tier is not applied yet.
                    // The user will see a "Pay to activate" button.
                }
            }
            return request;
        }
        throw new Error("Verification request not found");
    },
    async fetchPendingDeals(): Promise<Deal[]> {
        await delay(300);
        return db.deals.filter(d => d.reviewStatus === 'pending');
    },
    async updateDealStatus({ dealId, status, reason }: { dealId: string, status: 'approved' | 'rejected', reason?: string }): Promise<Deal> {
        await delay(300);
        const deal = db.deals.find(d => d.id === dealId);
        if (deal) {
            deal.reviewStatus = status;
            if (status === 'rejected' && reason) deal.rejectionReason = reason;
            socketService.emit('deals-updated', [...db.deals]);
            return deal;
        }
        throw new Error("Deal not found");
    },
    async fetchPendingJobs(): Promise<JobOpening[]> {
        await delay(300);
        return db.hiring.jobs.filter(j => j.reviewStatus === 'pending');
    },
    async updateJobStatus({ jobId, status, reason }: { jobId: string, status: 'approved' | 'rejected', reason?: string }): Promise<JobOpening> {
        await delay(300);
        const job = db.hiring.jobs.find(j => j.id === jobId);
        if (job) {
            job.reviewStatus = status;
            if (status === 'rejected' && reason) job.rejectionReason = reason;
            socketService.emit('hiring-updated', { ...db.hiring });
            return job;
        }
        throw new Error("Job not found");
    }
};