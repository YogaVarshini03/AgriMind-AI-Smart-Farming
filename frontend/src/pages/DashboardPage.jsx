import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import {
  Activity, AlertTriangle, ArrowRight, CalendarCheck2, Droplets,
  MapPin, ScanLine, Sprout, Tractor,
} from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { NoticeBanner, PageHeader, SeverityBadge, SkeletonCards, StatCard } from '../components/UiPrimitives';

const WEEKLY_WEATHER_SAMPLE = [
  { day: 'Mon', temp: 29, rain: 10 },
  { day: 'Tue', temp: 30, rain: 20 },
  { day: 'Wed', temp: 28, rain: 55 },
  { day: 'Thu', temp: 27, rain: 40 },
  { day: 'Fri', temp: 31, rain: 5 },
  { day: 'Sat', temp: 32, rain: 0 },
  { day: 'Sun', temp: 30, rain: 15 },
];

export function DashboardPage() {
  const { user, t } = useApp();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboardSummary()
      .then(setSummary)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <PageHeader title="Farmer Dashboard" subtitle="Loading your precision agriculture summary..." />
        <SkeletonCards count={4} />
      </div>
    );
  }

  const cropsChart = (summary?.crops || []).map((c) => ({
    name: c.cropName,
    health: Number(c.healthScore || 85),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good day, ${user?.fullName?.split(' ')[0] || 'Farmer'}`}
        subtitle="Real-time overview of your farms, AI crop screenings, soil moisture, and scheduled tasks."
        badge={summary?.isSampleDataIncluded ? t.common.demoBadge : null}
        actions={
          <Link to="/dashboard/disease-detection" className="agri-btn-primary">
            <ScanLine className="w-4 h-4" /> Scan Crop Leaf
          </Link>
        }
      />

      <NoticeBanner>
        Initial seeded farm records and the illustrative weekly weather preview chart are clearly marked as <b>demo data</b>. Run Disease Detection, Soil Analysis, or open Weather Intelligence for live API outputs.
      </NoticeBanner>

      {/* Primary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={Tractor}
          label="Total Farm Area"
          value={`${summary?.totalFarmAreaAcres ?? 0} ac`}
          sub={`${summary?.farmCount ?? 0} registered farms`}
          tone="forest"
        />
        <StatCard
          icon={Sprout}
          label="Active Crops"
          value={summary?.activeCropsCount ?? 0}
          sub="Tracked across plots"
          tone="emerald"
          delay={0.05}
        />
        <StatCard
          icon={Activity}
          label="Crop Health Score"
          value={`${summary?.cropHealthScore ?? 86}%`}
          sub="Average plot wellness"
          tone="emerald"
          delay={0.1}
        />
        <StatCard
          icon={AlertTriangle}
          label="Disease Alerts"
          value={summary?.diseaseAlertsCount ?? 0}
          sub="Flagged AI screenings"
          tone={(summary?.diseaseAlertsCount ?? 0) > 0 ? 'amber' : 'emerald'}
          delay={0.15}
        />
      </div>

      {/* Secondary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="agri-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-sky-50 dark:bg-sky-500/15 text-sky-600 flex items-center justify-center shrink-0">
            <Droplets className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Soil Moisture</p>
            <p className="text-xl font-display font-extrabold text-forest dark:text-white">{summary?.soilMoisturePercent ?? 46}%</p>
          </div>
        </div>
        <div className="agri-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emeraldBrand flex items-center justify-center shrink-0">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Irrigation Status</p>
            <p className="text-xl font-display font-extrabold text-forest dark:text-white">{summary?.irrigationStatus || 'Standby'}</p>
          </div>
        </div>
        <div className="agri-card p-5 flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-forest-50 dark:bg-forest-800 text-forest dark:text-limeBrand flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Unread Alerts</p>
            <p className="text-xl font-display font-extrabold text-forest dark:text-white">{summary?.unreadNotifications ?? 0}</p>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="agri-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-forest dark:text-white">Crop Health Overview</h2>
            <Link to="/dashboard/farms" className="text-xs font-semibold text-emeraldBrand hover:underline">Manage Crops</Link>
          </div>
          <div className="h-64">
            {cropsChart.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">Add crops in Farm Management to see chart.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropsChart}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="health" fill="#16A36A" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="agri-card p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-lg text-forest dark:text-white">Weekly Weather Preview</h2>
              <p className="text-[11px] text-slate-500">Illustrative sample trend — visit Weather Intelligence for live API data</p>
            </div>
            <Link to="/dashboard/weather" className="text-xs font-semibold text-emeraldBrand hover:underline">Open Weather</Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_WEATHER_SAMPLE}>
                <defs>
                  <linearGradient id="tempGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#16A36A" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#16A36A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area type="monotone" dataKey="temp" name="Temp (°C)" stroke="#16A36A" fill="url(#tempGrad)" strokeWidth={2.5} />
                <Area type="monotone" dataKey="rain" name="Rain (%)" stroke="#0284C7" fillOpacity={0.1} fill="#0284C7" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent AI Predictions & Upcoming Tasks */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="agri-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-forest dark:text-white">Recent AI Predictions</h2>
            <Link to="/dashboard/disease-detection" className="inline-flex items-center gap-1 text-xs font-semibold text-emeraldBrand hover:underline">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {(summary?.recentPredictions || []).length === 0 ? (
              <p className="text-sm text-slate-500">No leaf scans yet. Upload a leaf image to start.</p>
            ) : (
              summary.recentPredictions.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-3 rounded-2xl bg-canvas dark:bg-forest-950/60 p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-forest dark:text-white truncate">{p.predictedDisease}</p>
                    <p className="text-xs text-slate-500">
                      {p.cropType} • {Number(p.confidenceScore).toFixed(1)}% score {p.isDemoModel ? '• Demo Model' : ''}
                    </p>
                  </div>
                  <SeverityBadge severity={p.severity} />
                </div>
              ))
            )}
          </div>
        </div>

        <div className="agri-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-forest dark:text-white">Upcoming Farming Activities</h2>
            <Link to="/dashboard/farms" className="inline-flex items-center gap-1 text-xs font-semibold text-emeraldBrand hover:underline">
              Manage Tasks <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="space-y-3">
            {(summary?.upcomingTasks || []).length === 0 ? (
              <p className="text-sm text-slate-500">No scheduled tasks yet.</p>
            ) : (
              summary.upcomingTasks.map((task) => (
                <div key={task.id} className="flex items-center justify-between gap-3 rounded-2xl bg-canvas dark:bg-forest-950/60 p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-forest dark:text-white truncate">{task.title}</p>
                    <p className="text-xs text-slate-500">{task.category} • Due {task.dueDate}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    task.status === 'COMPLETED'
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}>
                    {task.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
