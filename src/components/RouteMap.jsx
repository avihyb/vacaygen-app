import { useEffect, useRef } from 'react';
import { Map, Source, Layer } from 'react-map-gl/maplibre';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// Configure RTL text plugin to correctly render right-to-left languages (e.g., Hebrew, Arabic)
try {
  if (maplibregl.getRTLTextPluginStatus && maplibregl.getRTLTextPluginStatus() === 'unavailable') {
    maplibregl.setRTLTextPlugin(
      'https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.min.js',
      null,
      true // Lazy load the plugin
    );
  }
} catch (error) {
  console.warn('Failed to initialize MapLibre RTL text plugin:', error);
}

export default function RouteMap({ routeCoordinates }) {
  if (!routeCoordinates || routeCoordinates.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-card rounded-xl border border-gray-800 text-textMain shadow-lg">
        <p>No route data available.</p>
      </div>
    );
  }

  // Helper to extract lng/lat to handle both array [lng, lat] and object {lng, lat}
  const getLng = (c) => c[0] !== undefined ? c[0] : (c.lng !== undefined ? c.lng : c.lon);
  const getLat = (c) => c[1] !== undefined ? c[1] : c.lat;

  // Calculate bounding box for the route
  const lons = routeCoordinates.map(getLng).filter(v => v !== undefined && !isNaN(v));
  const lats = routeCoordinates.map(getLat).filter(v => v !== undefined && !isNaN(v));
  const minLon = Math.min(...lons);
  const maxLon = Math.max(...lons);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);

  const mapRef = useRef();
  const markerRef = useRef(null);

  const handleMapLoad = (e) => {
    const map = e.target;
    if (!routeCoordinates || routeCoordinates.length === 0) return;

    if (markerRef.current) markerRef.current.remove();

    const firstCoord = routeCoordinates[0];
    const lng = getLng(firstCoord);
    const lat = getLat(firstCoord);

    if (lng !== undefined && lat !== undefined && !isNaN(lng) && !isNaN(lat)) {
      markerRef.current = new maplibregl.Marker({ color: '#FBBF24' })
        .setLngLat([lng, lat])
        .addTo(map);
    }
  };

  useEffect(() => {
    const map = mapRef.current?.getMap();
    if (!map || !routeCoordinates || routeCoordinates.length === 0) return;

    if (markerRef.current) {
      markerRef.current.remove();
    }

    const firstCoord = routeCoordinates[0];
    const lng = getLng(firstCoord);
    const lat = getLat(firstCoord);

    if (lng !== undefined && lat !== undefined && !isNaN(lng) && !isNaN(lat)) {
      markerRef.current = new maplibregl.Marker({ color: '#FBBF24' })
        .setLngLat([lng, lat])
        .addTo(map);
    }

    if (isFinite(minLon) && isFinite(minLat) && isFinite(maxLon) && isFinite(maxLat)) {
      map.fitBounds(
        [
          [minLon, minLat],
          [maxLon, maxLat]
        ],
        { padding: 50, duration: 1500 }
      );
    }

    return () => {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
    };
  }, [routeCoordinates, minLon, minLat, maxLon, maxLat]);

  // MapLibre requires LineString coordinates to strictly be [lng, lat] arrays
  const geojsonCoords = routeCoordinates
    .map(c => [getLng(c), getLat(c)])
    .filter(c => c[0] !== undefined && c[1] !== undefined && !isNaN(c[0]) && !isNaN(c[1]));

  const geojson = {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: geojsonCoords
    }
  };

  const lineStyle = {
    id: 'route',
    type: 'line',
    paint: {
      'line-color': '#66FCF1',
      'line-width': 4,
      'line-opacity': 0.8
    }
  };

  return (
    <div className="w-full h-full rounded-xl overflow-hidden shadow-lg border border-gray-800 relative">
      <Map
        ref={mapRef}
        mapLib={maplibregl}
        onLoad={handleMapLoad}
        initialViewState={{
          bounds: [
            [minLon, minLat],
            [maxLon, maxLat]
          ],
          fitBoundsOptions: { padding: 40 }
        }}
        mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
      >
        <Source id="route-source" type="geojson" data={geojson}>
          <Layer {...lineStyle} />
        </Source>
      </Map>
    </div>
  );
}
