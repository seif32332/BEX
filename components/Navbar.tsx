import React, { useState, useEffect, useRef } from 'react';
import type { ViewType } from '../types';
import { mainRoutes } from '../config/routes';
import { ChevronLeftIcon, MagnifyingGlassIcon, BellIcon, SunIcon, MoonIcon, MessageSquareIcon, LogoutIcon, UserIcon, Bars3Icon, XMarkIcon } from './icons/Icons';
import { authService } from '../services/authService';

interface NavbarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  navigateToProfile: (userId: string) => void;
  locale: 'ar' | 'en';
  setLocale: (locale: 'ar' | 'en') => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeView, setActiveView, navigateToProfile, locale, setLocale, theme, setTheme, onLogout }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const t = (ar: string, en: string) => (locale === 'ar' ? ar : en);
  const currentUser = authService.getCurrentUser()!;
  const currentUserId = authService.getCurrentUserId()!;
  
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownRef]);

  // Close one menu if the other opens
  useEffect(() => {
    if (isMenuOpen) setIsDropdownOpen(false);
  }, [isMenuOpen]);
  
  useEffect(() => {
    if (isDropdownOpen) setIsMenuOpen(false);
  }, [isDropdownOpen]);

  // Close menu on resize to desktop
  useEffect(() => {
      const handleResize = () => {
          if (window.innerWidth >= 1024) {
              setIsMenuOpen(false);
          }
      };
      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <nav className="sticky top-0 z-50 backdrop-blur bg-bex-lighter/80 dark:bg-bex-dark/80 border-b border-gray-200 dark:border-gray-800">
      <div className="mx-auto max-w-screen-xl px-3">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Left Section */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.history.back()}
              className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Back"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
            <a href="#" onClick={(e) => { e.preventDefault(); setActiveView('home'); }} className="flex items-center gap-2">
              <MessageSquareIcon className="h-6 w-6 text-bex-accent" />
              <span className="font-semibold text-lg">Bex</span>
            </a>
            <div className="hidden md:block w-72 ml-4">
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3">
                    <MagnifyingGlassIcon className="h-4 w-4 opacity-60" />
                </div>
                 <input
                  type="text"
                  placeholder={t("ابحث...", "Search...")}
                  className="block w-full rounded-full bg-bex-light dark:bg-bex-darker border border-gray-300 dark:border-gray-700 py-2 pr-10 pl-4 placeholder-bex-gray-text dark:placeholder-bex-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
                />
              </div>
            </div>
          </div>
          
          {/* Center Section (Desktop Nav) */}
          <div className="hidden lg:flex flex-grow justify-center gap-2">
            {mainRoutes.map((r) => (
              <a
                key={r.viewId}
                href="#"
                onClick={(e) => {e.preventDefault(); setActiveView(r.viewId);}}
                className={`px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${activeView === r.viewId ? "bg-bex-accent/10 text-bex-accent" : "hover:bg-gray-500/10"}`}
              >
                {t(r.ar, r.en)}
              </a>
            ))}
          </div>

          {/* Right Section */}
          <div className="flex items-center gap-1">
            <div className="relative">
              <button className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all transform hover:scale-110" aria-label="Notifications">
                <BellIcon className="h-5 w-5" />
              </button>
              <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-bex-lighter dark:border-bex-dark"></span>
            </div>
            <button onClick={() => setLocale(locale === "ar" ? "en" : "ar")} className="px-3 py-2 rounded-full text-sm font-semibold hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              {locale.toUpperCase()}
            </button>
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-all transform hover:scale-110" aria-label="Toggle theme">
              {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
            
            {/* Desktop Avatar Dropdown */}
            <div className="relative hidden lg:block" ref={dropdownRef}>
              <button onClick={() => setIsDropdownOpen(o => !o)}>
                <img src={currentUser.avatarUrl} className="w-9 h-9 rounded-full border-2 border-bex-accent" alt="avatar" />
              </button>
              <div className={`absolute ltr:right-0 rtl:left-0 mt-2 w-48 origin-top-right bg-bex-light dark:bg-bex-dark border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 transition-all duration-200 ease-out ${isDropdownOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}`}>
                  <a href="#" onClick={(e) => { e.preventDefault(); navigateToProfile(currentUserId); setIsDropdownOpen(false); }} className="flex items-center gap-3 px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800 w-full text-right">
                    <UserIcon className="w-4 h-4" />
                    {t("الملف الشخصي", "Profile")}
                  </a>
                  <a href="#" onClick={(e) => { e.preventDefault(); setActiveView('settings'); setIsDropdownOpen(false); }} className="block px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-800">{t("الإعدادات", "Settings")}</a>
                  <div className="my-1 h-px bg-gray-200 dark:bg-gray-700" />
                  <button onClick={onLogout} className="flex items-center gap-3 w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-800">
                    <LogoutIcon className="w-4 h-4" />
                    {t("تسجيل الخروج", "Logout")}
                  </button>
                </div>
            </div>
            
            {/* Mobile Menu Toggle */}
            <div className="lg:hidden">
              <button onClick={() => setIsMenuOpen(o => !o)} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors" aria-label="Toggle menu">
                 {isMenuOpen ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Panel */}
      <div className={`lg:hidden absolute top-full left-0 w-full bg-bex-lighter/95 dark:bg-bex-dark/95 backdrop-blur-sm shadow-md border-t border-gray-200 dark:border-gray-800 transition-all duration-300 ease-in-out ${isMenuOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
          <div className="mx-auto max-w-screen-xl px-3 py-4">
            <div className="flex flex-col space-y-1">
              {mainRoutes.map((r) => (
                <a key={r.viewId} href="#" onClick={(e) => {
                  e.preventDefault();
                  setActiveView(r.viewId);
                  setIsMenuOpen(false);
                }} className={`px-3 py-2 rounded-lg text-base font-medium transition-colors ${activeView === r.viewId ? "bg-bex-accent/10 text-bex-accent" : "hover:bg-gray-500/10"}`}>
                  {t(r.ar, r.en)}
                </a>
              ))}
              <div className="my-2 h-px bg-gray-200 dark:bg-gray-700" />
               <a href="#" onClick={(e) => { e.preventDefault(); navigateToProfile(currentUserId); setIsMenuOpen(false); }} className="flex items-center gap-3 px-3 py-2 text-base font-medium hover:bg-gray-500/10 rounded-lg">
                <img src={currentUser.avatarUrl} className="w-8 h-8 rounded-full" alt="avatar" />
                <div>
                  <p>{t("الملف الشخصي", "My Profile")}</p>
                  <p className="text-xs text-bex-gray-text dark:text-bex-gray">{currentUser.name}</p>
                </div>
              </a>
              <a href="#" onClick={(e) => { e.preventDefault(); setActiveView('settings'); setIsMenuOpen(false); }} className="px-3 py-2 text-base font-medium hover:bg-gray-500/10 rounded-lg">{t("الإعدادات", "Settings")}</a>
              <button onClick={() => { onLogout(); setIsMenuOpen(false); }} className="flex items-center gap-3 w-full text-left px-3 py-2 text-base font-medium text-red-600 dark:text-red-500 hover:bg-gray-500/10 rounded-lg">
                <LogoutIcon className="w-5 h-5" />
                {t("تسجيل الخروج", "Logout")}
              </button>
            </div>
          </div>
        </div>
    </nav>
  );
};