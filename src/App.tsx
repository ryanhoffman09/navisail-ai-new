import React, { useState } from 'react';
import { Anchor, Loader, AlertCircle } from 'lucide-react';
import { useWeather } from './hooks/useWeather';
import WeatherSidebar from './components/Weather/WeatherSidebar';
import WeatherMap from './components/Map/WeatherMap';

const App: React.FC = () => {
  const [currentLocation, setCurrentLocation] = useState({
    lat: 41.8781,
    lng: -87.6298,
    name: 'Chicago Harbor'
  });

  const { weatherData, loading, error, refetch, lastUpdated } = useWeather(
    currentLocation.lat,
    currentLocation.lng
  );

  const handleLocationClick = (lat: number, lng: number) => {
    setCurrentLocation({
      lat,
      lng,
      name: `Location ${lat.toFixed(4)}°, ${lng.toFixed(4)}°`
    });
  };

  const handleLocationChange = (newLocation: { lat: number; lng: number; name: string }) => {
    setCurrentLocation(newLocation);
  };

  // Loading state
  if (loading && !weatherData) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <Loader className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
          <p className="text-lg text-gray-700">Loading weather data...</p>
          <p className="text-sm text-gray-500 mt-2">Fetching conditions for {currentLocation.name}</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !weatherData) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-red-50 to-orange-100">
        <div className="text-center max-w-md">
          <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-red-800 mb-2">Weather Data Unavailable</h1>
          <p className="text-red-700 mb-4">{error.message}</p>
          <button
            onClick={refetch}
            className="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-900 to-indigo-800 text-white px-6 py-4 shadow-lg z-50">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <Anchor className="w-7 h-7" />
            <div>
              <span className="text-xl font-bold">NaviSail AI</span>
              <span className="text-xs bg-blue-700 px-2 py-1 rounded-full ml-2">BETA</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* API Status Indicator */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${
                error ? 'bg-red-400' : 'bg-green-400'
              }`}></div>
              <span className="text-xs">
                {error ? 'API Error' : 'Live Data'}
              </span>
            </div>
            
            {/* Current Location Display */}
            <div className="text-right">
              <div className="text-sm font-medium">{currentLocation.name}</div>
              <div className="text-xs text-blue-200">
                {currentLocation.lat.toFixed(4)}°, {currentLocation.lng.toFixed(4)}°
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex flex-1 overflow-hidden">
        {weatherData && (
          <>
            {/* Weather Sidebar */}
            <WeatherSidebar
              weatherData={weatherData}
              loading={loading}
              onRefresh={refetch}
              lastUpdated={lastUpdated}
            />

            {/* Weather Map */}
            <WeatherMap
              weatherData={weatherData}
              onLocationClick={handleLocationClick}
            />
          </>
        )}
      </div>

      {/* Status Bar */}
      <div className="bg-gray-800 text-white px-6 py-2 text-xs flex justify-between items-center">
        <div className="flex items-center gap-4">
          <span>
            Weather: {weatherData?.current.condition} • 
            Wind: {weatherData?.current.windSpeed} kts {weatherData && weatherService.getWindDirectionLabel(weatherData.current.windDirection)}
          </span>
        </div>
        <div className="flex items-center gap-4">
          {lastUpdated && (
            <span>
              Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          )}
          <span>
            Powered by OpenWeatherMap
          </span>
        </div>
      </div>
    </div>
  );
};

export default App;