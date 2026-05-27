import { ArrowLeft, User, MapPin, TrendingUp, Route, Zap, Calendar } from 'lucide-react';

function StatCard({ icon: Icon, label, value, color = 'text-primary' }) {
  return (
    <div className="bg-background/60 border border-gray-800 rounded-xl p-5 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-gray-400 text-xs font-medium uppercase tracking-widest">
        <Icon className={`w-4 h-4 ${color}`} />
        {label}
      </div>
      <span className={`text-3xl font-bold ${color}`}>{value}</span>
    </div>
  );
}

export default function UserProfile({ user, userTier, history = [], onBack }) {
  const email = user?.signInDetails?.loginId ?? user?.username ?? 'Unknown';

  const totalRoutes = history.length;

  const totalDistanceKm = history
    .reduce((acc, route) => {
      const d = route.distanceKm ?? route.routeMetadata?.distanceKm ?? 0;
      return acc + d;
    }, 0)
    .toFixed(2);

  const totalElevationM = history.reduce((acc, route) => {
    const e = route.elevationGainMeters ?? route.routeMetadata?.elevationGainMeters ?? 0;
    return acc + e;
  }, 0);

  return (
    <div className="min-h-screen bg-background text-textMain flex flex-col font-sans">
      {/* Top bar */}
      <div className="h-14 flex items-center px-6 border-b border-gray-800/60 bg-background/80 backdrop-blur-md sticky top-0 z-30">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Map
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 container mx-auto max-w-3xl px-4 py-10 flex flex-col gap-8">

        {/* Page heading */}
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-primary/10 border border-primary/20">
            <User className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-textMain">User Profile</h1>
            <p className="text-sm text-gray-500">Your account details and lifetime stats</p>
          </div>
        </div>

        {/* ── Account Details ──────────────────────────────────────────────── */}
        <section className="bg-card border border-gray-800 rounded-2xl p-6 flex flex-col gap-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Account Details</h2>

          <div className="flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center gap-3">
              {/* Avatar circle */}
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-background font-bold text-lg select-none">
                {email[0]?.toUpperCase()}
              </div>
              <div>
                <p className="text-textMain font-medium">{email}</p>
                <p className="text-xs text-gray-500 mt-0.5">Cognito User</p>
              </div>
            </div>

            {/* Tier badge */}
            {userTier === 'pro' ? (
              <span className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-bold bg-gradient-to-r from-amber-400 to-orange-500 text-background shadow-[0_0_16px_rgba(251,191,36,0.35)] select-none">
                <Zap className="w-3.5 h-3.5" /> PRO
              </span>
            ) : (
              <span className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-sm font-medium bg-gray-800 text-gray-400 border border-gray-700 select-none">
                Regular
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
            <Calendar className="w-4 h-4" />
            <span>Member since — <span className="text-gray-400 italic">data not yet available</span></span>
          </div>
        </section>

        {/* ── Lifetime Statistics ───────────────────────────────────────────── */}
        <section className="flex flex-col gap-4">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-widest">Lifetime Statistics</h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard icon={Route}      label="Total Routes"    value={totalRoutes}      color="text-primary" />
            <StatCard icon={MapPin}     label="Total Distance"  value={`${totalDistanceKm} km`} color="text-secondary" />
            <StatCard icon={TrendingUp} label="Total Elevation" value={`${totalElevationM} m`}  color="text-amber-400" />
          </div>

          {totalRoutes === 0 && (
            <p className="text-sm text-gray-600 text-center mt-2">
              No routes yet. Generate your first one!
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
