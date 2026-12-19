import React, { useEffect, useState } from 'react';
import { Leaf, Loader2, ShieldAlert, Sparkles, Wheat } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { NoticeBanner, PageHeader } from '../components/UiPrimitives';

export function FertilizerPage() {
  const { toast } = useApp();
  const [form, setForm] = useState({ cropName: 'Rice', nitrogen: 50, phosphorus: 30, potassium: 40, ph: 6.2 });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = () => api.getFertilizerHistory().then((d) => setHistory(Array.isArray(d) ? d : [])).catch(() => {});
  useEffect(() => { loadHistory(); }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.recommendFertilizer({
        cropName: form.cropName,
        nitrogen: Number(form.nitrogen),
        phosphorus: Number(form.phosphorus),
        potassium: Number(form.potassium),
        ph: Number(form.ph),
      });
      setResult(res);
      toast('Fertilizer category guidance ready!', 'success');
      loadHistory();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fertilizer Assistant"
        subtitle="Identify nutrient deficiencies, recommended fertilizer categories, organic alternatives, and application timing."
      />

      <NoticeBanner tone="warning">
        AgriMind intentionally provides <b>fertilizer categories and safety guidance</b> — never unsupported exact chemical dosages. Follow label instructions and soil-test lab prescriptions.
      </NoticeBanner>

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-5 agri-card p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white flex items-center gap-2">
            <Wheat className="w-5 h-5 text-emeraldBrand" /> Crop & Soil Nutrients
          </h2>
          <div>
            <label className="agri-label">Crop Name</label>
            <input className="agri-input" value={form.cropName} onChange={set('cropName')} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="agri-label">Nitrogen (N)</label><input type="number" className="agri-input" value={form.nitrogen} onChange={set('nitrogen')} /></div>
            <div><label className="agri-label">Phosphorus (P)</label><input type="number" className="agri-input" value={form.phosphorus} onChange={set('phosphorus')} /></div>
            <div><label className="agri-label">Potassium (K)</label><input type="number" className="agri-input" value={form.potassium} onChange={set('potassium')} /></div>
            <div><label className="agri-label">Soil pH</label><input type="number" step="0.1" className="agri-input" value={form.ph} onChange={set('ph')} /></div>
          </div>
          <button disabled={loading} className="agri-btn-primary w-full py-3.5">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            Get Nutrient Guidance
          </button>
        </form>

        <div className="lg:col-span-7 agri-card p-6 space-y-4">
          {!result ? (
            <div className="min-h-[260px] flex flex-col items-center justify-center text-center text-slate-500">
              <Leaf className="w-11 h-11 text-emeraldBrand mb-3" />
              <p className="font-semibold">Submit your NPK & pH values to see nutrient categories and organic options.</p>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 p-4">
                <h3 className="font-display font-bold text-sm text-amber-800 dark:text-amber-300 mb-2">Detected Deficiencies</h3>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {(result.deficiencies || ['Balanced']).map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl bg-forest-50 dark:bg-forest-800 p-4">
                <h3 className="font-display font-bold text-sm text-forest dark:text-limeBrand mb-2">Recommended Categories</h3>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {(result.recommendedCategories || []).map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                <h3 className="font-display font-bold text-sm text-emerald-800 dark:text-emerald-300 mb-2">Organic Alternatives</h3>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {(result.organicAlternatives || []).map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </div>
              <div className="rounded-2xl bg-slate-50 dark:bg-forest-950/60 p-4">
                <h3 className="font-display font-bold text-sm text-forest dark:text-white mb-2 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-500" /> Timing & Safety
                </h3>
                <ul className="text-xs space-y-1 list-disc list-inside">
                  {(result.applicationTiming || []).map((d, i) => <li key={i}>{d}</li>)}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="agri-card p-6">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Guidance History</h2>
        <div className="space-y-2.5">
          {history.map((h) => (
            <div key={h.id} className="rounded-2xl bg-canvas dark:bg-forest-950/60 p-4 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="font-bold text-sm text-forest dark:text-white">{h.cropName} (NPK: {h.nitrogen}/{h.phosphorus}/{h.potassium}, pH {h.ph})</p>
                <p className="text-slate-600 dark:text-slate-300 mt-1">Deficiencies: {h.deficiencies || 'None'} • Categories: {h.recommendedCategories}</p>
              </div>
              <span className="text-slate-400 shrink-0">{new Date(h.createdAt).toLocaleDateString()}</span>
            </div>
          ))}
          {history.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No fertilizer queries yet.</p>}
        </div>
      </div>
    </div>
  );
}
