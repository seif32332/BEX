import React, { useState } from 'react';
import { SparklesIcon } from './icons/Icons';
import { generatePostSuggestion } from '../services/geminiService';
import { useCreatePost } from '../hooks/useMutations';
import { authService } from '../services/authService';

export const CreatePost: React.FC = () => {
  const [postContent, setPostContent] = useState('');
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const { mutate: createPost, isPending: isPosting } = useCreatePost();
  const currentUser = authService.getCurrentUser()!;

  const handleGenerateSuggestion = async () => {
    if (!aiTopic.trim()) return;
    setIsAiLoading(true);
    setAiSuggestion('');
    try {
      const suggestion = await generatePostSuggestion(aiTopic);
      setAiSuggestion(suggestion);
    } catch (error) {
      setAiSuggestion('عذراً, حدث خطأ ما.');
    } finally {
      setIsAiLoading(false);
    }
  };
  
  const useSuggestion = () => {
    setPostContent(aiSuggestion);
    setAiSuggestion('');
    setAiTopic('');
    setIsAiPanelOpen(false);
  }

  const handlePostSubmit = () => {
    if (postContent.trim()) {
      createPost(postContent.trim(), {
        onSuccess: () => {
          setPostContent('');
        }
      });
    }
  }

  return (
    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50">
      <div className="flex items-start space-x-4 space-x-reverse">
        <img src={currentUser.avatarUrl} alt="Your avatar" className="h-12 w-12 rounded-full" />
        <textarea
          value={postContent}
          onChange={(e) => setPostContent(e.target.value)}
          placeholder={`بماذا تفكر يا ${currentUser.name.split(' ')[0]}؟`}
          className="w-full bg-transparent text-lg text-bex-dark-text dark:text-bex-light-gray placeholder-bex-gray-text dark:placeholder-bex-gray focus:outline-none resize-none"
          rows={3}
        />
      </div>
      <div className="mt-4 flex justify-between items-center">
        <div className="flex space-x-2 space-x-reverse">
          <button onClick={() => setIsAiPanelOpen(!isAiPanelOpen)} className={`p-2 rounded-full transition-colors ${isAiPanelOpen ? 'bg-bex-accent/20 text-bex-accent' : 'text-bex-gray-text dark:text-bex-gray hover:bg-gray-200 dark:hover:bg-gray-800'}`}>
            <SparklesIcon className="h-6 w-6" />
          </button>
          {/* Other icons for image/video upload can go here */}
        </div>
        <button
          onClick={handlePostSubmit}
          disabled={!postContent.trim() || isPosting}
          className="rounded-full bg-bex-accent py-2 px-6 font-bold text-bex-darker transition-all duration-300 disabled:opacity-50 hover:bg-bex-accent-hover transform hover:scale-105"
        >
          {isPosting ? 'جار النشر...' : 'نشر'}
        </button>
      </div>
      <div className={`transition-all duration-500 ease-in-out ${isAiPanelOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
          <h4 className="font-semibold mb-2">مساعد الذكاء الاصطناعي</h4>
          <div className="flex space-x-2 space-x-reverse">
            <input 
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder="اكتب موضوعًا لإنشاء منشور عنه..."
              className="flex-grow bg-bex-lighter dark:bg-bex-darker border border-gray-300 dark:border-gray-700 rounded-lg p-2 focus:ring-bex-accent focus:border-bex-accent outline-none"
            />
            <button onClick={handleGenerateSuggestion} disabled={isAiLoading || !aiTopic.trim()} className="px-4 py-2 bg-bex-accent text-bex-darker font-semibold rounded-lg disabled:opacity-50 hover:bg-bex-accent-hover">
              {isAiLoading ? 'جاري...' : 'إنشاء'}
            </button>
          </div>
          {isAiLoading && <div className="mt-2 text-center text-bex-gray">يفكر المساعد...</div>}
          {aiSuggestion && (
            <div className="mt-4 p-3 bg-bex-lighter dark:bg-bex-darker rounded-lg border border-gray-300 dark:border-gray-700">
              <p className="whitespace-pre-line">{aiSuggestion}</p>
              <div className="mt-3 flex justify-end">
                <button onClick={useSuggestion} className="px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors">
                    استخدام هذا النص
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};