
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
  useMap,
} from "react-leaflet";

interface Earthquake {
  id: string;
  place: string;
  magnitude: number | null;
  time: number;
  url: string;
  coordinates: [number, number, number];
}

interface EarthquakeResponse {
  count: number;
  earthquakes: Earthquake[];
}

type MagnitudeFilter = "all" | 3 | 4 | 5;

function getMarkerColor(magnitude: number | null) {
  if (magnitude === null) return "#22c55e";
  if (magnitude < 3) return "#22c55e";
  if (magnitude < 4) return "#eab308";
  if (magnitude < 5) return "#f97316";
  return "#ef4444";
}

function getMarkerRadius(magnitude: number | null) {
  if (magnitude === null) return 5;
  return Math.max(4, Math.min(magnitude * 3, 18));
}

// Fix map sizing when the component renders
function MapResizeHandler() {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      map.invalidateSize();
    }, 200);

    const handleResize = () => map.invalidateSize();

    window.addEventListener("resize", handleResize);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", handleResize);
    };
  }, [map]);

  return null;
}

export default function EarthquakeMap() {
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [filter, setFilter] = useState<MagnitudeFilter>("all");
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Fetch earthquake data
  const fetchEarthquakes = useCallback(async () => {
    setRefreshing(true);

    try {
      const response = await fetch("/api/earthquakes");

      if (!response.ok) {
        throw new Error("Failed to fetch earthquakes");
      }

      const data: EarthquakeResponse = await response.json();

      setEarthquakes(data.earthquakes);
      setLastUpdated(new Date());
      setError(false);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

// Initial fetch and automatic refresh every 60 seconds
useEffect(() => {
  const initialTimer = window.setTimeout(() => {
    fetchEarthquakes();
  }, 0);

  const interval = window.setInterval(() => {
    fetchEarthquakes();
  }, 60000);

  return () => {
    window.clearTimeout(initialTimer);
    window.clearInterval(interval);
  };
}, [fetchEarthquakes]);

  // Filter earthquakes by magnitude
  const filteredEarthquakes = earthquakes.filter((earthquake) => {
    if (filter === "all") return true;
    if (earthquake.magnitude === null) return false;

    return earthquake.magnitude >= filter;
  });

  // Filter options
  const filters: { label: string; value: MagnitudeFilter }[] = [
    { label: "All", value: "all" },
    { label: "3.0+", value: 3 },
    { label: "4.0+", value: 4 },
    { label: "5.0+", value: 5 },
  ];

  return (
    <div className="orbit-global-map">
      {/* Header */}
      <div className="orbit-map-header">
        <div>
          <h1>Global Earthquake Map</h1>
          <p>Live seismic activity around the world</p>
        </div>

        <div className="orbit-map-count">
          <span className="orbit-live-dot" />
          {loading ? "Loading..." : `${filteredEarthquakes.length} events`}
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="orbit-map-toolbar">
        <div className="orbit-map-filters">
          <span className="orbit-filter-label">MAGNITUDE</span>

          {filters.map((item) => (
            <button
              key={item.label}
              className={`orbit-filter-button ${
                filter === item.value ? "active" : ""
              }`}
              onClick={() => setFilter(item.value)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Event count and refresh */}
        <div className="orbit-map-refresh-area">
          <div className="orbit-filter-result">
            <div>
              Showing {filteredEarthquakes.length} of {earthquakes.length} events
            </div>

            <div className="orbit-last-updated">
              {lastUpdated
                ? `Updated ${lastUpdated.toLocaleTimeString()}`
                : "Waiting for data..."}
            </div>
          </div>

          <button
            className="orbit-refresh-button"
            onClick={fetchEarthquakes}
            disabled={refreshing}
            title="Refresh earthquake data"
          >
            <span
              className={
                refreshing
                  ? "orbit-refresh-icon spinning"
                  : "orbit-refresh-icon"
              }
            >
              ↻
            </span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Error message */}
      {error && (
        <div className="orbit-map-error">
          Unable to load earthquake data. Please try again.
        </div>
      )}

      {/* Map */}
      <div className="orbit-map-container">
        <MapContainer
          center={[20, 0]}
          zoom={1.5}
          minZoom={1.5}
          maxZoom={8}
          worldCopyJump
          scrollWheelZoom
          zoomControl={false}
          className="orbit-leaflet-map"
        >
          <MapResizeHandler />

          <ZoomControl position="topright" />

          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            keepBuffer={4}
            updateWhenIdle={false}
          />

          {/* Earthquake markers */}
          {filteredEarthquakes.map((earthquake) => {
            const [longitude, latitude, depth] = earthquake.coordinates;
            const color = getMarkerColor(earthquake.magnitude);

            return (
              <CircleMarker
                key={earthquake.id}
                center={[latitude, longitude]}
                radius={getMarkerRadius(earthquake.magnitude)}
                pathOptions={{
                  color,
                  fillColor: color,
                  fillOpacity: 0.75,
                  weight: 1,
                }}
              >
                <Popup>
                  <div className="orbit-earthquake-popup">
                    <strong>{earthquake.place}</strong>

                    <div>
                      Magnitude:{" "}
                      <strong>
                        {earthquake.magnitude?.toFixed(1) ?? "Unknown"}
                      </strong>
                    </div>

                    <div>Depth: {depth.toFixed(1)} km</div>

                    <div>
                      Time: {new Date(earthquake.time).toLocaleString()}
                    </div>

                    <a
                      href={earthquake.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View earthquake details ↗
                    </a>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>

        {/* Loading overlay */}
        {loading && (
          <div className="orbit-map-loading">
            Loading live earthquake data...
          </div>
        )}
      </div>

      {/* Magnitude legend */}
      <div className="orbit-map-legend">
        <span className="orbit-legend-title">MAGNITUDE</span>

        <span>
          <i className="legend-green" /> Minor (&lt; 3.0)
        </span>

        <span>
          <i className="legend-yellow" /> Moderate (3.0–3.9)
        </span>

        <span>
          <i className="legend-orange" /> Strong (4.0–4.9)
        </span>

        <span>
          <i className="legend-red" /> Major (5.0+)
        </span>
      </div>
    </div>
  );
}
