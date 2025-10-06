import React, { useState, useRef } from 'react';
import { SparklesIcon, CameraIcon as ImageIcon, XMarkIcon } from './icons/Icons';
import { generatePostSuggestion } from '../services/geminiService';
import { useCreatePost } from '../hooks/useMutations';
import { authService } from '../services/authService';
import { useI18n } from '../hooks/useI18n';

export const CreatePost: React.FC = () => {
  const [postContent, setPostContent] = useState('');
  const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
  const [aiTopic, setAiTopic] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const { t } = useI18n();

  const { mutate: createPost, isPending: isPosting } = useCreatePost();
  const currentUser = authService.getCurrentUser()!;
  const MAX_CHARS = 500;
  
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          setImageFile(file);
          const reader = new FileReader();
          reader.onloadend = () => {
              setImagePreview(reader.result as string);
          };
          reader.readAsDataURL(file);
      }
  };
  
  const removeImage = () => {
      setImageFile(null);
      setImagePreview(null);
      if(imageInputRef.current) {
          imageInputRef.current.value = "";
      }
  };

  const handleGenerateSuggestion = async () => {
    if (!aiTopic.trim()) return;
    setIsAiLoading(true);
    setAiSuggestion('');
    try {
      const suggestion = await generatePostSuggestion(aiTopic);
      setAiSuggestion(suggestion);
    } catch (error) {
      setAiSuggestion(t('aiError'));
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
    if (postContent.trim() || imageFile) {
      const postData = {
        content: postContent.trim(),
        imageUrl: imagePreview ?? undefined,
      };

      createPost(postData, {
        onSuccess: () => {
          setPostContent('');
          removeImage();
        }
      });
    }
  }
  
  const charCountColor = postContent.length > MAX_CHARS ? 'text-red-500' : 'text-bex-gray';


  return (
    <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-5 border border-gray-200 dark:border-gray-800/50">
      <div className="flex items-start gap-4">
        <img src={currentUser.avatarUrl} alt="Your avatar" className="h-12 w-12 rounded-full" />
        <textarea
          value={postContent}
          onChange={(e) => setPostContent(e.target.value)}
          placeholder={t('whatsOnYourMind', { name: currentUser.name.split(' ')[0] })}
          className="w-full bg-transparent text-lg text-bex-dark-text dark:text-bex-light-gray placeholder-bex-gray-text dark:placeholder-bex-gray focus:outline-none resize-none"
          rows={3}
          maxLength={MAX_CHARS + 50}
        />
      </div>
       {imagePreview && (
          <div className="mt-4 ms-16 relative w-40 h-40">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover rounded-lg" />
              <button onClick={removeImage} className="absolute -top-2 -end-2 bg-gray-800 text-white rounded-full p-1 transition-transform hover:scale-110">
                  <XMarkIcon className="w-4 h-4" />
              </button>
          </div>
      )}
      <div className="mt-4 flex justify-between items-center">
        <div className="flex gap-2 items-center">
          <button onClick={() => setIsAiPanelOpen(!isAiPanelOpen)} className={`p-2 rounded-full transition-colors ${isAiPanelOpen ? 'bg-bex-accent/20 text-bex-accent' : 'text-bex-gray-text dark:text-bex-gray hover:bg-gray-200 dark:hover:bg-gray-800'}`}>
            <SparklesIcon className="h-6 w-6" />
          </button>
           <input type="file" ref={imageInputRef} onChange={handleImageChange} accept="image/*" className="hidden" />
           <button onClick={() => imageInputRef.current?.click()} className="p-2 rounded-full text-bex-gray-text dark:text-bex-gray hover:bg-gray-200 dark:hover:bg-gray-800">
              <ImageIcon className="h-6 w-6" />
           </button>
        </div>
        <div className="flex items-center gap-4">
            <span className={`text-sm font-medium ${charCountColor}`}>{postContent.length} / {MAX_CHARS}</span>
            <button
              onClick={handlePostSubmit}
              disabled={(!postContent.trim() && !imageFile) || isPosting || postContent.length > MAX_CHARS}
              className="rounded-full bg-bex-accent py-2 px-6 font-bold text-bex-darker transition-all duration-300 disabled:opacity-50 hover:bg-bex-accent-hover transform hover:scale-105"
            >
              {isPosting ? t('posting') : t('postAction')}
            </button>
        </div>
      </div>
      <div className={`transition-all duration-500 ease-in-out ${isAiPanelOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'} overflow-hidden`}>
        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-800">
          <h4 className="font-semibold mb-2">{t('aiAssistant')}</h4>
          <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:gap-2">
            <input 
              type="text"
              value={aiTopic}
              onChange={(e) => setAiTopic(e.target.value)}
              placeholder={t('aiTopicPlaceholder')}
              className="flex-grow bg-bex-lighter dark:bg-bex-darker border border-gray-300 dark:border-gray-700 rounded-lg p-2 focus:ring-bex-accent focus:border-bex-accent outline-none"
            />
            <button onClick={handleGenerateSuggestion} disabled={isAiLoading || !aiTopic.trim()} className="px-4 py-2 bg-bex-accent text-bex-darker font-semibold rounded-lg disabled:opacity-50 hover:bg-bex-accent-hover">
              {isAiLoading ? t('aiGenerating') : t('aiGenerate')}
            </button>
          </div>
          {isAiLoading && <div className="mt-2 text-center text-bex-gray">{t('aiThinking')}</div>}
          {aiSuggestion && (
            <div className="mt-4 p-3 bg-bex-lighter dark:bg-bex-darker rounded-lg border border-gray-300 dark:border-gray-700">
              <p className="whitespace-pre-line">{aiSuggestion}</p>
              <div className="mt-3 flex justify-end">
                <button onClick={useSuggestion} className="px-4 py-1.5 text-sm font-semibold rounded-full border border-bex-accent text-bex-accent hover:bg-bex-accent/10 transition-colors">
                    {t('aiUseThisText')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
