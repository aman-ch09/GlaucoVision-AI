import React, { useState } from 'react';
import { MapPin, Navigation, Loader2, AlertCircle } from 'lucide-react';

export default function FindDoctorButton() {
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState(null);

  const handleFindDoctor = () => {
    setIsLocating(true);
    setError(null);

    // 1. Check if the browser supports Geolocation
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      setIsLocating(false);
      return;
    }

    // 2. Ask for permission and get coordinates
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        
        // 3. Construct the exact Google Maps Search URL
        // This forces Google Maps to search for eye doctors around their exact coordinates
        const query = encodeURIComponent("Ophthalmologist OR Eye Hospital");
        const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${query}&query_place_id=${lat},${lng}`;
        
        setIsLocating(false);
        
        // 4. Open Google Maps in a new tab
        window.open(googleMapsUrl, '_blank', 'noopener,noreferrer');
      },
      (geoError) => {
        setIsLocating(false);
        // Handle permission denials or errors gracefully
        switch(geoError.code) {
          case geoError.PERMISSION_DENIED:
            setError("Location permission denied. Please enable it in your browser settings.");
            break;
          case geoError.POSITION_UNAVAILABLE:
            setError("Location information is currently unavailable.");
            break;
          case geoError.TIMEOUT:
            setError("The request to get user location timed out.");
            break;
          default:
            setError("An unknown error occurred while getting location.");
            break;
        }
      },
      {
        enableHighAccuracy: true, // Forces GPS over IP if available
        timeout: 10000,           // 10 seconds timeout
        maximumAge: 0             // Don't use a cached location
      }
    );
  };

  return (
    <div className="mt-6 flex flex-col items-start">
      <button 
        onClick={handleFindDoctor}
        disabled={isLocating}
        className={`flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm transition-all shadow-sm ${
          isLocating 
            ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 hover:shadow-md hover:-translate-y-0.5'
        }`}
      >
        {isLocating ? (
          <>
            <Loader2 size={18} className="animate-spin" />
            Acquiring GPS Coordinates...
          </>
        ) : (
          <>
            <MapPin size={18} />
            Find Nearby Ophthalmologist
            <Navigation size={14} className="ml-1 opacity-70" />
          </>
        )}
      </button>

      {/* Error Message Display */}
      {error && (
        <div className="mt-3 flex items-start gap-2 text-rose-600 bg-rose-50 px-4 py-3 rounded-lg border border-rose-100 max-w-md">
          <AlertCircle size={16} className="mt-0.5 shrink-0" />
          <p className="text-xs font-medium leading-relaxed">{error}</p>
        </div>
      )}
    </div>
  );
}