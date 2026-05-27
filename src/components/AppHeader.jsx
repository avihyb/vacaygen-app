import { LogOut, Zap, Menu } from 'lucide-react';

export default function AppHeader({ user, userTier, isTierLoading, onSignIn, onSignOut, onToggleSidebar, onProfileClick }) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 h-14 flex items-center justify-between px-6 bg-background/80 backdrop-blur-md border-b border-gray-800/60">
      {/* Brand */}
      <div className="flex items-center gap-2 select-none">
        {user && (
          <button 
            onClick={onToggleSidebar}
            className="p-1.5 -ml-2 mr-1 rounded-lg text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
            title="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}
        <button 
          onClick={() => window.location.href = '/'}
          className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary tracking-tight hover:opacity-80 transition-opacity"
        >
          VacayGen AI
        </button>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {user ? (
          <>
            {/* Tier badge — sourced from Cognito custom:tier */}
            {isTierLoading ? (
              // Skeleton placeholder while attribute is fetching (prevents flicker)
              <span className="w-16 h-6 rounded-full bg-gray-800 animate-pulse" />
            ) : userTier === 'pro' ? (
              <span
                className="
                  flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold
                  bg-gradient-to-r from-amber-400 to-orange-500
                  text-background shadow-[0_0_12px_rgba(251,191,36,0.4)]
                  select-none
                "
              >
                <Zap className="w-3 h-3" />
                PRO
              </span>
            ) : (
              <span
                className="
                  flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium
                  bg-gray-800 text-gray-400 border border-gray-700
                  select-none
                "
              >
                Regular
              </span>
            )}

            {/* Email / username — clicking opens profile */}
            <button
              onClick={onProfileClick}
              className="text-sm text-gray-500 hidden sm:block hover:text-white transition-colors cursor-pointer"
            >
              {user.signInDetails?.loginId ?? user.username}
            </button>

            {/* Sign out */}
            <button
              onClick={onSignOut}
              title="Sign out"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </>
        ) : (
          <button
            onClick={onSignIn}
            className="px-4 py-1.5 text-sm font-semibold text-background bg-primary rounded-lg hover:bg-secondary transition-colors"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
