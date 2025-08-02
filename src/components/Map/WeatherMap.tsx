import React, { useState, useRef } from 'react';
import { Wind, Thermometer, Waves, Plus, Minus, Target } from 'lucide-react';
import { WeatherData } from '../../types/weather';
import weatherService from '../../services/weatherService';

interface WeatherMapProps {
  weatherData: WeatherData;
  onLocationClick?: (lat: number, lng: number) => void;
}

const WeatherMap: React.FC<WeatherMapProps> = ({
  weatherData,
  onLocationClick
}) => {
  const [weatherOverlay, setWeatherOverlay] = useState<'wind' | 'temperature' | 'waves'>('wind');
  const [mapZoom, setMapZoom] = useState(10);
  const mapRef = useRef<HTMLDivElement>(null);

  const { current, location } = weatherData;

  // Generate wind arrows for the map
  const generateWindArrows = () => {
    const arrows = [];
    const gridSize = 8;
    
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const x = (i / (gridSize - 1)) * 90 + 5;
        const y = (j / (gridSize - 1)) * 80 + 10;
        
        // Add some variation to wind direction and speed
        const variation = (Math.random() - 0.5) * 30;
        const speedVariation = (Math.random() - 0.5) * 8;
        const direction = current.windDirection + variation;
        const speed = Math.max(0, current.windSpeed + speedVariation);
        
        arrows.push({
          id: `arrow-${i}-${j}`,
          x,
          y,
          direction,
          speed
        });
      }
    }
    
    return arrows;
  };

  // Generate temperature points for the map
  const generateTemperaturePoints = () => {
    const points = [];
    const gridSize = 6;
    
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const x = (i / (gridSize - 1)) * 80 + 10;
        const y = (j / (gridSize - 1)) * 70 + 15;
        
        // Add some variation to temperature
        const tempVariation = (Math.random() - 0.5) * 12;
        const temp = current.temp + tempVariation;
        
        points.push({
          id: `temp-${i}-${j}`,
          x,
          y,
          temp: Math.round(temp)
        });
      }
    }
    
    return points;
  };

  const windArrows = generateWindArrows();
  const temperaturePoints = generateTemperaturePoints();

  const handleMapClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (!mapRef.current || !onLocationClick) return;
    
    const rect = mapRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // Convert pixel coordinates to lat/lng (simplified)
    const lat = location.lat + (rect.height/2 - y) * 0.001 * (15 - mapZoom);
    const lng = location.lng + (x - rect.width/2) * 0.001 * (15 - mapZoom);
    
    onLocationClick(lat, lng);
  };

  const getWindSpeedColor = (speed: number) => {
    if (speed < 10) return 'text-green-400';
    if (speed < 20) return 'text-yellow-400';
    if (speed < 30) return 'text-orange-400';
    return 'text-red-400';
  };

  const getTemperatureColor = (temp: number) => {
    if (temp < 50) return 'text-blue-300';
    if (temp < 65) return 'text-blue-100';
    if (temp < 75) return 'text-yellow-200';
    if (temp < 85) return 'text-orange-200';
    return 'text-red-300';
  };

  const WeatherOverlaySelector = () => (
    <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-2 flex gap-1 z-20">
      {[
        { id: 'wind' as const, label: 'Wind', icon: <Wind className="w-4 h-4" /> },
        { id: 'temperature' as const, label: 'Temperature', icon: <Thermometer className="w-4 h-4" /> },
        { id: 'waves' as const, label: 'Waves', icon: <Waves className="w-4 h-4" /> },
      ].map((overlay) => (
        <button
          key={overlay.id}
          onClick={() => setWeatherOverlay(overlay.id)}
          className={`px-3 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
            weatherOverlay === overlay.id
              ? 'bg-blue-600 text-white'
              : 'hover:bg-gray-100 text-gray-700'
          }`}
        >
          {overlay.icon}
          {overlay.label}
        </button>
      ))}
    </div>
  );

  const MapControls = () => (
    <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg overflow-hidden z-10">
      <button 
        onClick={() => setMapZoom(Math.min(15, mapZoom + 1))}
        className="block w-12 h-12 hover:bg-gray-100 transition-colors border-b flex items-center justify-center"
        title="Zoom In"
      >
        <Plus className="w-5 h-5" />
      </button>
      <button 
        onClick={() => setMapZoom(Math.max(5, mapZoom - 1))}
        className="block w-12 h-12 hover:bg-gray-100 transition-colors border-b flex items-center justify-center"
        title="Zoom Out"
      >
        <Minus className="w-5 h-5" />
      </button>
      <button 
        className="block w-12 h-12 hover:bg-gray-100 transition-colors flex items-center justify-center"
        title="Center on Position"
      >
        <Target className="w-5 h-5" />
      </button>
    </div>
  );

  const WeatherLegend = () => (
    <div className="absolute bottom-4 left-4 bg-black bg-opacity-75 text-white p-3 rounded-lg max-w-xs">
      {weatherOverlay === 'wind' && (
        <div>
          <div className="text-sm font-semibold mb-2">Wind Speed</div>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-green-400"></div>
              <span>0-10 kts - Light</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-yellow-400"></div>
              <span>10-20 kts - Moderate</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-orange-400"></div>
              <span>20-30 kts - Strong</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-0.5 bg-red-400"></div>
              <span>30+ kts - Very Strong</span>
            </div>
          </div>
          <div className="mt-2 text-xs text-gray-300">
            Arrows show wind direction
          </div>
        </div>
      )}
      
      {weatherOverlay === 'temperature' && (
        <div>
          <div className="text-sm font-semibold mb-2">Temperature</div>
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-300 rounded"></div>
              <span>Cold (&lt;50°F)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-100 rounded"></div>
              <span>Cool (50-65°F)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-200 rounded"></div>
              <span>Mild (65-75°F)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-200 rounded"></div>
              <span>Warm (75-85°F)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-300 rounded"></div>
              <span>Hot (&gt;85°F)</span>
            </div>
          </div>
        </div>
      )}

      {weatherOverlay === 'waves' && (
        <div>
          <div className="text-sm font-semibold mb-2">Wave Height</div>
          <div className="text-xs">
            <div className="mb-1">Current: {current.waveHeight} ft</div>
            <div className="mb-1">Period: {current.wavePeriod}s</div>
            <div className="text-gray-300">Based on wind conditions</div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex-1 relative">
      <WeatherOverlaySelector />
      <MapControls />
      
      <div 
        ref={mapRef}
        className="absolute inset-0 bg-gradient-to-br from-blue-300 via-blue-400 to-blue-600 cursor-crosshair overflow-hidden"
        onClick={handleMapClick}
      >
        {/* Coastline simulation */}
        <div className="absolute inset-0">
          <div className="absolute bottom-0 left-0 w-1/3 h-1/2 bg-yellow-200 opacity-40 rounded-tr-full"></div>
          <div className="absolute top-0 right-0 w-1/4 h-1/3 bg-yellow-200 opacity-40 rounded-bl-full"></div>
          <div className="absolute bottom-1/4 right-1/4 w-16 h-8 bg-yellow-200 opacity-40 rounded-full"></div>
          <div className="absolute top-1/3 left-1/4 w-12 h-12 bg-yellow-200 opacity-40 rounded-full"></div>
        </div>

        {/* Grid lines */}
        <div className="absolute inset-0 opacity-10">
          {[...Array(20)].map((_, i) => (
            <div key={`v-${i}`} className="absolute border-l border-white" style={{
              left: `${i * 5}%`,
              top: 0,
              bottom: 0
            }}></div>
          ))}
          {[...Array(20)].map((_, i) => (
            <div key={`h-${i}`} className="absolute border-t border-white" style={{
              top: `${i * 5}%`,
              left: 0,
              right: 0
            }}></div>
          ))}
        </div>

        {/* Weather Overlays */}
        {weatherOverlay === 'wind' && (
          <div className="absolute inset-0">
            {windArrows.map((arrow) => (
              <div
                key={arrow.id}
                className={`absolute w-8 h-8 opacity-80 flex items-center justify-center text-lg font-bold ${getWindSpeedColor(arrow.speed)}`}
                style={{ 
                  left: `${arrow.x}%`, 
                  top: `${arrow.y}%`,
                  transform: `translate(-50%, -50%) rotate(${arrow.direction + 180}deg)`
                }}
                title={`${Math.round(arrow.speed)} kts, ${Math.round(arrow.direction)}°`}
              >
                ↑
              </div>
            ))}
          </div>
        )}

        {weatherOverlay === 'temperature' && (
          <div className="absolute inset-0">
            {temperaturePoints.map((point) => (
              <div
                key={point.id}
                className={`absolute px-2 py-1 rounded text-xs font-semibold bg-black bg-opacity-50 ${getTemperatureColor(point.temp)}`}
                style={{ 
                  left: `${point.x}%`, 
                  top: `${point.y}%`,
                  transform: 'translate(-50%, -50%)'
                }}
              >
                {point.temp}°F
              </div>
            ))}
          </div>
        )}

        {weatherOverlay === 'waves' && (
          <div className="absolute inset-0">
            {/* Wave visualization - could be enhanced with wave patterns */}
            <div className="absolute inset-0 bg-blue-400 opacity-20">
              {[...Array(10)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-full h-2 bg-white opacity-30"
                  style={{
                    top: `${i * 10 + 5}%`,
                    animationDelay: `${i * 0.2}s`,
                    animation: 'wave-motion 3s ease-in-out infinite'
                  }}
                />
              ))}
            </div>
            
            {/* Wave height indicators */}
            {[...Array(6)].map((_, i) => {
              const x = (i % 3) * 33 + 16;
              const y = Math.floor(i / 3) * 50 + 25;
              return (
                <div
                  key={`wave-${i}`}
                  className="absolute bg-blue-900 bg-opacity-70 text-white px-2 py-1 rounded text-xs font-semibold"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  ~{current.waveHeight} ft
                </div>
              );
            })}
          </div>
        )}

        {/* Current position marker */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10">
          <div className="w-6 h-6 bg-yellow-500 rounded-full border-2 border-white animate-pulse shadow-lg">
            <div className="w-2 h-2 bg-white rounded-full absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"></div>
          </div>
          <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-75 text-white px-2 py-1 rounded text-xs whitespace-nowrap">
            {location.name}
          </div>
        </div>
      </div>

      <WeatherLegend />
      
      {/* Map Info */}
      <div className="absolute bottom-4 right-4 bg-white bg-opacity-95 rounded-lg shadow-lg p-3 max-w-sm">
        <div className="text-xs text-gray-600 mb-1">
          Zoom: {mapZoom} • Overlay: {weatherOverlay.charAt(0).toUpperCase() + weatherOverlay.slice(1)}
        </div>
        <div className="text-xs text-gray-500">
          💡 Click anywhere on the map to plan a route to that location
        </div>
      </div>

      <style jsx>{`
        @keyframes wave-motion {
          0%, 100% { transform: translateX(-100px); }
          50% { transform: translateX(100px); }
        }
      `}</style>
    </div>
  );
};

export default WeatherMap;