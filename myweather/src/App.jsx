import { useState, useCallback } from "react";
import "./components/weather.css";

const API_KEY = "5a100cd34f75014fdab48820fa2a0dba";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";


const kelvinToCelsius = (k) => Math.round(k - 273.15);
const kelvinToFahrenheit = (k) => Math.round(((k - 273.15) * 9) / 5 + 32);

const formatTime = (date = new Date()) =>
  date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

const formatDate = (date = new Date()) =>
  date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

const getWindDirection = (deg) => {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
};



function StatCell({ icon, label, value }) {
  return (
    <div className="stat-cell">
      <div className="stat-icon-wrap">{icon}</div>
      <div className="stat-info">
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
      </div>
    </div>
  );
}

function WeatherCard({ data, unit }) {
  const temp =
    unit === "C"
      ? kelvinToCelsius(data.main.temp)
      : kelvinToFahrenheit(data.main.temp);

  const feelsLike =
    unit === "C"
      ? kelvinToCelsius(data.main.feels_like)
      : kelvinToFahrenheit(data.main.feels_like);

  const iconUrl = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
  const now = new Date();

  return (
    <div className="weather-card">
    
      <div className="card-hero">
        <div className="location-group">
          <div className="location-city">{data.name}</div>
          <div className="location-meta">
            <span className="location-dot" />
            {data.sys.country} &bull; {formatDate(now)}
          </div>
        </div>
        <div className="weather-icon-wrap">
          <img
            src={iconUrl}
            alt={data.weather[0].description}
            className="weather-icon"
          />
          <div className="weather-desc">{data.weather[0].description}</div>
        </div>
      </div>

            <div className="temp-section">
        <div className="temp-main">{temp}</div>
        <div className="temp-unit">°{unit}</div>
        <div className="temp-feels">
          Feels like <span>{feelsLike}°{unit}</span>
        </div>
      </div>

      
      <div className="stats-grid">
        <StatCell icon="💧" label="Humidity" value={`${data.main.humidity}%`} />
        <StatCell
          icon="🌬️"
          label="Wind"
          value={`${Math.round(data.wind.speed)} m/s ${getWindDirection(
            data.wind.deg
          )}`}
        />
        <StatCell
          icon="📊"
          label="Pressure"
          value={`${data.main.pressure} hPa`}
        />
        <StatCell
          icon="👁️"
          label="Visibility"
          value={`${(data.visibility / 1000).toFixed(1)} km`}
        />
      </div>

      <div className="card-footer">
        <div className="footer-badge">
          <span className="badge-dot" />
          Live data
        </div>
        <div className="footer-time">Updated {formatTime(now)}</div>
      </div>
    </div>
  );
}



export default function App() {
  const [query, setQuery] = useState("");
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("C"); // "C" | "F"

  const fetchWeather = useCallback(async (city) => {
    if (!city.trim()) return;
    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const res = await fetch(
        `${BASE_URL}?q=${encodeURIComponent(city.trim())}&appid=${API_KEY}`
      );

      if (!res.ok) {
        if (res.status === 404) throw new Error(`City "${city.trim()}" not found.`);
        if (res.status === 401) throw new Error("Invalid API key. Check your configuration.");
        throw new Error("Something went wrong. Please try again.");
      }

      const data = await res.json();
      setWeather(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleKeyDown = (e) => {
    if (e.key === "Enter") fetchWeather(query);
  };

  return (
    <div className="app-shell">
      
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      <div className="content-wrapper">
        
        <header className="app-header">
          <div className="app-logo">
            <div className="logo-icon">🌤</div>
            <span className="app-title">Weather</span>
          </div>
          <p className="app-tagline">Real-time weather at your fingertips</p>
        </header>

        
        <div className="search-card">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="Search city… e.g. Tokyo, Paris"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={loading}
          />
          
          <button
            className="search-btn"
            style={{
              background: "transparent",
              border: "1px solid var(--glass-border)",
              color: "var(--text-secondary)",
              padding: "12px 14px",
              boxShadow: "none",
              minWidth: "48px",
            }}
            onClick={() => setUnit((u) => (u === "C" ? "F" : "C"))}
            title="Toggle °C / °F"
          >
            °{unit}
          </button>
          <button
            className="search-btn"
            onClick={() => fetchWeather(query)}
            disabled={loading || !query.trim()}
          >
            Search
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="error-card">
            <span className="error-icon">⚠️</span>
            <span className="error-text">{error}</span>
          </div>
        )}

        
        {loading && (
          <div className="loading-card">
            <div className="loader-ring" />
            <span className="loader-text">Fetching weather…</span>
          </div>
        )}

        
        {weather && !loading && <WeatherCard data={weather} unit={unit} />}

        
        {!weather && !loading && !error && (
          <div className="empty-state">
            <div className="empty-emoji">🌍</div>
            <div className="empty-title">Explore the weather</div>
            <p className="empty-sub">
              Type any city name above and hit Search to see live conditions.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}