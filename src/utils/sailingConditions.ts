// src/utils/sailingConditions.ts

import { SailingConditions, CurrentWeather } from '../types/weather';

export const getSailingConditions = (weather: CurrentWeather): SailingConditions => {
  const { windSpeed, windGust, visibility, condition } = weather;
  const gustFactor = windGust ? windGust / windSpeed : 1;

  // Determine base condition level
  let level: SailingConditions['level'];
  let text: string;
  let recommendation: string;
  const warnings: string[] = [];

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

  // Add gust warnings
  if (gustFactor > 1.5) {
    warnings.push(`Gusty conditions - gusts to ${windGust} kts`);
  }

  // Add visibility warnings
  if (visibility < 2) {
    warnings.push('Poor visibility - navigation hazard');
    if (level !== 'dangerous') level = 'strong';
  }

  // Add weather condition warnings
  if (condition.includes('Rain') || condition.includes('Storm')) {
    warnings.push('Precipitation - slippery deck conditions');
  }

  if (condition.includes('Fog')) {
    warnings.push('Fog conditions - reduced visibility');
    if (level !== 'dangerous') level = 'strong';
  }

  // Determine colors based on level
  const colors = {
    light: {
      color: 'text-blue-700',
      backgroundColor: 'bg-blue-50 border-blue-200'
    },
    ideal: {
      color: 'text-green-700',
      backgroundColor: 'bg-green-50 border-green-200'
    },
    fresh: {
      color: 'text-yellow-700',
      backgroundColor: 'bg-yellow-50 border-yellow-200'
    },
    strong: {
      color: 'text-orange-700',
      backgroundColor: 'bg-orange-50 border-orange-200'
    },
    dangerous: {
      color: 'text-red-700',
      backgroundColor: 'bg-red-50 border-red-200'
    }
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

export const getBeaufortScale = (windSpeedKnots: number): { scale: number; description: string } => {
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

export const getSeaState = (waveHeight: string): { state: number; description: string } => {
  const height = parseFloat(waveHeight.split('-')[0]);
  
  if (height < 0.3) return { state: 0, description: 'Calm (glassy)' };
  if (height < 0.6) return { state: 1, description: 'Calm (rippled)' };
  if (height < 1) return { state: 2, description: 'Smooth' };
  if (height < 2) return { state: 3, description: 'Slight' };
  if (height < 3) return { state: 4, description: 'Moderate' };
  if (height < 4) return { state: 5, description: 'Rough' };
  if (height < 6) return { state: 6, description: 'Very rough' };
  if (height < 9) return { state: 7, description: 'High' };
  if (height < 14) return { state: 8, description: 'Very high' };
  return { state: 9, description: 'Phenomenal' };
};