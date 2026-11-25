
"use client";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  ZoomControl,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";

interface Earthquake {
  id: string;
  place: string;
  magnitude: number | null;
  time: number;
  url: string;
  coordinates: [number, number, number];
}

interface EarthquakeMapProps {
  earthquakes: Earthquake[];
}

function getMarkerColor(magnitude: number | null) {
  if (magnitude === null) return "#64748b";
  if (magnitude >= 5) return "#ef4444";
  if (magnitude >= 4) return "#f97316";
  if (magnitude >= 3) return "#eab308";
  return "#22c55e";
}

function getMarkerRadius(magnitude: number | null) {
  if (magnitude === null) return 4;
  return Math.max(4, Math.min(magnitude * 2.5, 14));
}

export default function EarthquakeMap({
  earthquakes,
}: EarthquakeMapProps) {
  return (
    <div className="earthquake-map-wrapper">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        minZoom={2}
        maxZoom={8}
        scrollWheelZoom={true}
        zoomControl={false}
        className="earthquake-map"
      >
        <ZoomControl position="topright" />

          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

        {earthquakes.map((earthquake) => {
          const [longitude, latitude] = earthquake.coordinates;

          return (
            <CircleMarker
              key={earthquake.id}
              center={[latitude, longitude]}
              radius={getMarkerRadius(earthquake.magnitude)}
              pathOptions={{
                color: getMarkerColor(earthquake.magnitude),
                fillColor: getMarkerColor(earthquake.magnitude),
                fillOpacity: 0.85,
                weight: 1.5,
                className: "earthquake-marker-glow",
              }}
            >
              <Popup>
                <div className="earthquake-popup">
                  <strong>{earthquake.place}</strong>
                  <p>
                    Magnitude:{" "}
                    {earthquake.magnitude !== null
                      ? earthquake.magnitude.toFixed(1)
                      : "Unknown"}
                  </p>
                  <p>
                    {new Date(earthquake.time).toLocaleString()}
                  </p>
                  <a
                    href={earthquake.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    View on USGS →
                  </a>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>

      <div className="map-legend">
        <div className="map-legend-title">MAGNITUDE</div>
        <div className="map-legend-item">
          <span className="legend-dot minor" />
          <span>Minor</span>
        </div>
        <div className="map-legend-item">
          <span className="legend-dot moderate" />
          <span>Moderate</span>
        </div>
        <div className="map-legend-item">
          <span className="legend-dot strong" />
          <span>Strong</span>
        </div>
      </div>

      <div className="map-event-count">
        {earthquakes.length} EVENTS PLOTTED
      </div>
    </div>
  );
}
