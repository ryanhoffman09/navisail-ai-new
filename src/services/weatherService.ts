// src/services/weatherService.ts

import { WeatherData, CurrentWeather, ForecastItem, LocationData, WeatherError } from '../types/weather';

class WeatherService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5';
  private cache = new Map<string, { data: WeatherData; timestamp: number }>();
  private cacheTimeout = 10 * 60 * 1000; // 10 minutes

  constructor() {
    this.apiKey = process.env.REACT_APP_OPENWEATHER_API_KEY || '';
    if (!this.apiKey) {
      console.warn('OpenWeatherMap API key not found. Using mock data.');
    }
  }

  async getCurrentWeather(lat: number, lng: number): Promise<WeatherData> {
    const cacheKey = `weather_${lat}_${lng}`;
    const cached = this.cache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }

    try {
      if (!this.apiKey) {
        return this.getMockWeatherData(lat, lng);
      }

      // Fetch current weather
      const currentResponse = await fetch(
        `${this.baseUrl}/weather?lat=${lat}&lon=${lng}&appid=${this.apiKey}&units=imperial`
      );

      if (!currentResponse.ok) {
        throw new Error(`Weather API error: ${currentResponse.status}`);
      }

      const currentData = await currentResponse.json();

      // Fetch 5-day forecast
      const forecastResponse = await fetch(
        `${this.baseUrl}/forecast?lat=${lat}&lon=${lng}&appid=${this.apiKey}&units=imperial`
      );

      if (!forecastResponse.ok) {
        throw new Error(`Forecast API error: ${forecastResponse.status}`);
      }

      const forecastData = await forecastResponse.json();

      const weatherData = this.transformWeatherData(currentData, forecastData);
      
      // Cache the result
      this.cache.set(cacheKey, {
        data: weatherData,
        timestamp: Date.now()
      });

      return weatherData;
    } catch (error) {
      console.error('Weather fetch error:', error);
      // Return mock data as fallback
      return this.getMockWeatherData(lat, lng);
    }
  }

  private transformWeatherData(currentData: any, forecastData: any): WeatherData {
    const current: CurrentWeather = {
      timestamp: new Date(currentData.dt * 1000),
      temp: Math.round(currentData.main.temp),
      feelsLike: Math.round(currentData.main.feels_like),
      condition: currentData.weather[0].main,
      description: currentData.weather[0].description,
      icon: currentData.weather[0].icon,
      windSpeed: this.mphToKnots(currentData.wind?.speed || 0),
      windDirection: currentData.wind?.deg || 0,
      windGust: currentData.wind?.gust ? this.mphToKnots(currentData.wind.gust) : null,
      pressure: currentData.main.pressure,
      humidity: currentData.main.humidity,
      visibility: currentData.visibility ? Math.round(currentData.visibility * 0.000621371) : 10,
      clouds: currentData.clouds.all,
      uvIndex: 0, // Would need UV Index API
      dewPoint: this.calculateDewPoint(currentData.main.temp, currentData.main.humidity),
      sunrise: new Date(currentData.sys.sunrise * 1000),
      sunset: new Date(currentData.sys.sunset * 1000),
      waveHeight: this.estimateWaveHeight(this.mphToKnots(currentData.wind?.speed || 0)),
      wavePeriod: this.estimateWavePeriod(this.mphToKnots(currentData.wind?.speed || 0)),
      seaLevel: currentData.main.sea_level || currentData.main.pressure
    };

    const forecast: ForecastItem[] = forecastData.list
      .slice(0, 8) // Next 24 hours (3-hour intervals)
      .map((item: any) => ({
        timestamp: new Date(item.dt * 1000),
        temp: Math.round(item.main.temp),
        tempMin: Math.round(item.main.temp_min),
        tempMax: Math.round(item.main.temp_max),
        condition: item.weather[0].main,
        description: item.weather[0].description,
        icon: item.weather[0].icon,
        windSpeed: this.mphToKnots(item.wind?.speed || 0),
        windDirection: item.wind?.deg || 0,
        windGust: item.wind?.gust ? this.mphToKnots(item.wind.gust) : null,
        pressure: item.main.pressure,
        humidity: item.main.humidity,
        clouds: item.clouds.all,
        pop: Math.round(item.pop * 100),
        rain: item.rain?.['3h'] || 0,
        snow: item.snow?.['3h'] || 0
      }));

    const location: LocationData = {
      lat: currentData.coord.lat,
      lng: currentData.coord.lon,
      name: currentData.name,
      country: currentData.sys.country,
      state: '', // Would need geocoding API for state
      timezone: forecastData.city.timezone.toString()
    };

    return { current, forecast, location };
  }

  private getMockWeatherData(lat: number, lng: number): WeatherData {
    return {
      current: {
        timestamp: new Date(),
        temp: 72,
        feelsLike: 70,
        condition: 'Clear',
        description: 'clear sky',
        icon: '01d',
        windSpeed: 15,
        windDirection: 315,
        windGust: 22,
        pressure: 1013,
        humidity: 65,
        visibility: 10,
        clouds: 25,
        uvIndex: 6,
        dewPoint: 58,
        sunrise: new Date(),
        sunset: new Date(),
        waveHeight: '2-4',
        wavePeriod: 6,
        seaLevel: 1013
      },
      forecast: [
        {
          timestamp: new Date(Date.now() + 3 * 60 * 60 * 1000),
          temp: 75,
          tempMin: 73,
          tempMax: 77,
          condition: 'Clear',
          description: 'clear sky',
          icon: '01d',
          windSpeed: 12,
          windDirection: 315,
          windGust: 18,
          pressure: 1013,
          humidity: 60,
          clouds: 20,
          pop: 0,
          rain: 0
        }
        // Add more forecast items...
      ],
      location: {
        lat,
        lng,
        name: 'Sample Location',
        country: 'US',
        timezone: 'America/Chicago'
      }
    };
  }

  // Utility methods
  private mphToKnots(mph: number): number {
    return Math.round(mph * 0.868976);
  }

  private calculateDewPoint(tempF: number, humidity: number): number {
    const tempC = (tempF - 32) * 5/9;
    const dewPointC = tempC - ((100 - humidity) / 5);
    return Math.round(dewPointC * 9/5 + 32);
  }

  private estimateWaveHeight(windSpeedKnots: number): string {
    if (windSpeedKnots < 10) return '1-2';
    if (windSpeedKnots < 15) return '2-3';
    if (windSpeedKnots < 20) return '3-5';
    if (windSpeedKnots < 25) return '4-6';
    return '6+';
  }

  private estimateWavePeriod(windSpeedKnots: number): number {
    return Math.round(windSpeedKnots * 0.4 + 2);
  }

  getWindDirectionLabel(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE',
                       'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }
}

export default new WeatherService();