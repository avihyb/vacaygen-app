import { useState, useEffect } from 'react';
import {
  History,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Clock,
  Loader2,
  Zap,
  Trash2,
} from 'lucide-react';
import { fetchAuthSession } from 'aws-amplify/auth';

// API base URL — set VITE_API_URL in your .env file


export default function Sidebar({ user, onSelectHistory, isOpen, setIsOpen, refreshHistoryCounter, onHistoryLoaded }) {
  const [history, setHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  useEffect(() => {
    if (user) {
      fetchHistory();
    } else {
      setHistory([]);
    }
  }, [user, refreshHistoryCounter]);

  const fetchHistory = async () => {
    setIsLoadingHistory(true);
    try {
      // Get Cognito JWT for the Authorization header
      const session = await fetchAuthSession();
      const token = session.tokens?.accessToken?.toString();

      const baseUrl = import.meta.env.VITE_API_URL
        ? `${import.meta.env.VITE_API_URL}/archive`
        : (() => { throw new Error('VITE_API_URL is not set. Add it to your .env file.'); })();

      const API_URL = user?.userId ? `${baseUrl}?userId=${user.userId}` : baseUrl;

      const res = await fetch(API_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('API not available');
      
      const data = await res.json();
      console.log("RAW HISTORY RESPONSE:", data);
      
      if (!data || !Array.isArray(data.archive_routes)) {
        console.warn("API response is missing 'archive_routes' array:", data);
        setHistory([]);
        return;
      }
      setHistory(data.archive_routes);
      if (onHistoryLoaded) onHistoryLoaded(data.archive_routes);
    } catch (err) {
      console.error('Failed to fetch route history:', err);
      // Leave history empty — real data will populate once the API is wired up
      setHistory([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleDelete = async (e, routeId) => {
    e.stopPropagation();
    try {
      const session = await fetchAuthSession();
      const token = session.tokens?.accessToken?.toString();

      const API_URL = import.meta.env.VITE_API_URL
        ? `${import.meta.env.VITE_API_URL}/archive?routeId=${routeId}&userId=${user.userId}`
        : '';

      if (!API_URL) return;

      const res = await fetch(API_URL, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error('Failed to delete route');
      
      setHistory((prev) => prev.filter((item) => (item.id || item.routeId) !== routeId));
    } catch (err) {
      console.error('Error deleting route:', err);
    }
  };

  const formatDate = (item) => {
    const d = new Date(item.timestamp || item.createdAt || item.date || Date.now());
    if (isNaN(d.getTime())) return 'Unknown Date';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <>


      {/* Sidebar drawer */}
      <aside
        className={`
          fixed top-0 left-0 h-full z-30
          w-64 bg-card border-r border-gray-800
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
      >
        {/* Sidebar header */}
        <div className="flex items-center gap-2 px-4 py-5 border-b border-gray-800">
          <History className="w-5 h-5 text-primary" />
          <h2 className="text-sm font-semibold text-textMain tracking-wide">Route History</h2>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-2">
          {!user ? (
            <p className="text-xs text-gray-500 text-center mt-8 px-4">
              Sign in to see your past routes.
            </p>
          ) : isLoadingHistory ? (
            <div className="flex justify-center mt-10">
              <Loader2 className="w-5 h-5 text-primary animate-spin" />
            </div>
          ) : history.length === 0 ? (
            <p className="text-xs text-gray-500 text-center mt-8 px-4">
              No routes yet. Generate one!
            </p>
          ) : (
            <ul className="space-y-1 px-2">
              {history.map((item, index) => {
                const currentId = item.id || item.routeId;
                return (
                <li key={currentId || index} className="relative group">
                  <button
                    onClick={() => {
                      console.log("CLICKED HISTORY ITEM:", item);
                      onSelectHistory({
                        ...item,
                        path_sample: item.path_sample || item.path || item.coordinates || [],
                        routeMetadata: item.routeMetadata || { description: item.description || '' },
                      });
                      // Auto-close on mobile (narrow screens)
                      if (window.innerWidth < 768) setIsOpen(false);
                    }}
                    className="
                      w-full text-left px-3 py-3 rounded-xl
                      hover:bg-gray-800/60
                      transition-colors duration-150
                    "
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 mt-0.5 text-secondary shrink-0" />
                        <span className="text-sm text-textMain group-hover:text-primary line-clamp-2 leading-snug transition-colors pr-2">
                          {item.prompt || item.userPrompt || item.name || item.title || 'Saved Route'}
                        </span>
                      </div>
                      {currentId && (
                        <div
                          onClick={(e) => handleDelete(e, currentId)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-400 hover:bg-gray-800/80 transition-all opacity-0 group-hover:opacity-100"
                          title="Delete Route"
                        >
                          <Trash2 className="w-4 h-4" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-1.5 ml-5">
                      <Clock className="w-3 h-3 text-gray-600" />
                      <span className="text-xs text-gray-500">{formatDate(item)}</span>
                    </div>
                  </button>
                </li>
              )})}
            </ul>
          )}
        </div>

        {/* Footer — refresh button */}
        {user && (
          <div className="border-t border-gray-800 p-3">
            <button
              onClick={fetchHistory}
              disabled={isLoadingHistory}
              className="w-full py-2 text-xs text-gray-400 hover:text-primary transition-colors flex items-center justify-center gap-1"
            >
              <Zap className="w-3 h-3" />
              Refresh History
            </button>
          </div>
        )}
      </aside>

      {/* Backdrop overlay on mobile when sidebar is open */}
      {isOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/40 md:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}
