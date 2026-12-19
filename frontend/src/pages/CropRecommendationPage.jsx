import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Clock, Droplets, Loader2, Sparkles, Sprout } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { NoticeBanner, PageHeader } from '../components/UiPrimitives';

const PRESETS = [
  { label: 'Paddy Delta', values: { soilType: 'Alluvial', season: 'Kharif', location: 'Thanjavur', ph: 6.5, nitrogen: 90, phosphorus: 42, potassium: 43, temperature: 24, humidity: 82, rainfall: 230 } },
  { label: 'Dryland Pulses', values: { soilType: 'Red Soil', season: 'Rabi', location: 'Madurai', ph: 7.4, nitrogen: 40, phosphorus: 60, potassium: 35, temperature: 30, humidity: 48, rainfall: 55 } },
  { label: 'Garden Loam', values: { soilType: 'Loamy', season: 'Year-round', location: 'Coimbatore', ph: 6.3, nitrogen: 75, phosphorus: 50, potassium: 55, temperature: 27, humidity: 70, rainfall: 120 } },
];

export function CropRecommendationPage() {
  const { toast } = useApp();
  const [form, setForm] = useState(PRESETS[0].values);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = () => api.getCropRecHistory().then((d) => setHistory(Array.isArray(d) ? d : [])).catch(() => {});
  useEffect(() => { loadHistory(); }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        ph: Number(form.ph),
        nitrogen: Number(form.nitrogen),
        phosphorus: Number(form.phosphorus),
        potassium: Number(form.potassium),
        temperature: Number(form.temperature),
        humidity: Number(form.humidity),
        rainfall: Number(form.rainfall),
      };
      const res = await api.recommendCrop(payload);
      setResult(res);
      toast('Top 5 crop recommendations generated!', 'success');
      loadHistory();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const chartData = (result?.recommendations || []).map((c) => ({
    name: c.crop,
    suitability: Number(c.suitabilityPercent),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Crop Recommendation"
        subtitle="Enter soil NPK, pH, and climate parameters to receive ML-ranked top 5 suitable crops."
        badge="Scikit-Learn RF"
      />

      <NoticeBanner>
        Suitability percentages represent <b>estimated agronomic compatibility</b> from the Random Forest ML model — not guaranteed harvest yield. Always account for local seed availability and market demand.
      </NoticeBanner>

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 agri-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="font-display font-bold text-lg text-forest dark:text-white">Field Parameters</h2>
            <div className="flex gap-1.5 flex-wrap">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => setForm(p.values)}
                  className="rounded-full bg-forest-50 dark:bg-forest-800 hover:bg-emeraldBrand/15 text-forest dark:text-limeBrand text-[11px] font-semibold px-2.5 py-1 transition-colors"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="agri-label">Soil Type</label>
              <select className="agri-input" value={form.soilType} onChange={set('soilType')}>
                {['Loamy', 'Clay', 'Alluvial', 'Red Soil', 'Black Cotton', 'Sandy'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="agri-label">Season</label>
              <select className="agri-input" value={form.season} onChange={set('season')}>
                {['Kharif', 'Rabi', 'Zaid', 'Year-round'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="agri-label">Location</label>
            <input className="agri-input" value={form.location} onChange={set('location')} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="agri-label">Soil pH</label>
              <input type="number" step="0.1" min="2.5" max="10.5" className="agri-input" value={form.ph} onChange={set('ph')} />
            </div>
            <div>
              <label className="agri-label">N (kg/ha)</label>
              <input type="number" min="0" max="300" className="agri-input" value={form.nitrogen} onChange={set('nitrogen')} />
            </div>
            <div>
              <label className="agri-label">P (kg/ha)</label>
              <input type="number" min="0" max="300" className="agri-input" value={form.phosphorus} onChange={set('phosphorus')} />
            </div>
            <div>
              <label className="agri-label">K (kg/ha)</label>
              <input type="number" min="0" max="350" className="agri-input" value={form.potassium} onChange={set('potassium')} />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="agri-label">Temp (°C)</label>
              <input type="number" step="0.1" className="agri-input" value={form.temperature} onChange={set('temperature')} />
            </div>
            <div>
              <label className="agri-label">Humidity (%)</label>
              <input type="number" min="0" max="100" className="agri-input" value={form.humidity} onChange={set('humidity')} />
            </div>
            <div>
              <label className="agri-label">Rain (mm)</label>
              <input type="number" min="0" max="600" className="agri-input" value={form.rainfall} onChange={set('rainfall')} />
            </div>
          </div>

          <button type="submit" disabled={loading} className="agri-btn-primary w-full py-3.5">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            {loading ? 'Computing Suitability...' : 'Recommend Top 5 Crops'}
          </button>
        </form>

        <div className="lg:col-span-7 space-y-4">
          {!result ? (
            <div className="agri-card p-10 text-center min-h-[340px] flex flex-col items-center justify-center">
              <Sprout className="w-12 h-12 text-emeraldBrand mb-3" />
              <h3 className="font-display font-bold text-xl text-forest dark:text-white">Awaiting Field Profile</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-sm">Choose a soil preset or enter custom field metrics, then run the recommender to rank the top 5 crops.</p>
            </div>
          ) : (
            <>
              <div className="agri-card p-5">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="font-display font-bold text-base text-forest dark:text-white">Suitability Comparison (%)</h2>
                  <span className="rounded-full bg-forest-50 dark:bg-forest-800 px-3 py-1 text-xs font-semibold text-forest dark:text-limeBrand">
                    Model: {result.modelType}
                  </span>
                </div>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ left: 10, right: 20 }}>
                      <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                      <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11 }} />
                      <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="suitability" name="Suitability %" fill="#16A36A" radius={[0, 10, 10, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                {(result.recommendations || []).map((c, idx) => (
                  <div key={c.crop} className={`agri-card p-5 ${idx === 0 ? 'ring-2 ring-emeraldBrand' : ''}`}>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold uppercase text-emeraldBrand">Rank #{idx + 1}</span>
                        <h3 className="text-xl font-display font-extrabold text-forest dark:text-white">{c.crop}</h3>
                      </div>
                      <span className="rounded-2xl bg-limeBrand/35 text-forest font-display font-extrabold text-sm px-3 py-1">
                        {Number(c.suitabilityPercent).toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-forest-800 mt-3 overflow-hidden">
                      <div className="h-full bg-emeraldBrand rounded-full" style={{ width: `${Math.min(100, c.suitabilityPercent)}%` }} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-300">
                      <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-emeraldBrand" /> {c.growingPeriod || '90-120 days'}</span>
                      <span className="inline-flex items-center gap-1"><Droplets className="w-3.5 h-3.5 text-sky-500" /> {c.waterRequirement || 'Moderate'}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{c.soilCompatibility || c.recommendation}</p>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* History */}
      <div className="agri-card p-6">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Recommendation History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100 dark:border-white/10">
                <th className="pb-2.5 pr-4">Date</th>
                <th className="pb-2.5 pr-4">Top Crop</th>
                <th className="pb-2.5 pr-4">Suitability</th>
                <th className="pb-2.5 pr-4">Season / Soil</th>
                <th className="pb-2.5">NPK / pH</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="py-2.5 pr-4 text-xs text-slate-500">{new Date(h.createdAt).toLocaleDateString()}</td>
                  <td className="py-2.5 pr-4 font-bold text-forest dark:text-white">{h.topCrop}</td>
                  <td className="py-2.5 pr-4">{Number(h.topSuitability).toFixed(1)}%</td>
                  <td className="py-2.5 pr-4 text-xs">{h.season} • {h.soilType}</td>
                  <td className="py-2.5 text-xs font-mono">{h.nitrogen}/{h.phosphorus}/{h.potassium} • pH {h.ph}</td>
                </tr>
              ))}
              {history.length === 0 && <tr><td colSpan="5" className="py-5 text-center text-slate-400">No recommendations yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
