import type { Post, Comment, User, AnyProfile, VerificationRequest, Conversation, JobListing, Notification, Deal, JobOpening, Candidate, CandidateNote, Interview, InterviewFeedback, Wallet, SearchResult, ChatMessage, AdminDashboardStats, CandidateAIAnalysis } from "../types";
import { mockApi } from './mockApiService';

// This file now acts as a clean, centralized API interface for the entire application.
// It delegates all calls to the mockApiService, which simulates a real backend.
// To switch to a real backend, only the implementation of these functions needs to change.

export const api = {
  // Posts
  fetchPosts: (): Promise<Post[]> => mockApi.fetchPosts(),
  createPost: (postData: { content: string, imageUrl?: string }): Promise<Post> => mockApi.createPost(postData),
  toggleLike: (postId: string): Promise<Post> => mockApi.toggleLike(postId),
  addComment: ({ postId, content }: { postId: string, content: string }): Promise<Comment> => mockApi.addComment({ postId, content }),
  sharePost: (postId: string): Promise<Post> => mockApi.sharePost(postId),

  // Search
  search: (query: string): Promise<SearchResult[]> => mockApi.search(query),

  // Chat
  fetchConversations: (): Promise<Conversation[]> => mockApi.fetchConversations(),
  sendMessage: (variables: { conversationId: string; content: string; attachment: File | null }): Promise<ChatMessage> => mockApi.sendMessage(variables),
  
  // Profile / Users
  fetchProfile: (userId: string): Promise<AnyProfile> => mockApi.fetchProfile(userId),
  updateProfile: (userId: string, data: Partial<AnyProfile>): Promise<AnyProfile> => mockApi.updateProfile(userId, data),
  fetchSuggestedUsers: (): Promise<User[]> => mockApi.fetchSuggestedUsers(),
  followUser: (userId: string): Promise<AnyProfile> => mockApi.followUser(userId),
  unfollowUser: (userId: string): Promise<AnyProfile> => mockApi.unfollowUser(userId),
  fetchTeamMembers: (): Promise<User[]> => mockApi.fetchTeamMembers(),
  
  // Deals
  fetchDeals: (): Promise<Deal[]> => mockApi.fetchDeals(),
  createDeal: (dealData: Omit<Deal, 'id' | 'companyId' | 'companyLogoUrl' | 'raisedAmount' | 'interestedCount' | 'isVerified' | 'status' | 'reviewStatus' | 'rejectionReason'>): Promise<Deal> => mockApi.createDeal(dealData),
  fetchDealById: (id: string): Promise<Deal> => mockApi.fetchDealById(id),
  fetchFeaturedDeals: (): Promise<Deal[]> => mockApi.fetchFeaturedDeals(),
  fetchDealsByCompany: (companyId: string): Promise<Deal[]> => mockApi.fetchDealsByCompany(companyId),
  investInDeal: (variables: { dealId: string, amount: number }): Promise<{ deal: Deal, wallet: Wallet }> => mockApi.investInDeal(variables),

  // Rooms
  fetchRooms: (): Promise<any[]> => mockApi.fetchRooms(),

  // Jobs
  fetchJobs: (): Promise<JobListing[]> => mockApi.fetchJobs(),
  fetchJobOpeningById: (jobId: string): Promise<JobOpening> => mockApi.fetchJobOpeningById(jobId),
  
  // --- HIRING / ATS ---
  fetchJobsDashboardData: (): Promise<{ jobs: JobOpening[] }> => mockApi.fetchJobsDashboardData(),
  fetchJobPipeline: (jobId: string): Promise<JobOpening> => mockApi.fetchJobPipeline(jobId),
  fetchCandidateById: (candidateId: string): Promise<Candidate> => mockApi.fetchCandidateById(candidateId),
  generateCandidateAnalysis: (candidateId: string): Promise<CandidateAIAnalysis> => mockApi.generateCandidateAnalysis(candidateId),
  createJob: (jobData: Omit<JobOpening, 'id' | 'companyId' | 'pipeline' | 'totalCandidates' | 'newCandidates' | 'reviewStatus' | 'rejectionReason'>): Promise<JobOpening> => mockApi.createJob(jobData),
  moveCandidate: (variables: { candidateId: string, targetStageId: string, jobId: string }): Promise<JobOpening> => mockApi.moveCandidate(variables),
  addNoteToCandidate: (variables: { candidateId: string, content: string }): Promise<Candidate> => mockApi.addNoteToCandidate(variables),
  scheduleInterview: (variables: { candidateId: string, jobId: string, type: Interview['type'], link: string, scheduledAt: string, interviewerIds: string[] }): Promise<Candidate> => mockApi.scheduleInterview(variables),
  submitInterviewFeedback: (variables: { candidateId: string, interviewId: string, feedback: Omit<InterviewFeedback, 'id' | 'interviewer' | 'submittedAt'> }): Promise<Candidate> => mockApi.submitInterviewFeedback(variables),
  addStage: (variables: { jobId: string, title: string }): Promise<JobOpening> => mockApi.addStage(variables),
  renameStage: (variables: { jobId: string, stageId: string, newTitle: string }): Promise<JobOpening> => mockApi.renameStage(variables),
  deleteStage: (variables: { jobId: string, stageId: string }): Promise<JobOpening> => mockApi.deleteStage(variables),
  reorderStages: (variables: { jobId: string, orderedStageIds: string[] }): Promise<JobOpening> => mockApi.reorderStages(variables),

  // Verification
  fetchVerificationStatus: (): Promise<VerificationRequest | null> => mockApi.fetchVerificationStatus(),
  submitVerification: (variables: { tier: 'blue' | 'gold', documents: { id_document?: File, business_license?: File } }): Promise<VerificationRequest> => mockApi.submitVerification(variables),
  subscribeToTier: (tier: 'blue' | 'gold'): Promise<AnyProfile> => mockApi.subscribeToTier(tier),

  // Notifications
  fetchNotifications: (): Promise<Notification[]> => mockApi.fetchNotifications(),
  markNotificationsAsRead: (): Promise<void> => mockApi.markNotificationsAsRead(),
  
  // Wallet
  fetchWallet: (userId: string): Promise<Wallet> => mockApi.fetchWallet(userId),
  updateWalletBalance: (variables: { userId: string, amount: number, type: 'deposit' | 'withdraw' }): Promise<Wallet> => mockApi.updateWalletBalance(variables),

  // Auth
  auth: {
    login: (credentials: {email: string, password: string}): Promise<User> => mockApi.auth.login(credentials),
    logout: (): Promise<void> => mockApi.auth.logout(),
    checkSession: (): Promise<User | null> => mockApi.auth.checkSession(),
  },

  // --- ADMIN ---
  // FIX: Added all missing admin functions to the api object.
  fetchAdminDashboardStats: (): Promise<AdminDashboardStats> => mockApi.fetchAdminDashboardStats(),
  fetchPendingVerifications: (): Promise<VerificationRequest[]> => mockApi.fetchPendingVerifications(),
  updateVerificationStatus: (variables: { requestId: string, status: 'approved' | 'rejected', reason?: string }): Promise<VerificationRequest> => mockApi.updateVerificationStatus(variables),
  fetchPendingDeals: (): Promise<Deal[]> => mockApi.fetchPendingDeals(),
  updateDealStatus: (variables: { dealId: string, status: 'approved' | 'rejected', reason?: string }): Promise<Deal> => mockApi.updateDealStatus(variables),
  fetchPendingJobs: (): Promise<JobOpening[]> => mockApi.fetchPendingJobs(),
  updateJobStatus: (variables: { jobId: string, status: 'approved' | 'rejected', reason?: string }): Promise<JobOpening> => mockApi.updateJobStatus(variables),
};