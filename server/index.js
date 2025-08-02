const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: '../.env' }); // Load from parent directory

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? process.env.FRONTEND_URL 
    : ['http://localhost:3000', 'http://127.0.0.1:3000']
}));
app.use(express.json());

// Basic weather route (inline for now)
app.get('/api/weather', async (req, res) => {
  try {
    const { lat, lng } = req.query;
    
    if (!lat || !lng) {
      return res.status(400).json({ error: 'Missing lat/lng parameters' });
    }

    // If no API key, return mock data
    if (!process.env.OPENWEATHER_API_KEY || process.env.OPENWEATHER_API_KEY === 'your_openweather_key_here') {
      console.log('Using mock weather data - add OPENWEATHER_API_KEY to .env file');
      return res.json({
        current: {
          timestamp: new Date(),
          temp: 72,
          feelsLike: 70,
          condition: 'Clear',
          description: 'clear sky',
          icon: '☀️',
          windSpeed: 15,
          windDirection: 315,
          windGust: 22,
          pressure: 1013,
          humidity: 65,
          visibility: 10,
          clouds: 25,
          waveHeight: '2-4',
          wavePeriod: 6,
          seaLevel: 1013,
          sunrise: new Date(),
          sunset: new Date()
        },
        forecast: []
      });
    }

    // Real API call
    const fetch = require('node-fetch');
    const response = await fetch(
      `https://api.openweathermap.org/data/3.0/weather?lat=${lat}&lon=${lng}&appid=${process.env.OPENWEATHER_API_KEY}&units=imperial`
    );

    if (!response.ok) {
      throw new Error('Weather API request failed');
    }

    const data = await response.json();

    // Transform the data
    const weatherData = {
      current: {
        timestamp: new Date(),
        temp: Math.round(data.main.temp),
        feelsLike: Math.round(data.main.feels_like),
        condition: data.weather[0].main,
        description: data.weather[0].description,
        icon: data.weather[0].icon,
        windSpeed: Math.round(data.wind.speed * 0.868976), // Convert to knots
        windDirection: data.wind.deg,
        windGust: data.wind.gust ? Math.round(data.wind.gust * 0.868976) : null,
        pressure: data.main.pressure,
        humidity: data.main.humidity,
        visibility: data.visibility ? Math.round(data.visibility / 1609.34) : 10,
        clouds: data.clouds.all,
        waveHeight: estimateWaveHeight(data.wind.speed),
        wavePeriod: estimateWavePeriod(data.wind.speed),
        seaLevel: data.main.sea_level || data.main.pressure,
        sunrise: new Date(data.sys.sunrise * 1000),
        sunset: new Date(data.sys.sunset * 1000)
      },
      forecast: []
    };

    res.json(weatherData);
  } catch (error) {
    console.error('Weather API error:', error);
    // Return mock data on error
    res.json({
      current: {
        timestamp: new Date(),
        temp: 72,
        feelsLike: 70,
        condition: 'Clear',
        description: 'clear sky',
        icon: '☀️',
        windSpeed: 15,
        windDirection: 315,
        windGust: 22,
        pressure: 1013,
        humidity: 65,
        visibility: 10,
        clouds: 25,
        waveHeight: '2-4',
        wavePeriod: 6,
        seaLevel: 1013,
        sunrise: new Date(),
        sunset: new Date()
      },
      forecast: []
    });
  }
});

// Claude AI endpoint
app.post('/api/claude/insights', async (req, res) => {
  try {
    const { weather, route, boat, query } = req.body;

    // For now, return mock insights
    const mockInsights = {
      insights: `With ${weather?.windSpeed || 15}kt winds, you'll have great sailing conditions. Keep an eye on the weather and reef early if winds increase.`
    };

    res.json(mockInsights);
  } catch (error) {
    console.error('Claude API error:', error);
    res.json({
      insights: 'Check wind conditions and reef if needed. Safe sailing!'
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    timestamp: new Date(),
    env: {
      hasOpenWeatherKey: !!process.env.OPENWEATHER_API_KEY,
      hasAnthropicKey: !!process.env.ANTHROPIC_API_KEY,
      port: PORT
    }
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'NaviSail API Server',
    endpoints: [
      'GET /health',
      'GET /api/weather?lat=&lng=',
      'POST /api/claude/insights'
    ]
  });
});

// Helper functions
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

// Error handling
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`
🚢 NaviSail API Server running on port ${PORT}
📍 http://localhost:${PORT}
🔑 Environment: ${process.env.NODE_ENV || 'development'}
🌤️ OpenWeather API: ${process.env.OPENWEATHER_API_KEY ? 'Configured ✓' : 'Using mock data ⚠️'}
🤖 Anthropic API: ${process.env.ANTHROPIC_API_KEY ? 'Configured ✓' : 'Using mock data ⚠️'}
  `);
});