'use client';

import { useEffect, useState } from 'react';

interface WeatherData {
  temperature: number;
  precipitation: number;
  sunrise: string;
  sunset: string;
}

function RainDrop({ index }: { index: number }) {
  const left = (index * 1.67) % 100;
  const delay = (index * 0.1) % 2;
  const duration = 0.6 + (index % 5) * 0.1;

  return (
    <div
      className="absolute w-px bg-blue-200 opacity-60 rounded-full"
      style={{
        left: `${left}%`,
        top: '-10px',
        height: '12px',
        animationName: 'rain',
        animationDuration: `${duration}s`,
        animationDelay: `${delay}s`,
        animationTimingFunction: 'linear',
        animationIterationCount: 'infinite',
      }}
    />
  );
}

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [time, setTime] = useState('');
  const [date, setDate] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    async function fetchWeather() {
      try {
        const res = await fetch(
          'https://api.open-meteo.com/v1/forecast?latitude=35.6762&longitude=139.6503&current=temperature_2m,precipitation&daily=sunrise,sunset&timezone=Asia%2FTokyo&forecast_days=1'
        );
        if (!res.ok) throw new Error();
        const data = await res.json();
        const formatTime = (iso: string) =>
          new Date(iso).toLocaleTimeString('en-US', {
            hour: 'numeric', minute: '2-digit', hour12: true,
          });
        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          precipitation: data.current.precipitation,
          sunrise: formatTime(data.daily.sunrise[0]),
          sunset: formatTime(data.daily.sunset[0]),
        });
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchWeather();
  }, []);

  useEffect(() => {
    function updateTime() {
      const now = new Date();
      const timeStr = now.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Tokyo',
      });
      const dateStr = now.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        timeZone: 'Asia/Tokyo',
      });
      setTime(timeStr);
      setDate(dateStr);
    }
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const isRaining = weather && weather.precipitation > 0;

  return (
    <div
      className="relative overflow-hidden rounded-2xl"
      style={{
        width: '400px',
        height: '400px',
        backgroundImage: 'url(/tokyo-bg.jpg)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* dark overlay */}
      <div className="absolute inset-0 bg-black/40" />

      {/* rain */}
      {isRaining && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          {Array.from({ length: 60 }).map((_, i) => (
            <RainDrop key={i} index={i} />
          ))}
        </div>
      )}

      {/* content */}
      <div className="relative h-full flex flex-col justify-between p-8 text-white">
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/60 text-lg font-semibold">Loading...</span>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-white/60 text-lg font-semibold">Unable to load weather</span>
          </div>
        )}

        {!loading && !error && weather && (
          <>
            <div className="flex items-start justify-between">
              <div>
                <div className="text-lg font-semibold">Today</div>
                <div className="text-lg font-semibold">{time}</div>
              </div>
              <div
                className="font-black leading-none"
                style={{ fontSize: '72px', letterSpacing: '-2px' }}
              >
                {weather.temperature}°
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex gap-4 text-sm font-semibold text-white/80">
                <span>↑ {weather.sunrise}</span>
                <span>↓ {weather.sunset}</span>
              </div>
              <div>
                <div className="text-lg font-semibold">Tokyo</div>
                <div className="text-lg font-semibold">Japan</div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
