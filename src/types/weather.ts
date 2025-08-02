// src/types/weather.ts

export interface WeatherData {
  current: CurrentWeather;
  forecast: ForecastItem[];
  location: LocationData;
}

export interface CurrentWeather {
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
  uvIndex: number;
  dewPoint: number;
  sunrise: Date;
  sunset: Date;
  
  // Marine-specific data
  waveHeight: string;
  wavePeriod: number;
  seaLevel: number;
}

export interface ForecastItem {
  timestamp: Date;
  temp: number;
  tempMin: number;
  tempMax: number;
  condition: string;
  description: string;
  icon: string;
  windSpeed: number;
  windDirection: number;
  windGust: number | null;
  pressure: number;
  humidity: number;
  clouds: number;
  pop: number; // Probability of precipitation
  rain?: number;
  snow?: number;
}

export interface LocationData {
  lat: number;
  lng: number;
  name: string;
  country: string;
  state?: string;
  timezone: string;
}

export interface SailingConditions {
  level: 'light' | 'ideal' | 'fresh' | 'strong' | 'dangerous';
  text: string;
  color: string;
  backgroundColor: string;
  recommendation: string;
  warnings: string[];
}

export interface WeatherOverlayData {
  type: 'wind' | 'temperature' | 'pressure' | 'waves';
  data: Array<{
    lat: number;
    lng: number;
    value: number;
    direction?: number; // For wind
  }>;
}

export type WeatherError = {
  code: string;
  message: string;
  retryable: boolean;
};