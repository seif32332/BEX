import React, { useState, useEffect } from 'react';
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
import type { ViewType } from './types';
import { usePosts } from './hooks/usePosts';
import { authService } from './services/authService';
import { socketService } from './services/socketService';

const App: React.FC = () => {
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeView, setActiveView] = useState<ViewType>('home');
  const [viewedProfileId, setViewedProfileId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [locale, setLocale] = useState<'ar' | 'en'>('ar');
  const [authError, setAuthError] = useState<string | null>(null);
  
  const { data: posts, isLoading, error } = usePosts();

  useEffect(() => {
    authService.checkSession().then(user => {
      if (user) {
        setIsAuthenticated(true);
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
      setAuthError(null); // Clear error on new attempt
      const user = await authService.login(credentials);
      setIsAuthenticated(true);
      setViewedProfileId(user.id);
      setActiveView('home');
      socketService.connect(user.id);
    } catch (err) {
      console.error("Login failed:", err);
      const errorMessage = (err as Error).message || "An unknown error occurred.";
       const displayMessage = errorMessage.includes('Failed to fetch') 
        ? "لا يمكن الوصول إلى الخادم. يرجى التحقق من اتصالك بالإنترنت." 
        : errorMessage.includes('Unauthorized')
        ? "البريد الإلكتروني أو كلمة المرور غير صحيحة."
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
    if (isLoading && (activeView === 'feed' || activeView === 'profile')) {
      return <div className="text-center p-10">Loading...</div>;
    }
    if (error && (activeView === 'feed' || activeView === 'profile')) {
      return <div className="text-center p-10 text-red-500">Failed to load content.</div>;
    }

    const feedProps = {
      posts: posts || [],
      navigateToProfile: navigateToProfile,
    };

    switch (activeView) {
      case 'home':
        return <Home />;
      case 'feed':
        return <Feed {...feedProps} />;
      case 'deals':
        return <DealsMarketplace />;
      case 'rooms':
        return <IndustryRooms />;
      case 'profile':
        if (!viewedProfileId) return <Home />;
        return <UserProfile 
            key={viewedProfileId} // Add key to force re-render on profile change
            userId={viewedProfileId} 
            navigateToProfile={navigateToProfile}
          />;
      case 'chat':
        return <Chat />;
      case 'jobs':
        return <Jobs />;
      case 'settings':
        return <Settings setActiveView={setActiveView} />;
      case 'verification':
        return <Verification setActiveView={setActiveView} />;
      default:
        return <Home />;
    }
  };
  
  if (isAuthLoading) {
    return <div className="min-h-screen bg-bex-darker flex items-center justify-center text-bex-light-gray">Loading Session...</div>;
  }

  if (!isAuthenticated) {
    return <Auth onLogin={handleLogin} error={authError} />;
  }
  
  const viewsWithSidebar: ViewType[] = ['home', 'feed', 'profile', 'deals', 'rooms'];

  return (
    <div className="min-h-screen bg-bex-lighter dark:bg-bex-darker text-bex-dark-text dark:text-bex-light-gray font-sans transition-colors duration-300">
      <Navbar
        activeView={activeView}
        setActiveView={setActiveView}
        navigateToProfile={navigateToProfile}
        locale={locale}
        setLocale={setLocale}
        theme={theme}
        setTheme={setTheme}
        onLogout={handleLogout}
      />
      <main className="mx-auto max-w-screen-xl px-3 py-4">
        {viewsWithSidebar.includes(activeView) ? (
          <div className="grid grid-cols-12 gap-8">
            <div className="col-span-12 lg:col-span-8">
              {renderActiveView()}
            </div>
            <div className="hidden lg:block lg:col-span-4">
              <RightSidebar />
            </div>
          </div>
        ) : (
          renderActiveView()
        )}
      </main>
    </div>
  );
};

export default App;