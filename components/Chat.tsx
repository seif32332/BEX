import React, { useState, useRef, useEffect } from 'react';
import { useConversations, useSendMessage } from '../hooks/useChat';
import type { Conversation, ChatMessage, User } from '../types';
import { authService } from '../services/authService';
import { PaperAirplaneIcon, PaperClipIcon, XMarkIcon, CpuChipIcon, ChatBubbleLeftRightIcon } from './icons/Icons';

// --- Helper Components ---

const MessageBubble: React.FC<{ message: ChatMessage; isOwn: boolean }> = ({ message, isOwn }) => {
    const bubbleClasses = isOwn
        ? 'bg-bex-accent text-bex-darker rounded-br-none'
        : 'bg-bex-light dark:bg-bex-dark rounded-bl-none';
    const containerClasses = isOwn ? 'justify-end' : 'justify-start';

    return (
        <div className={`flex items-end gap-2 ${containerClasses}`}>
             {!isOwn && <img src={message.author.avatarUrl} alt={message.author.name} className="w-8 h-8 rounded-full mb-2" />}
            <div className={`max-w-md p-3 rounded-xl ${bubbleClasses}`}>
                 {message.type === 'image' && message.attachment && (
                    <div className="mb-2">
                         <img src={message.attachment.url} alt={message.attachment.name} className="rounded-lg max-w-full h-auto" />
                    </div>
                )}
                {message.content && <p className="text-sm whitespace-pre-line">{message.content}</p>}
                <p className={`text-xs mt-1 opacity-70 ${isOwn ? 'text-right' : 'text-left'}`}>{message.timestamp}</p>
            </div>
        </div>
    );
};

const ConversationListItem: React.FC<{
    conversation: Conversation;
    isSelected: boolean;
    onClick: () => void;
    currentUserId: string;
}> = ({ conversation, isSelected, onClick, currentUserId }) => {
    const otherParticipant = conversation.participants.find(p => p.id !== currentUserId);
    const lastMessage = conversation.messages[conversation.messages.length - 1];
    
    return (
        <button onClick={onClick} className={`w-full text-right p-3 rounded-lg flex gap-3 transition-colors ${isSelected ? 'bg-bex-accent/10' : 'hover:bg-gray-100 dark:hover:bg-gray-800/50'}`}>
            <div className="relative">
                <img src={otherParticipant?.avatarUrl} alt={otherParticipant?.name} className="w-12 h-12 rounded-full" />
                {conversation.unreadCount > 0 && 
                    <span className="absolute top-0 right-0 block h-4 w-4 text-xs text-white text-center rounded-full bg-red-500 border-2 border-bex-light dark:border-bex-dark">
                        {conversation.unreadCount}
                    </span>
                }
            </div>
            <div className="flex-grow overflow-hidden">
                <h3 className="font-bold truncate">{otherParticipant?.name}</h3>
                <p className="text-sm text-bex-gray-text dark:text-bex-gray truncate">
                    {lastMessage?.type === 'image' ? '📷 صورة' : lastMessage?.content}
                </p>
            </div>
            <p className="text-xs text-bex-gray-text dark:text-bex-gray flex-shrink-0">{lastMessage?.timestamp}</p>
        </button>
    );
}

const ConversationPanel: React.FC<{ conversation: Conversation | undefined; currentUserId: string }> = ({ conversation, currentUserId }) => {
    const { mutate: sendMessage, isPending } = useSendMessage();
    const [messageText, setMessageText] = useState('');
    const [attachment, setAttachment] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [conversation?.messages]);

    useEffect(() => {
        if (!attachment) {
            setPreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(attachment);
        setPreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [attachment]);


    const handleSend = () => {
        if ((!messageText.trim() && !attachment) || !conversation) return;
        sendMessage({
            conversationId: conversation.id,
            content: messageText,
            attachment: attachment
        }, {
            onSuccess: () => {
                setMessageText('');
                setAttachment(null);
                if(fileInputRef.current) fileInputRef.current.value = "";
            }
        });
    };

    const handleFileClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setAttachment(e.target.files[0]);
        }
    };
    
    if (!conversation) {
        return (
            <div className="h-full flex flex-col items-center justify-center text-bex-gray-text dark:text-bex-gray p-4 text-center">
                 <ChatBubbleLeftRightIcon className="w-16 h-16 opacity-50 mb-4" />
                 <h2 className="text-xl font-bold">مرحباً بك في محادثات Bex</h2>
                 <p>اختر محادثة من القائمة للبدء.</p>
            </div>
        );
    }
    
    const otherParticipant = conversation.participants.find(p => p.id !== currentUserId);
    const isAiAgentEnabled = 'aiAgent' in otherParticipant! && (otherParticipant as any).aiAgent?.enabled;


    return (
        <div className="h-full flex flex-col bg-bex-lighter dark:bg-bex-darker">
            {/* Header */}
            <header className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center gap-3">
                 <img src={otherParticipant?.avatarUrl} alt={otherParticipant?.name} className="w-10 h-10 rounded-full" />
                 <div>
                    <h2 className="font-bold text-lg">{otherParticipant?.name}</h2>
                    <p className="text-sm text-bex-gray-text dark:text-bex-gray">{otherParticipant?.title}</p>
                 </div>
                 {isAiAgentEnabled && (
                    <div className="mr-auto flex items-center gap-1 text-xs bg-bex-accent/10 text-bex-accent px-2 py-1 rounded-full" title="هذه الشركة تستخدم مساعد ذكاء اصطناعي للردود الأولية">
                        <CpuChipIcon className="w-4 h-4"/>
                        <span>مساعد AI</span>
                    </div>
                 )}
            </header>

            {/* Messages */}
            <main className="flex-1 p-4 overflow-y-auto space-y-4">
                 {conversation.messages.map(msg => (
                    <MessageBubble key={msg.id} message={msg} isOwn={msg.author.id === currentUserId} />
                ))}
                <div ref={messagesEndRef} />
            </main>

            {/* Input */}
            <footer className="p-4 border-t border-gray-200 dark:border-gray-800 bg-bex-light dark:bg-bex-dark">
                {previewUrl && (
                    <div className="relative w-24 h-24 mb-2 p-1 border border-gray-300 dark:border-gray-700 rounded-lg">
                        <img src={previewUrl} alt="Preview" className="w-full h-full object-cover rounded"/>
                        <button onClick={() => setAttachment(null)} className="absolute -top-2 -right-2 bg-gray-800 text-white rounded-full p-0.5">
                            <XMarkIcon className="w-4 h-4" />
                        </button>
                    </div>
                )}
                <div className="flex items-center gap-3">
                    <button onClick={handleFileClick} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                        <PaperClipIcon className="w-6 h-6 text-bex-gray-text dark:text-bex-gray" />
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                    </button>
                    <textarea 
                        rows={1}
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                        placeholder="اكتب رسالتك هنا..."
                        className="w-full bg-bex-lighter dark:bg-bex-darker border border-gray-300 dark:border-gray-700 rounded-full py-2 px-4 text-sm focus:outline-none focus:ring-1 focus:ring-bex-accent resize-none"
                    />
                    <button onClick={handleSend} disabled={isPending || (!messageText.trim() && !attachment)} className="p-3 rounded-full bg-bex-accent text-bex-darker transition-colors disabled:opacity-50 hover:bg-bex-accent-hover transform hover:scale-110">
                        <PaperAirplaneIcon className="w-6 h-6" />
                    </button>
                </div>
            </footer>
        </div>
    );
}

// --- Main Component ---

export const Chat: React.FC = () => {
    const { data: conversations, isLoading } = useConversations();
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
    const currentUser = authService.getCurrentUser();

    // Select the first conversation by default
    useEffect(() => {
        if (!selectedConversationId && conversations && conversations.length > 0) {
            setSelectedConversationId(conversations[0].id);
        }
    }, [conversations, selectedConversationId]);

    if (isLoading || !currentUser) {
        return <div className="text-center p-10">جاري تحميل المحادثات...</div>;
    }

    if (!conversations || conversations.length === 0) {
        return <div className="text-center p-10">لا توجد محادثات بعد.</div>;
    }

    const selectedConversation = conversations.find(c => c.id === selectedConversationId);

    return (
        <div className="h-[calc(100vh-8rem)] rounded-2xl border border-gray-200 dark:border-gray-800/50 overflow-hidden grid grid-cols-12">
            {/* Conversation List */}
            <div className="col-span-4 lg:col-span-3 border-l border-gray-200 dark:border-gray-800/50 h-full overflow-y-auto p-2 space-y-1 bg-bex-light dark:bg-bex-dark">
                <h1 className="text-xl font-bold p-3">المحادثات</h1>
                {conversations.map(conv => (
                    <ConversationListItem 
                        key={conv.id} 
                        conversation={conv} 
                        isSelected={conv.id === selectedConversationId}
                        onClick={() => setSelectedConversationId(conv.id)}
                        currentUserId={currentUser.id}
                    />
                ))}
            </div>
            {/* Conversation Panel */}
            <div className="col-span-8 lg:col-span-9 h-full">
                <ConversationPanel conversation={selectedConversation} currentUserId={currentUser.id} />
            </div>
        </div>
    );
};