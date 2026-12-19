import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FlaskConical, Loader2, Sparkles } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { PageHeader, ScoreRing } from '../components/UiPrimitives';

export function SoilAnalysisPage() {
  const { toast } = useApp();
  const [form, setForm] = useState({
    cropTarget: 'Rice',
    soilType: 'Alluvial',
    ph: 6.4,
    nitrogen: 68,
    phosphorus: 38,
    potassium: 44,
    moisturePercent: 48,
    organicCarbon: 0.72,
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = () => api.getSoilHistory().then((d) => setHistory(Array.isArray(d) ? d : [])).catch(() => {});
  useEffect(() => { loadHistory(); }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.analyzeSoil({
        ...form,
        ph: Number(form.ph),
        nitrogen: Number(form.nitrogen),
        phosphorus: Number(form.phosphorus),
        potassium: Number(form.potassium),
        moisturePercent: Number(form.moisturePercent),
        organicCarbon: Number(form.organicCarbon),
      });
      setResult(res);
      toast('Soil health analysis complete!', 'success');
      loadHistory();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Nitrogen (N)', value: Number(form.nitrogen) },
    { name: 'Phosphorus (P)', value: Number(form.phosphorus) },
    { name: 'Potassium (K)', value: Number(form.potassium) },
    { name: 'Moisture %', value: Number(form.moisturePercent) },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Soil Health Analysis"
        subtitle="Measure pH, NPK nutrients, moisture, and organic carbon to detect deficiencies and improve soil fertility."
      />

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 agri-card p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-emeraldBrand" /> Enter Soil Test Values
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="agri-label">Target Crop</label>
              <input className="agri-input" value={form.cropTarget} onChange={set('cropTarget')} required />
            </div>
            <div>
              <label className="agri-label">Soil Type</label>
              <select className="agri-input" value={form.soilType} onChange={set('soilType')}>
                {['Alluvial', 'Loamy', 'Clay', 'Red Soil', 'Black Cotton', 'Sandy'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="agri-label">Soil pH</label><input type="number" step="0.1" className="agri-input" value={form.ph} onChange={set('ph')} /></div>
            <div><label className="agri-label">Organic Carbon (%)</label><input type="number" step="0.01" className="agri-input" value={form.organicCarbon} onChange={set('organicCarbon')} /></div>
            <div><label className="agri-label">Nitrogen (N)</label><input type="number" className="agri-input" value={form.nitrogen} onChange={set('nitrogen')} /></div>
            <div><label className="agri-label">Phosphorus (P)</label><input type="number" className="agri-input" value={form.phosphorus} onChange={set('phosphorus')} /></div>
            <div><label className="agri-label">Potassium (K)</label><input type="number" className="agri-input" value={form.potassium} onChange={set('potassium')} /></div>
            <div><label className="agri-label">Moisture (%)</label><input type="number" className="agri-input" value={form.moisturePercent} onChange={set('moisturePercent')} /></div>
          </div>
          <button disabled={loading} className="agri-btn-primary w-full py-3.5">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Analyze Soil Health
          </button>
        </form>

        <div className="lg:col-span-7 space-y-6">
          <div className="agri-card p-6 grid sm:grid-cols-3 gap-6 items-center">
            <div className="flex justify-center">
              <ScoreRing score={result?.soilHealthScore ?? (history[0]?.healthScore || 78)} label="Soil Health Score" size={130} />
            </div>
            <div className="sm:col-span-2 h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#16A36A" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {result && (
            <div className="agri-card p-6 grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 p-4">
                <h3 className="font-display font-bold text-sm text-amber-800 dark:text-amber-300 mb-2">Deficiency Indicators</h3>
                <ul className="text-xs space-y-1 list-disc list-inside text-slate-700 dark:text-slate-200">
                  {(result.deficiencies || ['Balanced profile']).map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                <h3 className="font-display font-bold text-sm text-forest dark:text-limeBrand mb-2">Improvement Suggestions</h3>
                <ul className="text-xs space-y-1 list-disc list-inside text-slate-700 dark:text-slate-200">
                  {(result.soilImprovements || result.recommendedCategories || []).map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="agri-card p-6">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Soil Test History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100 dark:border-white/10">
                <th className="pb-2.5 pr-4">Date</th>
                <th className="pb-2.5 pr-4">Crop / Soil</th>
                <th className="pb-2.5 pr-4">Score</th>
                <th className="pb-2.5 pr-4">NPK / pH</th>
                <th className="pb-2.5">Deficiencies</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {history.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 pr-4 text-xs text-slate-500">{new Date(s.createdAt).toLocaleDateString()}</td>
                  <td className="py-2.5 pr-4 font-semibold">{s.cropTarget} • {s.soilType}</td>
                  <td className="py-2.5 pr-4 font-bold text-emeraldBrand">{Math.round(s.healthScore)}/100</td>
                  <td className="py-2.5 pr-4 text-xs font-mono">{s.nitrogen}/{s.phosphorus}/{s.potassium} • pH {s.ph}</td>
                  <td className="py-2.5 text-xs">{s.deficiencies}</td>
                </tr>
              ))}
              {history.length === 0 && <tr><td colSpan="5" className="py-5 text-center text-slate-400">No soil analyses yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
