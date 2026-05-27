import { useState, useEffect } from 'react';
import { Send, MapPin, MapPinOff, Loader2, AlertTriangle } from 'lucide-react';

export default function ChatInterface({ onSubmit, isLoading, hasSubmitted }) {
  const [prompt, setPrompt] = useState('');
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [isRequestingLocation, setIsRequestingLocation] = useState(false);

  useEffect(() => {
    requestLocation();
  }, []);

  const requestLocation = () => {
    setIsRequestingLocation(true);
    setLocationError('');
    setLocation(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser.');
      setIsRequestingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude
        });
        setLocationError('');
        setIsRequestingLocation(false);
      },
      (error) => {
        // Map error codes to actionable messages
        const messages = {
          1: 'Location permission was denied. Please allow location access in your browser settings and try again.',
          2: 'Your position could not be determined. Make sure Location Services are enabled in your OS settings.',
          3: 'Location request timed out. Please check your connection or OS Location Services and try again.',
        };
        setLocationError(messages[error.code] || 'An unknown location error occurred.');
        setIsRequestingLocation(false);
      },
      {
        enableHighAccuracy: false,  // low-accuracy is faster and avoids GPS timeout on desktops
        timeout: 15000,             // wait up to 15 s before firing the error callback
        maximumAge: 60000,          // accept a cached position up to 1 min old
      }
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;
    onSubmit(prompt, location);   // location may be null; App handles the auth gate first
  };

  const canSend = prompt.trim() && !isLoading;

  return (
    <div 
      className={`w-full max-w-4xl mx-auto transition-all duration-700 ease-in-out flex flex-col`}
      style={{ marginTop: hasSubmitted ? '1rem' : '30vh' }}
    >
      
      <div 
        className={`text-center transition-all duration-700 ease-in-out overflow-hidden ${hasSubmitted ? 'opacity-0 h-0 mb-0' : 'opacity-100 h-32 mb-8'}`}
      >
        <h1 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary mb-4">
          VacayGen AI
        </h1>
        <p className="text-lg text-textMain">Generate personalized running routes instantly.</p>
      </div>

      <form 
        onSubmit={handleSubmit} 
        className={`relative bg-card rounded-2xl shadow-2xl border border-gray-800 transition-all duration-300 ${isLoading ? 'opacity-80' : 'hover:border-gray-600'}`}
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="e.g., A scenic 5k run passing by the nearest park..."
          className="w-full bg-transparent text-textMain p-6 pr-16 text-lg rounded-2xl resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all min-h-[120px]"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
        />
        
        <div className="absolute bottom-4 right-4 flex items-center space-x-3">
          {/* Location status chip */}
          <div className="flex items-center text-sm">
            {isRequestingLocation ? (
              <span className="text-gray-400 flex items-center gap-1">
                <Loader2 className="w-4 h-4 animate-spin" /> Locating…
              </span>
            ) : location ? (
              <span className="text-secondary flex items-center gap-1">
                <MapPin className="w-4 h-4" /> Location Ready
              </span>
            ) : (
              <button 
                type="button" 
                onClick={requestLocation}
                title="Click to retry location"
                className="text-amber-400 flex items-center gap-1 hover:text-amber-300 transition-colors"
              >
                <MapPinOff className="w-4 h-4" /> Retry Location
              </button>
            )}
          </div>
          
          {/* Send button — only blocked when prompt is empty */}
          <button
            type="submit"
            disabled={!canSend}
            className={`p-3 rounded-xl flex items-center justify-center transition-all ${
              !canSend 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-primary text-background hover:bg-secondary hover:shadow-[0_0_15px_rgba(102,252,241,0.5)]'
            }`}
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
          </button>
        </div>
      </form>
      
      {/* Location error banner — informational, does not block submission */}
      {locationError && !location && (
        <div className="mt-3 flex items-start gap-2 text-amber-400 text-sm bg-amber-400/10 border border-amber-400/30 rounded-xl px-4 py-3">
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{locationError}</span>
        </div>
      )}
    </div>
  );
}
