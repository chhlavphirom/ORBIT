
"use client";

import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";

import {
  Activity,
  Globe,
  CloudSun,
  Search,
  Bell,
  ArrowUpRight,
  Wind,
  Droplets,
  Thermometer,
  ChevronRight,
  CircleDot,
} from "lucide-react";

const EarthquakeMap = dynamic(
  () => import("./components/EarthquakeMap"),
  {
    ssr: false,
    loading: () => (
      <div className="map-loading">
        Loading interactive map...
      </div>
    ),
  }
);

type Earthquake = {
  id: string;
  place: string;
  magnitude: number | null;
  time: number;
  url: string;
  coordinates: [number, number, number];
};

type EarthquakeAPIResponse = {
  count: number;
  earthquakes: Earthquake[];
};


function StatCard({
  label,
  value,
  note,
  icon: Icon,
}: {
  label: string;
  value: string;
  note: string;
  icon: ComponentType<{ size?: number }>;
}) {
  return (
    <div className="stat-card">
      <div className="stat-card-top">
        <span>{label}</span>
        <div className="stat-icon"><Icon size={18} /></div>
      </div>
      <h3>{value}</h3>
      <p>{note}</p>
    </div>
  );
}




function WeatherPanel() {
  const [weatherData, setWeatherData] = useState<{
    location: string;
    temperature: number;
    humidity: number;
    feelsLike: number;
    windSpeed: number;
    weatherCode: number;
    updatedAt: string;
  } | null>(null);

  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function fetchWeather() {
      try {
        const response = await fetch("/api/weather");

        if (!response.ok) {
          throw new Error("Weather request failed");
        }

        const data = await response.json();

        if (mounted) {
          setWeatherData(data);
          setWeatherError(false);
        }
      } catch {
        if (mounted) {
          setWeatherError(true);
        }
      } finally {
        if (mounted) {
          setWeatherLoading(false);
        }
      }
    }

    fetchWeather();

    const refreshInterval = window.setInterval(fetchWeather, 600000);

    return () => {
      mounted = false;
      window.clearInterval(refreshInterval);
    };
  }, []);

  function getWeatherCondition(code: number) {
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Partly cloudy";
    if (code <= 48) return "Fog";
    if (code <= 67) return "Rain";
    if (code <= 77) return "Snow";
    if (code <= 82) return "Rain showers";
    if (code <= 86) return "Snow showers";
    if (code <= 99) return "Thunderstorm";
    return "Unknown";
  }

  return (
    <section className="panel weather-panel" id="weather">
      <div className="panel-header">
        <div>
          <h2>Weather overview</h2>
          <p>Live conditions · Phnom Penh, Cambodia</p>
        </div>
        <button className="round-button" aria-label="Weather details">
          <ArrowUpRight size={16} />
        </button>
      </div>

      {weatherLoading ? (
        <div className="weather-list">
          <div className="weather-row">
            <div className="weather-city">
              <span className="flag">🇰🇭</span>
              <div>
                <strong>Phnom Penh</strong>
                <span>Loading live weather...</span>
              </div>
            </div>
            <strong className="temperature">--°C</strong>
          </div>
        </div>
      ) : weatherError || !weatherData ? (
        <div className="weather-list">
          <div className="weather-row">
            <div className="weather-city">
              <span className="flag">🇰🇭</span>
              <div>
                <strong>Phnom Penh</strong>
                <span>Weather unavailable</span>
              </div>
            </div>
            <strong className="temperature">--°C</strong>
          </div>
        </div>
      ) : (
        <div className="weather-list">
          <div className="weather-row">
            <div className="weather-city">
              <span className="flag">🇰🇭</span>
              <div>
                <strong>Phnom Penh</strong>
                <span>{getWeatherCondition(weatherData.weatherCode)}</span>
              </div>
            </div>
            <strong className="temperature">
              {weatherData.temperature.toFixed(1)}°C
            </strong>
          </div>

          <div className="weather-row">
            <div className="weather-city">
              <CloudSun size={20} />
              <div>
                <strong>Feels like</strong>
                <span>Apparent temperature</span>
              </div>
            </div>
            <strong className="temperature">
              {weatherData.feelsLike.toFixed(1)}°C
            </strong>
          </div>
        </div>
      )}

      <div className="weather-footer">
        <div>
          <Wind size={15} />
          <span>Wind</span>
          <strong>
            {weatherData ? `${weatherData.windSpeed} km/h` : "--"}
          </strong>
        </div>
        <div>
          <Droplets size={15} />
          <span>Humidity</span>
          <strong>
            {weatherData ? `${weatherData.humidity}%` : "--"}
          </strong>
        </div>
      </div>
    </section>
  );
}


function formatTime(timestamp: number, currentTime: number) {
  const minutes = Math.max(0, Math.floor((currentTime - timestamp) / 60000));

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getMagnitudeLabel(magnitude: number | null) {
  if (magnitude === null) return "Unknown";
  if (magnitude >= 5) return "High";
  if (magnitude >= 3) return "Moderate";
  return "Low";
}

function EventsPanel({
  earthquakes,
  loading,
  currentTime,
}: {
  earthquakes: Earthquake[];
  loading: boolean;
  currentTime: number;
}) {
  return (
    <section className="panel events-panel" id="events">
      <div className="panel-header">
        <div>
          <h2>Recent events</h2>
          <p>Latest reported global earthquake activity</p>
        </div>
        <a
          className="view-link"
          href="https://earthquake.usgs.gov/earthquakes/map/"
          target="_blank"
          rel="noopener noreferrer"
        >
          View all <ArrowUpRight size={14} />
        </a>
      </div>

      <div className="events-table">
        <div className="table-head">
          <span>LOCATION</span>
          <span>EVENT</span>
          <span>VALUE</span>
          <span>TIME</span>
        </div>

        {loading ? (
          <div className="table-row">
            <span>Loading earthquake data...</span>
          </div>
        ) : earthquakes.length === 0 ? (
          <div className="table-row">
            <span>No earthquake data available.</span>
          </div>
        ) : (
          earthquakes.slice(0, 10).map((item) => (
            <a
              className="table-row earthquake-row"
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${item.place} — Click to view details on USGS`}
            >
              <div className="event-place">
                <div className="event-icon"><Activity size={15} /></div>
                <strong>{item.place}</strong>
              </div>

              <span className="event-type">Earthquake</span>

              <span
                className="event-value"
                title={getMagnitudeLabel(item.magnitude)}
              >
                {item.magnitude !== null ? item.magnitude.toFixed(1) : "N/A"}
              </span>

              <span className="event-time">
                {formatTime(item.time, currentTime)}
              </span>
            </a>
          ))
        )}
      </div>
    </section>
  );
}

function QuickExplore() {
  return (
    <section className="panel quick-panel">
      <div className="panel-header">
        <div>
          <h2>Explore ORBIT</h2>
          <p>Discover global information</p>
        </div>
      </div>

      <div className="quick-list">
        <a href="#weather" className="quick-item">
          <div className="quick-icon weather-icon"><CloudSun size={18} /></div>
          <div><strong>Weather</strong><span>Worldwide forecasts</span></div>
          <ChevronRight size={16} />
        </a>
        <a href="#events" className="quick-item">
          <div className="quick-icon quake-icon"><Activity size={18} /></div>
          <div><strong>Earthquakes</strong><span>Seismic activity</span></div>
          <ChevronRight size={16} />
        </a>
        <a href="#map" className="quick-item">
          <div className="quick-icon world-icon"><Globe size={18} /></div>
          <div><strong>World map</strong><span>Explore our planet</span></div>
          <ChevronRight size={16} />
        </a>
      </div>
    </section>
  );
}

export default function Home() {
  const [earthquakes, setEarthquakes] = useState<Earthquake[]>([]);
  const [earthquakeCount, setEarthquakeCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [apiError, setApiError] = useState(false);


  const strongestEarthquake = earthquakes.reduce<Earthquake | null>(
  (strongest, current) => {
    if (current.magnitude === null) return strongest;

    if (
      strongest === null ||
      strongest.magnitude === null ||
      current.magnitude > strongest.magnitude
    ) {
      return current;
    }

    return strongest;
  },
  null
);
  

  useEffect(() => {
    let mounted = true;

    async function fetchEarthquakes() {
      try {
        const response = await fetch("/api/earthquakes");

        if (!response.ok) {
          throw new Error("Failed to fetch earthquake data");
        }

        const data: EarthquakeAPIResponse = await response.json();

        if (!mounted) return;

        setEarthquakes(data.earthquakes);
        setEarthquakeCount(data.count);
        setApiError(false);
      } catch (error) {
        console.error("Earthquake API error:", error);
        if (mounted) setApiError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchEarthquakes();

  const initialUpdate = window.setTimeout(() => {
  setCurrentTime(Date.now());
}, 0);

const clockInterval = window.setInterval(() => {
  setCurrentTime(Date.now());
}, 60000);

    const refreshInterval = window.setInterval(() => {
      fetchEarthquakes();
    }, 60000);

    return () => {
      mounted = false;
      window.clearTimeout(initialUpdate);
      window.clearInterval(clockInterval);
      window.clearInterval(refreshInterval);
    };
  }, []);

  return (
    <div className="orbit-app">
  <main className="main-content">
        
<header className="topbar">
  <div className="breadcrumb">
    <div className="mobile-brand">
      <Image
        src="/orbit-logo.png"
        alt="ORBIT"
        width={36}
        height={36}
        priority
      />
    </div>

    <div className="desktop-breadcrumb">
      <span>Workspace</span>
      <span>/</span>
      <strong>Overview</strong>
    </div>
  </div>

  <div className="topbar-right">
    <div className="search-field">
      <Search size={16} />
      <input placeholder="Search ORBIT..." aria-label="Search ORBIT" />
      <kbd>⌘ K</kbd>
    </div>

    <button className="notification-button" aria-label="Notifications">
      <Bell size={18} />
      <i />
    </button>

    <div className="top-user">O</div>
  </div>
</header>


        <div className="dashboard-content">
          <div className="page-heading">
            <div>
              <div className="overline"><span className="pulse-dot" /> GLOBAL INTELLIGENCE PLATFORM</div>
              <h1>World overview</h1>
              <p>Your window into what’s happening around the planet.</p>
            </div>
            <div className="snapshot"><CircleDot size={15} /> Global snapshot</div>
          </div>

          <div className="stats-grid">
            <StatCard label="Countries" value="195" note="Explore around the world" icon={Globe} />
            <StatCard label="Weather locations" value="2,480" note="Cities & locations" icon={CloudSun} />
            <StatCard
              label="Earthquakes today"
              value={loading ? "..." : apiError ? "—" : String(earthquakeCount)}
              note={apiError ? "Unable to load data" : "Live USGS · Last 24 hours"}
              icon={Activity}
            />
            <StatCard label="Global temperature" value="16.8°C" note="Average snapshot" icon={Thermometer} />
          </div>


{strongestEarthquake && (
  <section className="strongest-quake-card">
    <div className="strongest-quake-header">
      <span className="strongest-quake-indicator" />
      <span>STRONGEST EARTHQUAKE · LAST 24 HOURS</span>
    </div>

    <div className="strongest-quake-content">
      <div className="strongest-quake-magnitude">
        <span className="magnitude-prefix">M</span>
        {strongestEarthquake.magnitude?.toFixed(1)}
      </div>

      <div className="strongest-quake-details">
        <h3>{strongestEarthquake.place}</h3>

        <div className="strongest-quake-meta">
          <span>
            <Globe size={14} />
            Depth: {strongestEarthquake.coordinates[2].toFixed(1)} km
          </span>

          <span>
            <Activity size={14} />
            {formatTime(strongestEarthquake.time, currentTime)}
          </span>
        </div>

        <a
          href={strongestEarthquake.url}
          target="_blank"
          rel="noopener noreferrer"
          className="strongest-quake-link"
        >
          View earthquake details <ArrowUpRight size={14} />
        </a>
      </div>
    </div>
  </section>
)}


          <div className="primary-grid">
            <EarthquakeMap earthquakes={earthquakes} />
            <WeatherPanel />
          </div>

          <div className="secondary-grid">
            <EventsPanel
              earthquakes={earthquakes}
              loading={loading}
              currentTime={currentTime}
            />
            <QuickExplore />
          </div>

          <footer className="dashboard-footer">
            <span>© 2026 ORBIT · World Monitor</span>
            <span className="system-status"><span className="pulse-dot" /> System operational</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
