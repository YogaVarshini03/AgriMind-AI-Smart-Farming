import React, { useEffect, useState } from 'react';
import {
  Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  AlertTriangle, CloudRain, CloudSun, Droplets, Loader2, MapPin, Search, Wind,
} from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { NoticeBanner, PageHeader, StatCard } from '../components/UiPrimitives';

function formatDay(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

function shortDay(dateStr) {
  if (!dateStr) return '';
  return new Date(`${dateStr}T00:00:00`).toLocaleDateString('en-US', { weekday: 'short' });
}

export function WeatherPage() {
  const { user, toast } = useApp();
  const [location, setLocation] = useState(
    user?.district ? `${user.district}${user.state ? `, ${user.state}` : ''}` : 'Thanjavur, India'
  );
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchWeather = async (loc) => {
    setLoading(true);
    try {
      const data = await api.getWeather(loc);
      setWeather(data);
    } catch (err) {
      toast(err.message || 'Unable to load weather.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(location);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    if (!location.trim()) return;
    fetchWeather(location.trim());
  };

  const isLive = weather?.isLiveData === true || weather?.isLive === true || String(weather?.dataSource || '').includes('LIVE');
  const current = weather?.current || {};
  const forecast = Array.isArray(weather?.forecast) ? weather.forecast : [];
  const alerts = Array.isArray(weather?.alerts) ? weather.alerts : [];
  const advice = Array.isArray(weather?.recommendations) ? weather.recommendations : [];

  const chartData = forecast.map((d) => ({
    day: shortDay(d.date),
    max: d.maxTemp ?? d.temp ?? 0,
    min: d.minTemp ?? 0,
    rain: d.rainProbability ?? d.rainChance ?? 0,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Weather Intelligence"
        subtitle="Real-time Open-Meteo agricultural weather monitoring, 7-day forecast charts, alerts, and spraying/irrigation advisories."
        badge={isLive ? 'Open-Meteo Live' : 'Offline / Unavailable'}
      />

      <form onSubmit={onSearch} className="agri-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <MapPin className="w-4 h-4 text-emeraldBrand absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            className="agri-input pl-10"
            placeholder="Enter district, city, or village (e.g. Coimbatore, Tamil Nadu)"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </div>
        <button disabled={loading} className="agri-btn-primary shrink-0">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
          Check Weather
        </button>
      </form>

      {weather && !isLive && (
        <NoticeBanner tone="warning">
          {weather.notice || 'Live weather feed is currently unreachable. AgriMind never fabricates live weather data.'}
        </NoticeBanner>
      )}

      {loading ? (
        <div className="agri-card p-10 text-center text-slate-500">Fetching live weather telemetry...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <StatCard
              icon={CloudSun}
              label="Temperature"
              value={current.temperature != null ? `${current.temperature}°C` : '—'}
              sub={`${current.condition || 'N/A'} • ${weather?.location || location}`}
            />
            <StatCard
              icon={Droplets}
              label="Humidity"
              value={current.humidity != null ? `${current.humidity}%` : '—'}
              sub="Relative humidity"
              tone="sky"
            />
            <StatCard
              icon={CloudRain}
              label="Rainfall"
              value={current.rainfallMm != null ? `${current.rainfallMm} mm` : '—'}
              sub="Current precipitation"
              tone="sky"
            />
            <StatCard
              icon={Wind}
              label="Wind Speed"
              value={current.windSpeedKmh != null ? `${current.windSpeedKmh} km/h` : '—'}
              sub="Surface wind at 10m"
              tone="forest"
            />
          </div>

          {alerts.length > 0 && (
            <div className="agri-card p-5 border-amber-200 dark:border-amber-500/30 bg-amber-50/75 dark:bg-amber-950/30">
              <h3 className="font-display font-bold text-amber-800 dark:text-amber-200 flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4" /> Weather Alerts
              </h3>
              <ul className="text-sm space-y-1 list-disc list-inside text-amber-900 dark:text-amber-100">
                {alerts.map((a, i) => <li key={i}>{a}</li>)}
              </ul>
            </div>
          )}

          {chartData.length > 0 && (
            <div className="agri-card p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display font-bold text-lg text-forest dark:text-white">7-Day Temperature & Rain Probability</h2>
                  <p className="text-xs text-slate-500">Live forecast for {weather?.location || location}</p>
                </div>
                {weather?.observedAt && (
                  <span className="text-[11px] font-semibold text-emeraldBrand bg-emerald-50 dark:bg-emerald-500/15 px-3 py-1 rounded-full">
                    Updated {new Date(weather.observedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="wxMax" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#16A36A" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#16A36A" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="wxRain" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0284C7" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#0284C7" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="max" name="Max Temp (°C)" stroke="#16A36A" fill="url(#wxMax)" strokeWidth={2.5} />
                    <Area type="monotone" dataKey="min" name="Min Temp (°C)" stroke="#123D2B" fillOpacity={0} strokeWidth={2} strokeDasharray="4 4" />
                    <Area type="monotone" dataKey="rain" name="Rain Prob (%)" stroke="#0284C7" fill="url(#wxRain)" strokeWidth={2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {forecast.length > 0 && (
            <div className="agri-card p-6">
              <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">7-Day Daily Breakdown</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {forecast.map((d, i) => (
                  <div key={i} className="rounded-2xl bg-canvas dark:bg-forest-950/60 p-3.5 text-center border border-emerald-950/[0.04] dark:border-white/5">
                    <p className="text-[11px] font-bold text-slate-500">{formatDay(d.date)}</p>
                    <CloudSun className="w-6 h-6 text-emeraldBrand mx-auto my-2" />
                    <p className="font-display font-extrabold text-sm text-forest dark:text-white">
                      {d.maxTemp}° / <span className="text-slate-400 font-semibold">{d.minTemp}°</span>
                    </p>
                    <p className="text-[11px] font-semibold text-sky-600 mt-1">{d.rainProbability ?? 0}% • {d.rainfallMm ?? 0} mm</p>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate" title={d.condition}>{d.condition}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="agri-card p-6">
            <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-3">Smart Farming Activity Advisories</h2>
            <ul className="grid sm:grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-200">
              {(advice.length > 0
                ? advice
                : ['Verify local forecast before foliar spraying to prevent wash-off.', 'Schedule drip irrigation during early morning or late evening to cut evaporation.']
              ).map((tip, i) => (
                <li key={i} className="rounded-2xl bg-canvas dark:bg-forest-950/60 p-3.5 border border-emerald-950/[0.04] dark:border-white/5">{tip}</li>
              ))}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
