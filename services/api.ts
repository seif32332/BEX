import type { Post, Comment, User, AnyProfile, VerificationRequest, Conversation, ChatMessage } from "../types";

const API_BASE_URL = '/api/v1'; // In a real app, this would come from an environment variable

async function handleResponse<T>(response: Response): Promise<T> {
    if (response.status === 204 || response.headers.get("content-length") === "0") {
        return null as T; // Handle No Content response
    }
    
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) {
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || response.statusText);
        }
        return data;
    } else {
        const text = await response.text();
        if (!response.ok) {
            throw new Error(text || response.statusText);
        }
        return text as unknown as T;
    }
}


async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const defaultHeaders: HeadersInit = {
        'Accept': 'application/json',
    };

    if (!(options.body instanceof FormData)) {
        defaultHeaders['Content-Type'] = 'application/json';
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
    });
    return handleResponse<T>(response);
}


export const api = {
  // Posts
  fetchPosts: (): Promise<Post[]> => apiFetch('/posts'),
  createPost: (content: string): Promise<Post> => apiFetch('/posts', {
      method: 'POST',
      body: JSON.stringify({ content }),
  }),
  toggleLike: (postId: string): Promise<Post> => apiFetch(`/posts/${postId}/like`, { method: 'POST' }),
  addComment: ({ postId, content }: { postId: string, content: string }): Promise<Comment> => apiFetch(`/posts/${postId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ content }),
  }),

  // Chat
  fetchConversations: (): Promise<Conversation[]> => apiFetch('/chat/conversations'),
  sendMessage: async ({ conversationId, content, attachment }: { conversationId: string; content: string; attachment: File | null }): Promise<ChatMessage> => {
      const formData = new FormData();
      formData.append('content', content);
      if (attachment) {
          formData.append('attachment', attachment);
      }
      const response = await fetch(`${API_BASE_URL}/chat/conversations/${conversationId}/messages`, {
          method: 'POST',
          body: formData,
      });
      return handleResponse<ChatMessage>(response);
  },
  
  // Profile / Users
  fetchProfile: (userId: string): Promise<AnyProfile> => apiFetch(`/users/${userId}/profile`),
  fetchSuggestedUsers: (): Promise<User[]> => apiFetch('/users/suggestions'),
  
  // Deals
  fetchDeals: (): Promise<any[]> => apiFetch('/deals'),
  fetchFeaturedDeals: (): Promise<any[]> => apiFetch('/deals/featured'),

  // Rooms
  fetchRooms: (): Promise<any[]> => apiFetch('/rooms'),
  
  // Verification
  fetchVerificationStatus: (): Promise<VerificationRequest | null> => apiFetch('/verification/status'),
  submitVerification: async ({ tier, documents }: { tier: 'blue' | 'gold', documents: { id_document?: File, business_license?: File } }): Promise<VerificationRequest> => {
       const formData = new FormData();
       formData.append('tier', tier);
       if (documents.id_document) formData.append('id_document', documents.id_document);
       if (documents.business_license) formData.append('business_license', documents.business_license);
      
       const response = await fetch(`${API_BASE_URL}/verification/submit`, {
          method: 'POST',
          body: formData,
       });
       return handleResponse<VerificationRequest>(response);
  },

  // Auth
  auth: {
    login: (credentials: {email: string, password: string}): Promise<User> => apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
    }),
    logout: (): Promise<void> => apiFetch('/auth/logout', { method: 'POST' }),
    checkSession: (): Promise<User> => apiFetch('/auth/me'),
  }
};
