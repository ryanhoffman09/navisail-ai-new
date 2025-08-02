import React from 'react';
import { 
  Wind, 
  Thermometer, 
  Eye, 
  Droplets, 
  Gauge, 
  Waves, 
  Sun, 
  Cloud, 
  CloudRain, 
  RefreshCw,
  AlertTriangle,
  Info
} from 'lucide-react';

// Self-contained types and interfaces
interface WeatherData {
  current: {
    timestamp: Date;
    temp: number;
    feelsLike: number;
    condition: string;
    description: string;
    icon: string;
    windSpeed: number;
    windDirection: number;
    windGust: number | null;
    pressure: number;
    humidity: number;
    visibility: number;
    clouds: number;
    waveHeight: string;
    wavePeriod: number;
    dewPoint: number;
    uvIndex: number;
    sunrise: Date;
    sunset: Date;
    seaLevel: number;
  };
  forecast: Array<{
    timestamp: Date;
    temp: number;
    condition: string;
    description: string;
    icon: string;
    windSpeed: number;
    windDirection: number;
    windGust: number | null;
    pressure: number;
    humidity: number;
    clouds: number;
    pop?: number;
    rain?: number;
  }>;
  location: {
    lat: number;
    lng: number;
    name: string;
    country: string;
    timezone: string;
  };
}

// Self-contained utility functions
const getWindDirectionLabel = (degrees: number): string => {
  const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                     'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  const index = Math.round(degrees / 22.5) % 16;
  return directions[index];
};

const getSailingConditions = (windSpeed: number) => {
  const windGust = null; // You can pass this as a parameter if needed
  const warnings: string[] = [];

  let level: 'light' | 'ideal' | 'fresh' | 'strong' | 'dangerous';
  let text: string;
  let recommendation: string;

  if (windSpeed < 5) {
    level = 'light';
    text = 'Light winds - Consider motoring';
    recommendation = 'Perfect for beginners or practicing boat handling';
  } else if (windSpeed < 8) {
    level = 'light';
    text = 'Light sailing conditions';
    recommendation = 'Good for learning and relaxed sailing';
  } else if (windSpeed < 15) {
    level = 'ideal';
    text = 'Ideal sailing conditions';
    recommendation = 'Perfect conditions for all skill levels';
  } else if (windSpeed < 20) {
    level = 'fresh';
    text = 'Fresh breeze - Excellent sailing';
    recommendation = 'Great sailing, consider reefing for comfort';
  } else if (windSpeed < 25) {
    level = 'strong';
    text = 'Strong winds - Reef recommended';
    recommendation = 'Reef early and reduce sail area';
    warnings.push('Consider reefing main sail');
  } else if (windSpeed < 30) {
    level = 'strong';
    text = 'Very strong winds - Small sails only';
    recommendation = 'Experienced sailors only, storm sails recommended';
    warnings.push('Storm conditions developing');
    warnings.push('Consider seeking shelter');
  } else {
    level = 'dangerous';
    text = 'Dangerous conditions - Seek shelter';
    recommendation = 'Do not sail - seek immediate shelter';
    warnings.push('DANGEROUS WIND CONDITIONS');
    warnings.push('Seek shelter immediately');
  }

  const colors = {
    light: { color: 'text-blue-700', backgroundColor: 'bg-blue-50 border-blue-200' },
    ideal: { color: 'text-green-700', backgroundColor: 'bg-green-50 border-green-200' },
    fresh: { color: 'text-yellow-700', backgroundColor: 'bg-yellow-50 border-yellow-200' },
    strong: { color: 'text-orange-700', backgroundColor: 'bg-orange-50 border-orange-200' },
    dangerous: { color: 'text-red-700', backgroundColor: 'bg-red-50 border-red-200' }
  };

  return {
    level,
    text,
    color: colors[level].color,
    backgroundColor: colors[level].backgroundColor,
    recommendation,
    warnings
  };
};

const getBeaufortScale = (windSpeedKnots: number) => {
  if (windSpeedKnots < 1) return { scale: 0, description: 'Calm' };
  if (windSpeedKnots < 4) return { scale: 1, description: 'Light air' };
  if (windSpeedKnots < 7) return { scale: 2, description: 'Light breeze' };
  if (windSpeedKnots < 11) return { scale: 3, description: 'Gentle breeze' };
  if (windSpeedKnots < 16) return { scale: 4, description: 'Moderate breeze' };
  if (windSpeedKnots < 22) return { scale: 5, description: 'Fresh breeze' };
  if (windSpeedKnots < 28) return { scale: 6, description: 'Strong breeze' };
  if (windSpeedKnots < 34) return { scale: 7, description: 'Near gale' };
  if (windSpeedKnots < 41) return { scale: 8, description: 'Gale' };
  if (windSpeedKnots < 48) return { scale: 9, description: 'Strong gale' };
  if (windSpeedKnots < 56) return { scale: 10, description: 'Storm' };
  if (windSpeedKnots < 64) return { scale: 11, description: 'Violent storm' };
  return { scale: 12, description: 'Hurricane' };
};

interface WeatherSidebarProps {
  weatherData: WeatherData;
  loading: boolean;
  onRefresh: () => void;
  lastUpdated: Date | null;
}

const WeatherSidebar: React.FC<WeatherSidebarProps> = ({
  weatherData,
  loading,
  onRefresh,
  lastUpdated
}) => {
  const { current, forecast, location } = weatherData;
  const sailingConditions = getSailingConditions(current);
  const beaufortScale = getBeaufortScale(current.windSpeed);

  const getConditionIcon = (condition: string, size = 'w-6 h-6') => {
    const iconMap: { [key: string]: JSX.Element } = {
      'Clear': <Sun className={`${size} text-yellow-500`} />,
      'Clouds': <Cloud className={`${size} text-gray-500`} />,
      'Rain': <CloudRain className={`${size} text-blue-500`} />,
      'Drizzle': <CloudRain className={`${size} text-blue-400`} />,
      'Thunderstorm': <CloudRain className={`${size} text-purple-600`} />,
      'Snow': <Cloud className={`${size} text-blue-200`} />,
      'Mist': <Cloud className={`${size} text-gray-400`} />,
      'Fog': <Cloud className={`${size} text-gray-400`} />,
    };
    return iconMap[condition] || <Sun className={`${size} text-yellow-500`} />;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  const getLastUpdatedText = () => {
    if (!lastUpdated) return '';
    const minutes = Math.floor((Date.now() - lastUpdated.getTime()) / 60000);
    if (minutes < 1) return 'Updated just now';
    if (minutes === 1) return 'Updated 1 minute ago';
    return `Updated ${minutes} minutes ago`;
  };

  return (
    <div className="w-96 bg-white shadow-xl overflow-y-auto">
      {/* Header */}
      <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700 text-white">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h1 className="text-xl font-bold">Weather Conditions</h1>
            <p className="text-blue-100">{location.name}</p>
            <p className="text-xs text-blue-200">
              {location.lat.toFixed(4)}°, {location.lng.toFixed(4)}°
            </p>
          </div>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="p-2 hover:bg-white/20 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh weather data"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
        {lastUpdated && (
          <p className="text-xs text-blue-200">{getLastUpdatedText()}</p>
        )}
      </div>

      {/* Current Weather Card */}
      <div className="p-6 border-b">
        <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white p-6 rounded-xl mb-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-lg opacity-90 capitalize">{current.description}</div>
              <div className="text-4xl font-light my-2">{current.temp}°F</div>
              <div className="text-sm opacity-90">Feels like {current.feelsLike}°F</div>
            </div>
            <div className="text-right">
              {getConditionIcon(current.condition, 'w-12 h-12')}
            </div>
          </div>
          
          {/* Additional Weather Details */}
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="bg-white p-3 rounded-lg border flex items-center gap-2">
            <Gauge className="w-5 h-5 text-gray-500" />
            <div>
              <div className="text-gray-600">Pressure</div>
              <div className="font-semibold">{current.pressure} mb</div>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg border flex items-center gap-2">
            <Droplets className="w-5 h-5 text-blue-500" />
            <div>
              <div className="text-gray-600">Humidity</div>
              <div className="font-semibold">{current.humidity}%</div>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg border flex items-center gap-2">
            <Eye className="w-5 h-5 text-gray-500" />
            <div>
              <div className="text-gray-600">Visibility</div>
              <div className="font-semibold">{current.visibility} mi</div>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg border flex items-center gap-2">
            <Cloud className="w-5 h-5 text-gray-500" />
            <div>
              <div className="text-gray-600">Clouds</div>
              <div className="font-semibold">{current.clouds}%</div>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg border flex items-center gap-2">
            <Thermometer className="w-5 h-5 text-purple-500" />
            <div>
              <div className="text-gray-600">Dew Point</div>
              <div className="font-semibold">{current.dewPoint}°F</div>
            </div>
          </div>
          <div className="bg-white p-3 rounded-lg border flex items-center gap-2">
            <Waves className="w-5 h-5 text-blue-600" />
            <div>
              <div className="text-gray-600">Sea Level</div>
              <div className="font-semibold">{current.seaLevel} mb</div>
            </div>
          </div>
        </div>
      </div>

      {/* Forecast */}
      <div className="p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Info className="w-5 h-5" />
          24 Hour Forecast
        </h3>
        <div className="space-y-3">
          {forecast.slice(0, 8).map((item, index) => (
            <div key={index} className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
              <div className="font-semibold text-blue-900 mr-4 min-w-[60px]">
                {formatTime(item.timestamp)}
              </div>
              <div className="flex items-center gap-3 flex-1">
                <div className="text-2xl">
                  {getConditionIcon(item.condition, 'w-6 h-6')}
                </div>
                <div className="text-sm flex-1">
                  <div className="flex justify-between mb-1">
                    <span className="font-medium">{item.condition} • {item.temp}°F</span>
                    <span className="font-semibold text-blue-600">
                      {item.windSpeed} kts
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Wind: {getWindDirectionLabel(item.windDirection)}</span>
                    <span>{item.pressure} mb</span>
                    {item.pop > 20 && <span className="text-blue-600">{item.pop}% rain</span>}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Marine Weather Notice */}
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-start gap-2">
            <Info className="w-5 h-5 text-blue-600 mt-0.5" />
            <div className="text-sm">
              <div className="font-semibold text-blue-900 mb-1">Marine Weather Notice</div>
              <div className="text-blue-800">
                Wave heights are estimated based on wind conditions. 
                Check local marine forecasts for official wave and tide information.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeatherSidebar; details */}
          <div className="grid grid-cols-2 gap-3 text-sm mt-4 pt-4 border-t border-white/20">
            <div>
              <div className="opacity-80">Sunrise</div>
              <div className="font-semibold">{formatTime(current.sunrise)}</div>
            </div>
            <div>
              <div className="opacity-80">Sunset</div>
              <div className="font-semibold">{formatTime(current.sunset)}</div>
            </div>
          </div>
        </div>

        {/* Sailing Conditions Alert */}
        <div className={`p-4 rounded-lg border-2 mb-4 ${sailingConditions.backgroundColor}`}>
          <div className={`font-semibold mb-2 flex items-center gap-2 ${sailingConditions.color}`}>
            {sailingConditions.level === 'dangerous' && <AlertTriangle className="w-5 h-5" />}
            <span>⛵ {sailingConditions.text}</span>
          </div>
          <div className="text-sm text-gray-700 mb-2">
            {sailingConditions.recommendation}
          </div>
          {sailingConditions.warnings.length > 0 && (
            <div className="space-y-1">
              {sailingConditions.warnings.map((warning, index) => (
                <div key={index} className="text-xs text-orange-700 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  {warning}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Wind Information */}
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="flex justify-between items-center mb-3">
            <div className="text-3xl font-bold text-blue-900 flex items-center gap-2">
              <Wind className="w-8 h-8 text-blue-600" />
              {current.windSpeed} kts
            </div>
            <div className="text-right">
              <div className="font-semibold text-lg">
                {getWindDirectionLabel(current.windDirection)}
              </div>
              <div className="text-sm text-gray-600">{current.windDirection}°</div>
            </div>
          </div>
          
          {/* Beaufort Scale */}
          <div className="mb-3 p-2 bg-white rounded text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Beaufort Scale:</span>
              <span className="font-semibold">
                {beaufortScale.scale} - {beaufortScale.description}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-sm">
            <div className="text-center">
              <div className="text-gray-600">Gusts</div>
              <div className="font-semibold">
                {current.windGust ? `${current.windGust} kts` : 'None'}
              </div>
            </div>
            <div className="text-center">
              <div className="text-gray-600">Waves</div>
              <div className="font-semibold">{current.waveHeight} ft</div>
            </div>
            <div className="text-center">
              <div className="text-gray-600">Period</div>
              <div className="font-semibold">{current.wavePeriod}s</div>
            </div>
          </div>
        </div>

        {/* Additional