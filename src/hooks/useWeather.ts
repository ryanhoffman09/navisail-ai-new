// src/hooks/useWeather.ts

import { useState, useEffect, useCallback } from 'react';
import { WeatherData, WeatherError } from '../types/weather';
import weatherService from '../services/weatherService';

interface UseWeatherResult {
  weatherData: WeatherData | null;
  loading: boolean;
  error: WeatherError | null;
  refetch: () => Promise<void>;
  lastUpdated: Date | null;
}

export const useWeather = (lat: number, lng: number, autoUpdate = true): UseWeatherResult => {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<WeatherError | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchWeather = useCallback(async () => {
    if (!lat || !lng) return;

    setLoading(true);
    setError(null);

    try {
      const data = await weatherService.getCurrentWeather(lat, lng);
      setWeatherData(data);
      setLastUpdated(new Date());
    } catch (err) {
      const weatherError: WeatherError = {
        code: 'FETCH_ERROR',
        message: err instanceof Error ? err.message : 'Failed to fetch weather data',
        retryable: true
      };
      setError(weatherError);
    } finally {
      setLoading(false);
    }
  }, [lat, lng]);

  // Initial fetch
  useEffect(() => {
    fetchWeather();
  }, [fetchWeather]);

  // Auto-update every 10 minutes
  useEffect(() => {
    if (!autoUpdate) return;

    const interval = setInterval(() => {
      fetchWeather();
    }, 10 * 60 * 1000); // 10 minutes

    return () => clearInterval(interval);
  }, [fetchWeather, autoUpdate]);

  return {
    weatherData,
    loading,
    error,
    refetch: fetchWeather,
    lastUpdated
  };
};