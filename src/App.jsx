import { useState, useEffect } from 'react';
import { Authenticator, ThemeProvider, createTheme } from '@aws-amplify/ui-react';
import { getCurrentUser, signOut as authSignOut, fetchUserAttributes, fetchAuthSession } from 'aws-amplify/auth';
import { Hub } from 'aws-amplify/utils';
import { X } from 'lucide-react';

import AppHeader from './components/AppHeader';
import Sidebar from './components/Sidebar';
import ChatInterface from './components/ChatInterface';
import RouteMap from './components/RouteMap';
import ElevationGraph from './components/ElevationGraph';
import UserProfile from './components/UserProfile';
import AuthPage from './components/AuthPage';

// ─── Amplify Authenticator custom theme ───────────────────────────────────────
const amplifyTheme = createTheme({
  name: 'vacaygen-dark',
  tokens: {
    colors: {
      brand: {
        primary: {
          10:  { value: '#0B0C10' },
          20:  { value: '#0B0C10' },
          40:  { value: '#1F2833' },
          60:  { value: '#45A29E' },
          80:  { value: '#45A29E' },
          90:  { value: '#66FCF1' },
          100: { value: '#66FCF1' },
        },
      },
    },
    components: {
      authenticator: {
        router: {
          borderWidth: { value: '0' },
          backgroundColor: { value: 'transparent' },
          boxShadow: { value: 'none' },
        },
      },
      button: {
        primary: {
          backgroundColor: { value: '{colors.brand.primary.90}' },
          color: { value: '#0B0C10' },
          _hover: { backgroundColor: { value: '{colors.brand.primary.80}' } },
        },
        link: { color: { value: '{colors.brand.primary.90}' } },
      },
      fieldcontrol: {
        backgroundColor: { value: '#0B0C10' },
        borderColor: { value: '#374151' },
        color: { value: '#C5C6C7' },
        _focus: { borderColor: { value: '#66FCF1' } },
      },
      tabs: {
        item: {
          color: { value: '#6B7280' },
          _active: {
            color: { value: '#66FCF1' },
            borderColor: { value: '#66FCF1' },
          },
          _hover: { color: { value: '#45A29E' } },
        },
      },
      text: { primary: { value: '#C5C6C7' } },
      heading: { color: { value: '#C5C6C7' } },
      label: { color: { value: '#9CA3AF' } },
    },
  },
});

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  // Route state
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [isLoading, setIsLoading]       = useState(false);
  const [routeData, setRouteData]       = useState(null);
  const [routeError, setRouteError]     = useState(null);
  const [isViewingArchive, setIsViewingArchive] = useState(false);
  const [refreshHistoryCounter, setRefreshHistoryCounter] = useState(0);

  // App Layout state
  const [isSidebarOpen, setIsSidebarOpen]     = useState(false);
  const [isViewingProfile, setIsViewingProfile] = useState(false);
  const [sidebarHistory, setSidebarHistory]    = useState([]);

  // Auth state
  const [user, setUser]                     = useState(null);
  const [showAuthModal, setShowAuthModal]   = useState(false);
  const [pendingRequest, setPendingRequest] = useState(null);

  // User tier — sourced from Cognito custom:tier attribute
  const [userTier, setUserTier]           = useState('regular');
  const [isTierLoading, setIsTierLoading] = useState(false);

  // ── Auth lifecycle ────────────────────────────────────────────────────────
  useEffect(() => {
    checkUser();

    const unsubscribe = Hub.listen('auth', ({ payload }) => {
      if (payload.event === 'signedIn') {
        checkUser().then(() => {
          setShowAuthModal(false);
          if (pendingRequest) {
            executeGenerateRoute(pendingRequest.prompt, pendingRequest.location);
            setPendingRequest(null);
          }
        });
      } else if (payload.event === 'signedOut') {
        setUser(null);
        setUserTier('regular');
      }
    });

    return () => unsubscribe();
  }, [pendingRequest]);

  const checkUser = async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
      // Fetch Cognito user attributes to read custom:tier
      await loadUserTier();
      return currentUser;
    } catch {
      setUser(null);
      setUserTier('regular');
      return null;
    }
  };

  const loadUserTier = async () => {
    setIsTierLoading(true);
    try {
      const attrs = await fetchUserAttributes();
      // custom:tier is 'pro' or 'regular'; default to 'regular' if absent
      setUserTier(attrs['custom:tier'] === 'pro' ? 'pro' : 'regular');
    } catch {
      setUserTier('regular');
    } finally {
      setIsTierLoading(false);
    }
  };

  const handleSignOut = async () => {
    try { await authSignOut(); } catch (e) { console.error(e); }
  };

  // ── Route generation ──────────────────────────────────────────────────────
  const handleGenerateRouteClick = (prompt, location) => {
    if (!user) {
      setPendingRequest({ prompt, location });
      setShowAuthModal(true);
      return;
    }
    executeGenerateRoute(prompt, location);
  };

  const executeGenerateRoute = async (prompt, location) => {
    setIsLoading(true);
    setHasSubmitted(true);
    setRouteError(null);

    try {
      const API_URL = import.meta.env.VITE_API_URL
        ? `${import.meta.env.VITE_API_URL}/generate`
        : (() => { throw new Error('VITE_API_URL is not set. Add it to your .env file.'); })();

      const { tokens } = await fetchAuthSession();
      const token = tokens?.accessToken?.toString();

      const userId = tokens?.idToken?.payload?.sub || user?.userId;

      const payload = {
        userId,
        startLocation: location,
        prompt,
      };

      const res = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error(`API error: ${res.status}`);

      const data = await res.json();
      console.log("RAW GENERATE RESPONSE:", data);
      
      setRouteData({
        ...data,
        coordinates: data.path_sample || data.coordinates
      });
      setIsViewingArchive(false);
      setRefreshHistoryCounter(prev => prev + 1);
    } catch (error) {
      console.error('Failed to generate route:', error);
      setRouteError('Failed to generate route. Please try again.');
      setHasSubmitted(false);
    } finally {
      setIsLoading(false);
    }
  };

  // ── History restore ───────────────────────────────────────────────────────
  const handleSelectHistory = (historyItem) => {
    setRouteData({
      ...historyItem,
      coordinates: historyItem.path_sample || historyItem.coordinates,
      elevation: historyItem.elevation,
    });
    setHasSubmitted(true);
    setIsViewingArchive(true);
  };

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <ThemeProvider theme={amplifyTheme} colorMode="dark">
      {showAuthModal ? (
        <AuthPage onClose={() => { setShowAuthModal(false); setPendingRequest(null); }} />
      ) : (
        <div className="min-h-screen bg-background text-textMain flex font-sans">

        {/* Profile View — replaces everything else when active */}
        {isViewingProfile ? (
          <UserProfile
            user={user}
            userTier={userTier}
            history={sidebarHistory}
            onBack={() => setIsViewingProfile(false)}
          />
        ) : (
          <>
            {/* Sidebar (only visible for signed-in users) */}
            <Sidebar 
              user={user} 
              onSelectHistory={handleSelectHistory}
              isOpen={isSidebarOpen}
              setIsOpen={setIsSidebarOpen}
              refreshHistoryCounter={refreshHistoryCounter}
              onHistoryLoaded={setSidebarHistory}
            />

            {/* Page */}
            <div className="flex-1 flex flex-col min-w-0">
              <AppHeader
                user={user}
                userTier={userTier}
                isTierLoading={isTierLoading}
                onSignIn={() => setShowAuthModal(true)}
                onSignOut={handleSignOut}
                onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
                onProfileClick={() => setIsViewingProfile(true)}
              />

          {/* Offset for fixed header */}
          <main className="flex-1 flex flex-col container mx-auto px-4 pt-20 pb-8">
            {(!routeData || isLoading) && (
              <ChatInterface
                onSubmit={handleGenerateRouteClick}
                isLoading={isLoading}
                hasSubmitted={hasSubmitted}
              />
            )}

            {/* API error banner */}
            {routeError && (
              <div className="mt-4 flex items-center gap-2 text-red-400 text-sm bg-red-400/10 border border-red-400/30 rounded-xl px-4 py-3">
                <span>⚠ {routeError}</span>
              </div>
            )}

            {hasSubmitted && (
              <div
                className={`flex-1 flex flex-col gap-6 pb-6 transition-opacity duration-700 ${
                  isLoading ? 'opacity-40' : 'opacity-100'
                }`}
              >
                {routeData?.routeMetadata?.description && (
                  <div className="bg-card p-4 rounded-xl border border-gray-800 shrink-0">
                    <h3 className="text-primary font-semibold mb-2">Route Description</h3>
                    <p className="text-sm text-textMain whitespace-pre-wrap">{routeData.routeMetadata.description}</p>
                  </div>
                )}
                
                <div className="flex-1 grid grid-rows-3 gap-6 min-h-0">
                  <div className="row-span-2 relative min-h-[300px]">
                    {routeData && <RouteMap routeCoordinates={routeData.coordinates} />}
                  </div>
                  <div className="row-span-1 min-h-[180px]">
                    {routeData && <ElevationGraph pathData={routeData.coordinates} isPro={userTier === 'pro'} />}
                  </div>
                </div>
              </div>
            )}
          </main>
            </div>
          </>
        )}
        </div>
      )}
    </ThemeProvider>
  );
}
