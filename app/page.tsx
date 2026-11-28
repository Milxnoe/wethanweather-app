
"use client";

import { useState } from "react";

type Weather = {
  city: string;
  region: string;
  country: string;
  temperature: number;
  condition: string;
  feelsLike?: number;
  humidity?: number;
  windSpeed?: number;
  precipitation?: number;
};

export default function Home() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState<Weather | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function getWeather() {
    if (!city.trim()) return;

    setLoading(true);
    setError("");
    setWeather(null);

    try {
      const response = await fetch(
        `/api/weather?city=${encodeURIComponent(city)}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to get weather");
      }

      setWeather(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  function getWeatherEmoji(condition: string) {
    const text = condition.toLowerCase();

    if (text.includes("thunder")) return "⛈️";
    if (text.includes("snow")) return "❄️";
    if (text.includes("rain")) return "🌧️";
    if (text.includes("cloud")) return "☁️";
    if (text.includes("clear")) return "☀️";

    return "🌤️";
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-sky-400 via-blue-500 to-indigo-800 text-white px-5 py-12">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <header className="flex items-center justify-between mb-12">
          <div>
            <p className="text-blue-100 text-sm uppercase tracking-widest">
              Weather Dashboard
            </p>
            <h1 className="text-3xl font-bold">
              WEthanWeather App ☁️
            </h1>
          </div>
          <span className="text-sm text-blue-100">
            Live Weather
          </span>
        </header>

        {/* Search */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            getWeather();
          }}
          className="flex flex-col sm:flex-row gap-3 mb-10"
        >
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Search a city or town..."
            className="flex-1 rounded-2xl bg-white/20 border border-white/30 px-5 py-4 text-white placeholder-white/70 outline-none focus:bg-white/30 backdrop-blur-lg"
          />

          <button
            type="submit"
            disabled={loading}
            className="bg-white text-blue-700 font-semibold px-7 py-4 rounded-2xl hover:bg-blue-50 transition disabled:opacity-60"
          >
            {loading ? "Searching..." : "Search Weather"}
          </button>
        </form>

        {error && (
          <div className="bg-red-500/30 border border-red-200/40 rounded-2xl p-4 mb-6">
            {error}
          </div>
        )}

        {/* Welcome Screen */}
        {!weather && !loading && !error && (
          <div className="text-center py-24">
            <div className="text-8xl mb-8">🌤️</div>
            <h2 className="text-4xl font-bold mb-4">
              Your weather, beautifully simple.
            </h2>
            <p className="text-blue-100 text-lg">
              Search for any city to explore its weather.
            </p>
          </div>
        )}

        {/* Weather Dashboard */}
        {weather && (
          <div className="space-y-6">

            {/* Main Weather Card */}
            <section className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-3xl p-8 md:p-12 shadow-2xl text-center">
              <p className="text-blue-100 text-sm uppercase tracking-widest mb-3">
                Current Weather
              </p>

              <h2 className="text-3xl md:text-4xl font-semibold">
                {weather.city}
              </h2>

              <p className="text-blue-100 mt-1">
                {[weather.region, weather.country]
                  .filter(Boolean)
                  .join(", ")}
              </p>

              <div className="text-8xl my-6">
                {getWeatherEmoji(weather.condition)}
              </div>

              <p className="text-7xl md:text-8xl font-light tracking-tight">
                {Math.round(weather.temperature)}°
              </p>

              <p className="text-2xl mt-3">
                {weather.condition}
              </p>

              {weather.feelsLike !== undefined && (
                <p className="text-blue-100 mt-3">
                  Feels like {Math.round(weather.feelsLike)}°F
                </p>
              )}
            </section>

            {/* Weather Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

              <DetailCard
                icon="💧"
                label="Humidity"
                value={
                  weather.humidity !== undefined
                    ? `${weather.humidity}%`
                    : "Not available"
                }
              />

              <DetailCard
                icon="💨"
                label="Wind Speed"
                value={
                  weather.windSpeed !== undefined
                    ? `${weather.windSpeed} mph`
                    : "Not available"
                }
              />

              <DetailCard
                icon="🌧️"
                label="Precipitation"
                value={
                  weather.precipitation !== undefined
                    ? `${weather.precipitation} in`
                    : "Not available"
                }
              />

            </div>

            <p className="text-center text-blue-100 text-sm pt-6">
              Weather data provided by Open-Meteo
            </p>
          </div>
        )}
      </div>
    </main>
  );
}

function DetailCard({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-3xl p-6">
      <div className="text-3xl mb-4">{icon}</div>
      <p className="text-blue-100 text-sm mb-1">{label}</p>
      <p className="text-2xl font-semibold">{value}</p>
    </div>
  );
}
