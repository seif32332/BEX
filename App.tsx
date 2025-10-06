import React, { useState, useEffect, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { DealsMarketplace } from './components/DealsMarketplace';
import { IndustryRooms } from './components/IndustryRooms';
import { RightSidebar } from './components/RightSidebar';
import { Auth } from './components/Auth';
import { UserProfile } from './components/UserProfile';
import { Home } from './components/Home';
import { Chat } from './components/Chat';
import { Jobs } from './components/Jobs';
import { Settings } from './components/Settings';
import { Verification } from './components/Verification';
import { Feed } from './components/Feed';
import { CreateDealForm } from './components/CreateDealForm';
import { HiringDashboard } from './components/HiringDashboard';
import { Admin } from './components/Admin';
import type { ViewType } from './types';
import { authService } from './services/authService';
import { socketService } from './services/socketService';
import { i18n, Locale } from './i18n';
import { I18nProvider } from './hooks/useI18n';


const App: React.FC = () => {
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeView, setActiveView] = useState<ViewType>('deals');
  const [viewedProfileId, setViewedProfileId] = useState<string | null>(null);
  const [initialSelectedId, setInitialSelectedId] = useState<{ view: 'deals' | 'chat', id: string } | null>(null);
  const [highlightedPostId, setHighlightedPostId] = useState<string | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [locale, setLocale] = useState<Locale>('ar');
  const [authError, setAuthError] = useState<string | null>(null);
  
  const highlightTimeoutRef = useRef<number | null>(null);

  const t = i18n(locale);

  useEffect(() => {
    authService.checkSession().then(user => {
      if (user) {
        setIsAuthenticated(true);
        if (user.role === 'admin') {
          setActiveView('admin');
        } else if (user.role === 'company') {
          setActiveView('hiring');
        } else {
          setActiveView('home');
        }
        setViewedProfileId(user.id);
        socketService.connect(user.id);
      }
    }).finally(() => {
      setIsAuthLoading(false);
    });
  }, []);
  
  const navigateToProfile = (userId: string) => {
    setViewedProfileId(userId);
    setActiveView('profile');
  };

  const navigateTo = (view: 'deals' | 'chat' | 'feed', id: string) => {
    if (view === 'feed') {
        setActiveView('feed');
        setHighlightedPostId(id);

        if (highlightTimeoutRef.current) {
            clearTimeout(highlightTimeoutRef.current);
        }
        highlightTimeoutRef.current = window.setTimeout(() => {
            setHighlightedPostId(null);
        }, 2000);

    } else {
      setInitialSelectedId({ view, id });
      setActiveView(view);
    }
  };

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = locale;
    root.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);
  
  const handleLogin = async (credentials: {email: string, password: string}) => {
    try {
      setAuthError(null);
      const user = await authService.login(credentials);
      setIsAuthenticated(true);
      setViewedProfileId(user.id);
      if (user.role === 'admin') {
          setActiveView('admin');
        } else if (user.role === 'company') {
          setActiveView('hiring');
        } else {
          setActiveView('home');
        }
      socketService.connect(user.id);
    } catch (err) {
      console.error("Login failed:", err);
      const errorMessage = (err as Error).message || "An unknown error occurred.";
       const displayMessage = errorMessage.includes('Failed to fetch') 
        ? t('loginErrorServer')
        : errorMessage.includes('Unauthorized')
        ? t('loginErrorUnauthorized')
        : errorMessage;
      setAuthError(displayMessage);
    }
  };

  const handleLogout = async () => {
    try {
      await authService.logout();
      socketService.disconnect();
    } catch (error) {
      console.error("Logout API call failed, but logging out client-side anyway:", error);
    } finally {
      setIsAuthenticated(false);
      setViewedProfileId(null);
      setActiveView('home');
    }
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'home':
        return <Home />;
      case 'feed':
        return <Feed navigateToProfile={navigateToProfile} highlightedPostId={highlightedPostId} />;
      case 'deals':
        const initialDealId = initialSelectedId?.view === 'deals' ? initialSelectedId.id : null;
        return <DealsMarketplace 
            setActiveView={setActiveView}
            initialDealId={initialDealId}
        />;
      case 'createDeal':
        return <CreateDealForm setActiveView={setActiveView} />;
      case 'rooms':
        return <IndustryRooms navigateToProfile={navigateToProfile} />;
      case 'hiring':
        return <HiringDashboard />;
       case 'admin':
        return <Admin setActiveView={setActiveView} />;
      case 'profile':
        if (!viewedProfileId) return <Home />;
        return <UserProfile 
            key={viewedProfileId}
            userId={viewedProfileId} 
            navigateToProfile={navigateToProfile}
            navigateTo={navigateTo}
            setActiveView={setActiveView}
          />;
      case 'chat':
        const targetUserId = initialSelectedId?.view === 'chat' ? initialSelectedId.id : null;
        return <Chat targetUserId={targetUserId} />;
      case 'jobs':
        return <Jobs navigateToProfile={navigateToProfile} />;
      case 'settings':
        return <Settings setActiveView={setActiveView} navigateToProfile={navigateToProfile} />;
      case 'verification':
        return <Verification setActiveView={setActiveView} />;
      default:
        return <Home />;
    }
  };
  
  if (isAuthLoading) {
    return <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-200">{t('loadingSession')}</div>;
  }

  const i18nValue = { locale, setLocale, t };

  if (!isAuthenticated) {
    return (
      <I18nProvider value={i18nValue}>
        <Auth onLogin={handleLogin} error={authError} />
      </I18nProvider>
    );
  }
  
  const viewsWithSidebar: ViewType[] = ['home', 'feed', 'profile', 'deals', 'rooms', 'jobs', 'hiring'];

  return (
    <I18nProvider value={i18nValue}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-200 font-sans transition-colors duration-300">
        <Navbar
          activeView={activeView}
          setActiveView={setActiveView}
          navigateToProfile={navigateToProfile}
          navigateTo={navigateTo}
          theme={theme}
          setTheme={setTheme}
          onLogout={handleLogout}
        />
        <main className="mx-auto max-w-screen-xl px-4 py-4">
          {viewsWithSidebar.includes(activeView) ? (
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-12 lg:col-span-8">
                {renderActiveView()}
              </div>
              <div className="hidden lg:block lg:col-span-4">
                <RightSidebar navigateTo={navigateTo} navigateToProfile={navigateToProfile} />
              </div>
            </div>
          ) : (
            renderActiveView()
          )}
        </main>
      </div>
    </I18nProvider>
  );
};

export default App;