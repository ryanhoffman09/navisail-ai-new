// src/components/Map/SailingMap.tsx

import React, { useState, useCallback, useRef } from 'react';
import Map, { Marker, Layer, Source, NavigationControl, ScaleControl, MapMouseEvent } from 'react-map-gl';
import type { MapRef } from 'react-map-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

interface SailingMapProps {
  onLocationClick?: (lat: number, lng: number) => void;
  currentPosition?: { lat: number; lng: number };
  routeWaypoints?: Array<{ lat: number; lng: number }>;
}

const SailingMap: React.FC<SailingMapProps> = ({
  onLocationClick,
  currentPosition = { lat: 41.8781, lng: -87.6298 },
  routeWaypoints = []
}) => {
  const mapRef = useRef<MapRef>(null);

  const [showNauticalCharts, setShowNauticalCharts] = useState(true);

  const handleClick = useCallback((event: MapMouseEvent) => {
    const { lng, lat } = event.lngLat;
    if (onLocationClick) {
      onLocationClick(lat, lng);
    }
  }, [onLocationClick]);

  // NOAA Nautical Charts Layer
  const nauticalChartsLayer: any = {
    id: 'nautical-charts',
    type: 'raster',
    source: 'nautical-charts',
    paint: {
      'raster-opacity': 0.7
    }
  };

  // Route line layer - only create if we have waypoints
  const routeGeoJSON = routeWaypoints.length > 1 ? {
    type: 'Feature' as const,
    geometry: {
      type: 'LineString' as const,
      coordinates: routeWaypoints.map(wp => [wp.lng, wp.lat])
    },
    properties: {}
  } : null;

  return (
    <div className="relative w-full h-full">
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: currentPosition.lng,
          latitude: currentPosition.lat,
          zoom: 10,
          bearing: 0,
          pitch: 0
        }}
        mapboxAccessToken={process.env.REACT_APP_MAPBOX_TOKEN}
        mapStyle="mapbox://styles/mapbox/outdoors-v12"
        onClick={handleClick}
        style={{ width: '100%', height: '100%' }}
        reuseMaps
        attributionControl={true}
      >
        <NavigationControl position="top-right" />
        <ScaleControl 
          maxWidth={100}
          unit="nautical" 
          position="bottom-right" 
        />

        {/* NOAA Nautical Charts */}
        {showNauticalCharts && (
          <>
            <Source
              id="nautical-charts"
              type="raster"
              tiles={[
                'https://tileservice.charts.noaa.gov/tiles/50000_1/{z}/{x}/{y}.png'
              ]}
              tileSize={256}
              scheme="xyz"
            />
            <Layer {...nauticalChartsLayer} />
          </>
        )}

        {/* Route line */}
        {routeGeoJSON && (
          <Source id="route" type="geojson" data={routeGeoJSON}>
            <Layer
              id="route-layer"
              type="line"
              paint={{
                'line-color': '#3b82f6',
                'line-width': 4,
                'line-opacity': 0.8
              }}
            />
          </Source>
        )}

        {/* Current position marker */}
        <Marker
          longitude={currentPosition.lng}
          latitude={currentPosition.lat}
          anchor="center"
        >
          <div className="w-4 h-4 bg-blue-500 rounded-full border-2 border-white shadow-lg animate-pulse" />
        </Marker>

        {/* Route waypoints */}
        {routeWaypoints.map((waypoint, index) => (
          <Marker
            key={`waypoint-${index}`}
            longitude={waypoint.lng}
            latitude={waypoint.lat}
            anchor="bottom"
          >
            <div className="w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg flex items-center justify-center">
              <span className="text-white text-xs font-bold">{index + 1}</span>
            </div>
          </Marker>
        ))}
      </Map>

      {/* Chart toggle button */}
      <button
        onClick={() => setShowNauticalCharts(!showNauticalCharts)}
        className="absolute top-4 left-4 bg-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium hover:bg-gray-50 transition-colors"
      >
        {showNauticalCharts ? 'Hide' : 'Show'} Nautical Charts
      </button>
    </div>
  );
};

export default SailingMap;