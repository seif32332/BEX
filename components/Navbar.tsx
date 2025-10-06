import React, { useState, useEffect, useRef } from 'react';
import type { ViewType, Notification, SearchResult } from '../types';
import { mainRoutes, adminNavRoute } from '../config/routes';
import { ChevronLeftIcon, MagnifyingGlassIcon, BellIcon, SunIcon, MoonIcon, MessageSquareIcon, LogoutIcon, UserIcon, Bars3Icon, XMarkIcon, HeartIcon, ChatBubbleOvalLeftEllipsisIcon, ShieldCheckIcon } from './icons/Icons';
import { authService } from '../services/authService';
import { useNotifications } from '../hooks/useNotifications';
import { api } from '../services/api';
import { SearchResults } from './SearchResults';
import { useI18n } from '../hooks/useI18n';

interface NavbarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  navigateToProfile: (userId: string) => void;
  navigateTo: (view: 'deals' | 'chat' | 'feed', id: string) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  onLogout: () => void;
}

const NotificationItem: React.FC<{
  notification: Notification,
  onClick: () => void,
}> = ({ notification, onClick }) => {
    const { t } = useI18n();
    const getNotificationInfo = () => {
        switch (notification.type) {
            case 'like':
                return {
                    icon: <HeartIcon className="w-5 h-5 text-red-500" />,
                    text: <><strong>{notification.actor.name}</strong> {t('notificationLikedYourPost')}</>
                };
            case 'comment':
                 return {
                    icon: <ChatBubbleOvalLeftEllipsisIcon className="w-5 h-5 text-blue-500" />,
                    text: <><strong>{notification.actor.name}</strong> {t('notificationCommentedYourPost')}</>
                };
            case 'follow':
                 return {
                    icon: <UserIcon className="w-5 h-5 text-green-500" />,
                    text: <><strong>{notification.actor.name}</strong> {t('notificationStartedFollowing')}</>
                };
            default:
                return { icon: null, text: '' };
        }
    };

    const { icon, text } = getNotificationInfo();

    return (
      <button onClick={onClick} className="flex w-full items-center gap-3 p-3 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800 text-start">
        <div className="relative flex-shrink-0">
          <img src={notification.actor.avatarUrl} className="w-10 h-10 rounded-full" alt={notification.actor.name} />
          <div className="absolute -bottom-1 -start-1 bg-white dark:bg-gray-700 rounded-full p-0.5">
              {icon}
          </div>
        </div>
        <div className="flex-grow text-sm">
            <p className="text-gray-900 dark:text-gray-200">{text}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{notification.timestamp}</p>
        </div>
        {!notification.isRead && <div className="w-2.5 h-2.5 bg-green-400 rounded-full flex-shrink-0 self-center"></div>}
      </button>
    )
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, setActiveView, navigateToProfile, navigateTo, theme, setTheme, onLogout }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  
  const { data: notifications } = useNotifications();
  const unreadCount = notifications?.filter(n => !n.isRead).length ?? 0;

  const { locale, setLocale, t } = useI18n();
  const currentUser = authService.getCurrentUser()!;
  const currentUserId = authService.getCurrentUserId()!;
  
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearchLoading(true);
    const debounceTimer = setTimeout(() => {
      api.search(searchQuery).then(results => {
        setSearchResults(results);
        setIsSearchLoading(false);
      });
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);


  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const targetNode = event.target as Node;
      if (dropdownRef.current && !dropdownRef.current.contains(targetNode)) setIsDropdownOpen(false);
      if (notificationsRef.current && !notificationsRef.current.contains(targetNode)) setIsNotificationsOpen(false);
      if (searchRef.current && !searchRef.current.contains(targetNode)) setIsSearchFocused(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (isMenuOpen) { setIsDropdownOpen(false); setIsNotificationsOpen(false); }
  }, [isMenuOpen]);
  
  useEffect(() => {
    if (isDropdownOpen) { setIsMenuOpen(false); setIsNotificationsOpen(false); }
  }, [isDropdownOpen]);
  
  useEffect(() => {
    if (isNotificationsOpen) { setIsMenuOpen(false); setIsDropdownOpen(false); }
  }, [isNotificationsOpen]);


  useEffect(() => {
      const handleResize = () => { if (window.innerWidth >= 1024) setIsMenuOpen(false); };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
  }, []);
  
  const handleBellClick = () => {
    setIsNotificationsOpen(prev => !prev);
    if (!isNotificationsOpen && unreadCount > 0) {
      api.markNotificationsAsRead();
    }
  };


  return (
    <nav className="sticky top-0 z-50 backdrop-blur bg-white/80 dark:bg-gray-900/80 border-b border-gray-200 dark:border-gray-800">
      <div className="mx-auto max-w-screen-xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.history.back()}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Back"
            >
              <ChevronLeftIcon className="h-5 w-5 transform rtl:scale-x-[-1]" />
            </button>
            <a href="#" onClick={(e) => { e.preventDefault(); setActiveView('home'); }} className="flex items-center gap-2">
              <MessageSquareIcon className="h-6 w-6 text-green-400" />
              <span className="font-semibold text-lg">Bex</span>
            </a>
            <div className="hidden md:block w-full max-w-sm ms-4" ref={searchRef}>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
                    <MagnifyingGlassIcon className="h-4 w-4 opacity-60" />
                </div>
                 <input
                  type="text"
                  placeholder={t("search")}
                  className="block w-full rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 py-2 ps-10 pe-4 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-green-400"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsSearchFocused(true)}
                />
                {isSearchFocused && (searchQuery.length > 1) && (
                    <SearchResults 
                        results={searchResults}
                        onNavigate={(view, id) => {
                            if (view === 'profile') navigateToProfile(id);
                            else navigateTo(view, id);
                        }}
                        onClose={() => {
                            setIsSearchFocused(false);
                            setSearchQuery('');
                            setSearchResults([]);
                        }}
                    />
                )}
              </div>
            </div>
          </div>
          
          <div className="hidden lg:flex flex-grow justify-center gap-2">
            {mainRoutes.map((r) => (
              <a
                key={r.viewId}
                href="#"
                onClick={(e) => {e.preventDefault(); setActiveView(r.viewId);}}
                className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeView === r.viewId ? "bg-green-400/10 text-green-400" : "hover:bg-gray-100 dark:hover:bg-gray-800"}`}
              >
                {locale === 'ar' ? r.ar : r.en}
              </a>
            ))}
            {currentUser.role === 'admin' && (
               <a
                key={adminNavRoute.viewId}
                href="#"
                onClick={(e) => {e.preventDefault(); setActiveView(adminNavRoute.viewId);}}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeView === adminNavRoute.viewId ? "bg-green-400/10 text-green-400" : "hover:bg-gray-100 dark:hover:bg-gray-800"}`}
              >
                <ShieldCheckIcon className="w-4 h-4" />
                {locale === 'ar' ? adminNavRoute.ar : adminNavRoute.en}
              </a>
            )}
          </div>

          <div className="flex items-center gap-2">
            <div className="relative" ref={notificationsRef}>
              <button onClick={handleBellClick} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all transform hover:scale-110" aria-label="Notifications">
                <BellIcon className={`h-5 w-5 ${unreadCount > 0 ? 'text-green-400' : ''}`} />
              </button>
              {unreadCount > 0 && <span className="absolute top-1 end-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>}
              <div className={`absolute end-0 mt-2 w-80 origin-top-end bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden transition-all duration-200 ease-out ${isNotificationsOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                  <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="font-bold text-gray-900 dark:text-gray-200">{t('notifications')}</h3>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications && notifications.length > 0 ? (
                      notifications.map(n => (
                        <NotificationItem 
                          key={n.id} 
                          notification={n}
                          onClick={() => {
                            if (n.type === 'follow') navigateToProfile(n.actor.id);
                            else if (n.post) navigateTo('feed', n.post.id);
                            setIsNotificationsOpen(false);
                          }}
                        />
                      ))
                    ) : (
                      <p className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">{t('noNewNotifications')}</p>
                    )}
                  </div>
              </div>
            </div>
            <button onClick={() => setLocale(locale === "ar" ? "en" : "ar")} className="px-3 py-2 rounded-full text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              {locale === 'ar' ? 'EN' : 'AR'}
            </button>
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all transform hover:scale-110" aria-label="Toggle theme">
              {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
            
            <div className="relative hidden lg:block" ref={dropdownRef}>
              <button onClick={() => setIsDropdownOpen(o => !o)}>
                <img src={currentUser.avatarUrl} className="w-9 h-9 rounded-full border-2 border-green-400" alt="avatar" />
              </button>
              <div className={`absolute end-0 mt-2 w-48 origin-top-end bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 transition-all duration-200 ease-out ${isDropdownOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                  <button onClick={() => { navigateToProfile(currentUserId); setIsDropdownOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 w-full text-start">
                    <UserIcon className="w-4 h-4" />
                    {t("profile")}
                  </button>
                  <button onClick={() => { setActiveView('settings'); setIsDropdownOpen(false); }} className="w-full text-start block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800">{t("settings")}</button>
                  <div className="my-1 h-px bg-gray-200 dark:bg-gray-700" />
                  <button onClick={onLogout} className="flex items-center gap-3 w-full text-start px-4 py-2 text-sm text-red-600 dark:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800">
                    <LogoutIcon className="w-4 h-4" />
                    {t("logout")}
                  </button>
                </div>
            </div>
            
            <div className="lg:hidden">
              <button onClick={() => setIsMenuOpen(o => !o)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Toggle menu">
                 {isMenuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={`lg:hidden absolute top-full left-0 w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-sm shadow-md border-t border-gray-200 dark:border-gray-800 transition-all duration-300 ease-in-out ${isMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
          <div className="mx-auto max-w-screen-xl px-4 py-4">
            <div className="flex flex-col space-y-1">
              {mainRoutes.map((r) => (
                <a key={r.viewId} href="#" onClick={(e) => {
                  e.preventDefault();
                  setActiveView(r.viewId);
                  setIsMenuOpen(false);
                }} className={`px-3 py-2 rounded-lg text-base font-medium transition-colors ${activeView === r.viewId ? "bg-green-400/10 text-green-400" : "hover:bg-gray-100 dark:hover:bg-gray-800"}`}>
                  {locale === 'ar' ? r.ar : r.en}
                </a>
              ))}
               {currentUser.role === 'admin' && (
                <a key={adminNavRoute.viewId} href="#" onClick={(e) => {
                  e.preventDefault();
                  setActiveView(adminNavRoute.viewId);
                  setIsMenuOpen(false);
                }} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-base font-medium transition-colors ${activeView === adminNavRoute.viewId ? "bg-green-400/10 text-green-400" : "hover:bg-gray-100 dark:hover:bg-gray-800"}`}>
                   <ShieldCheckIcon className="w-5 h-5" />
                   {locale === 'ar' ? adminNavRoute.ar : adminNavRoute.en}
                </a>
              )}
              <div className="my-2 h-px bg-gray-200 dark:bg-gray-700" />
               <a href="#" onClick={(e) => { e.preventDefault(); navigateToProfile(currentUserId); setIsMenuOpen(false); }} className="flex items-center gap-3 px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <img src={currentUser.avatarUrl} className="w-8 h-8 rounded-full" alt="avatar" />
                <div>
                  <p>{t("myProfile")}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{currentUser.name}</p>
                </div>
              </a>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveView('settings'); setIsMenuOpen(false); }} className="px-3 py-2 text-base font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">{t("settings")}</a>
              <button onClick={() => { onLogout(); setIsMenuOpen(false); }} className="flex items-center gap-3 w-full text-start px-3 py-2 text-base font-medium text-red-600 dark:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg">
                <LogoutIcon className="w-5 h-5" />
                {t("logout")}
              </button>
            </div>
          </div>
        </div>
    </nav>
  );
};