# NaviSail AI - Intelligent Sailing Navigation App

A comprehensive sailing weather and navigation application that helps sailors make informed decisions about routes, timing, and safety based on real-time weather data and forecasts.

![NaviSail AI Screenshot](https://via.placeholder.com/800x400/2563eb/ffffff?text=NaviSail+AI+Demo)

## 🌟 Features

### Weather Visualization
- **Real-time weather data** from OpenWeatherMap API
- **Interactive weather overlays** (wind, temperature, waves)
- **Animated wind arrows** showing direction and speed
- **Sailing-specific conditions** assessment

### Sailing Intelligence
- Wind speeds in knots (sailing standard)
- Wave height and period estimates
- Sailing condition recommendations
- Beaufort scale calculations
- Safety warnings and alerts

### User Experience
- **Google Maps-style interface** for easy navigation
- **Click-to-explore** weather data anywhere on the map
- **Auto-refresh** every 10 minutes
- **Responsive design** for desktop and tablet use

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ 
- npm or yarn
- OpenWeatherMap API key (free at [openweathermap.org](https://openweathermap.org/api))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/navisail-ai.git
   cd navisail-ai
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   ```bash
   REACT_APP_OPENWEATHER_API_KEY=your_api_key_here
   REACT_APP_MAPBOX_TOKEN=your_mapbox_token_optional
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

5. **Open in browser**
   Navigate to `http://localhost:3000`

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Map/
│   │   └── WeatherMap.tsx              # Interactive weather map
│   └── Weather/
│       └── WeatherSidebar.tsx          # Weather information panel
├── hooks/
│   └── useWeather.ts                   # Weather data management
├── services/
│   └── weatherService.ts               # OpenWeatherMap API integration
├── types/
│   └── weather.ts                      # TypeScript definitions
├── utils/
│   └── sailingConditions.ts            # Sailing-specific calculations
├── App.tsx                             # Main application component
└── index.tsx                           # Application entry point
```

## 🔧 Configuration

### Weather API Setup
1. Sign up for a free account at [OpenWeatherMap](https://openweathermap.org/api)
2. Get your API key from the dashboard
3. Add it to your `.env` file as `REACT_APP_OPENWEATHER_API_KEY`

### Optional: Enhanced Maps
For enhanced maps with nautical charts:
1. Sign up at [Mapbox](https://mapbox.com)
2. Add your token to `.env` as `REACT_APP_MAPBOX_TOKEN`

## 🎯 Usage

### Basic Weather Viewing
- The app loads with Chicago Harbor weather by default
- View current conditions, forecasts, and sailing assessments
- Wind data is displayed in knots for sailing accuracy

### Interactive Weather Exploration
- Click anywhere on the map to get weather for that location
- Use overlay buttons to switch between wind, temperature, and wave data
- Wind arrows show both direction and speed (color-coded)

### Sailing Condition Assessment
- Green: Ideal sailing conditions
- Yellow: Fresh breeze, consider reefing
- Orange: Strong winds, experienced sailors only
- Red: Dangerous conditions, seek shelter

## 🛠️ Development

### Available Scripts
```bash
npm start          # Start development server
npm build          # Build for production
npm test           # Run tests
npm run eject      # Eject from Create React App
```

### Technology Stack
- **Frontend**: React 18 + TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Weather API**: OpenWeatherMap
- **Maps**: Custom visualization (Mapbox optional)

## 🔮 Roadmap

### Phase 1 (Current)
- ✅ Real-time weather visualization
- ✅ Sailing condition assessment
- ✅ Interactive weather overlays

### Phase 2 (Planned)
- 🔄 Route planning and optimization
- 🔄 GPS navigation integration
- 🔄 Claude AI sailing insights

### Phase 3 (Future)
- 📋 GRIB weather file support
- 📋 Tidal data integration
- 📋 Social features and route sharing

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📋 Known Issues

- Mock data is used when API key is not configured
- Wave data is estimated based on wind conditions
- Mobile responsiveness needs optimization

## 🆘 Troubleshooting

### API Key Issues
- Ensure `.env` file is in project root
- Restart development server after adding API keys
- Check browser console for API error messages

### Styling Issues
- Verify Tailwind CSS is properly configured
- Check that `postcss.config.js` exists
- Ensure all Tailwind directives are in `index.css`

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Weather data provided by [OpenWeatherMap](https://openweathermap.org)
- Icons by [Lucide](https://lucide.dev)
- Built with [Create React App](https://create-react-app.dev)

---

**⚡ Ready to sail smarter? Get started with NaviSail AI today!**