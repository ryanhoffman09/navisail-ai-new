// server/routes/weather.js
const express = require('express');
const router = express.Router();
const axios = require('axios');

router.get('/', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ error: 'Missing lat/lng parameters' });
    }

    // OpenWeatherMap API call
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&appid=${process.env.OPENWEATHER_API_KEY}&units=imperial`
    );

    const weatherData = {
      current: {
        timestamp: new Date(),
        temp: Math.round(response.data.main.temp),
        feelsLike: Math.round(response.data.main.feels_like),
        condition: response.data.weather[0].main,
        description: response.data.weather[0].description,
        icon: response.data.weather[0].icon,
        windSpeed: Math.round(response.data.wind.speed * 0.868976), // Convert to knots
        windDirection: response.data.wind.deg,
        windGust: response.data.wind.gust ? Math.round(response.data.wind.gust * 0.868976) : null,
        pressure: response.data.main.pressure,
        humidity: response.data.main.humidity,
        visibility: response.data.visibility ? Math.round(response.data.visibility / 1609.34) : 10,
        clouds: response.data.clouds.all,
        waveHeight: estimateWaveHeight(response.data.wind.speed),
        wavePeriod: estimateWavePeriod(response.data.wind.speed),
        seaLevel: response.data.main.sea_level || response.data.main.pressure,
        sunrise: new Date(response.data.sys.sunrise * 1000),
        sunset: new Date(response.data.sys.sunset * 1000)
      },
      forecast: [] // Add forecast endpoint separately if needed
    };

    res.json(weatherData);
  } catch (error) {
    console.error('Weather API error:', error);
    res.status(500).json({ error: 'Failed to fetch weather data' });
  }
});

function estimateWaveHeight(windSpeedMph) {
  const windSpeedKnots = windSpeedMph * 0.868976;
  if (windSpeedKnots < 10) return '1-2';
  if (windSpeedKnots < 15) return '2-3';
  if (windSpeedKnots < 20) return '3-5';
  if (windSpeedKnots < 25) return '4-6';
  return '6+';
}

function estimateWavePeriod(windSpeedMph) {
  const windSpeedKnots = windSpeedMph * 0.868976;
  return Math.round(windSpeedKnots * 0.4 + 2);
}

module.exports = router;
