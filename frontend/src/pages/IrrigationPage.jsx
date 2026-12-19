import React, { useEffect, useState } from 'react';
import { CheckCircle2, Droplets, Loader2, Plus, Trash2, Waves } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { NoticeBanner, PageHeader, StatCard } from '../components/UiPrimitives';

export function IrrigationPage() {
  const { toast } = useApp();
  const [records, setRecords] = useState([]);
  const [farms, setFarms] = useState([]);
  const [form, setForm] = useState({
    farmId: '',
    cropName: 'Rice',
    irrigationMethod: 'Drip',
    soilMoisturePercent: 42,
    waterLiters: 1200,
    durationMinutes: 45,
    scheduledDate: new Date().toISOString().slice(0, 10),
    notes: '',
    isSimulatedSensor: true,
  });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const [r, f] = await Promise.all([api.getIrrigation(), api.getFarms()]);
      setRecords(Array.isArray(r) ? r : []);
      setFarms(Array.isArray(f) ? f : []);
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const addRecord = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.createIrrigation({
        ...form,
        farmId: form.farmId ? Number(form.farmId) : null,
        soilMoisturePercent: Number(form.soilMoisturePercent),
        waterLiters: Number(form.waterLiters),
        durationMinutes: Number(form.durationMinutes),
        isSimulatedSensor: Boolean(form.isSimulatedSensor),
      });
      toast('Irrigation schedule saved!', 'success');
      setForm((f) => ({ ...f, notes: '' }));
      load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (r) => {
    const next = r.status === 'COMPLETED' ? 'SCHEDULED' : 'COMPLETED';
    await api.updateIrrigationStatus(r.id, next);
    toast(`Marked as ${next}`, 'success');
    load();
  };

  const remove = async (id) => {
    await api.deleteIrrigation(id);
    toast('Record deleted', 'info');
    load();
  };

  const totalWater = records.reduce((s, r) => s + (Number(r.waterLiters) || 0), 0);
  const avgMoisture = records.length
    ? Math.round(records.reduce((s, r) => s + (Number(r.soilMoisturePercent) || 0), 0) / records.length)
    : 46;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Irrigation System"
        subtitle="Soil moisture tracking, crop-based water estimation, scheduling, and water-usage analytics."
        badge="Simulated Sensor Mode"
      />

      <NoticeBanner>
        IoT hardware is not connected in this environment, so moisture readings run in <b>Simulated Sensor Mode</b>. Switch seamlessly once MQTT/ESP32 field probes are integrated.
      </NoticeBanner>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard icon={Droplets} label="Avg Soil Moisture" value={`${avgMoisture}%`} sub="Simulated field average" tone="sky" />
        <StatCard icon={Waves} label="Total Water Logged" value={`${totalWater.toLocaleString()} L`} sub={`${records.length} scheduled cycles`} tone="emerald" />
        <StatCard icon={CheckCircle2} label="Completed Cycles" value={records.filter((r) => r.status === 'COMPLETED').length} sub="Watering logs verified" tone="forest" />
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={addRecord} className="lg:col-span-5 agri-card p-6 space-y-3.5">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white flex items-center gap-2">
            <Plus className="w-5 h-5 text-emeraldBrand" /> Schedule Irrigation
          </h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="agri-label">Farm</label>
              <select className="agri-input" value={form.farmId} onChange={set('farmId')}>
                <option value="">General Field</option>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div>
              <label className="agri-label">Crop</label>
              <input className="agri-input" value={form.cropName} onChange={set('cropName')} required />
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="agri-label">Method</label>
              <select className="agri-input" value={form.irrigationMethod} onChange={set('irrigationMethod')}>
                {['Drip', 'Sprinkler', 'Furrow', 'Flood', 'Micro-Mist'].map((m) => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="agri-label">Date</label>
              <input type="date" className="agri-input" value={form.scheduledDate} onChange={set('scheduledDate')} required />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="agri-label">Moisture %</label><input type="number" min="0" max="100" className="agri-input" value={form.soilMoisturePercent} onChange={set('soilMoisturePercent')} /></div>
            <div><label className="agri-label">Liters</label><input type="number" min="1" className="agri-input" value={form.waterLiters} onChange={set('waterLiters')} /></div>
            <div><label className="agri-label">Minutes</label><input type="number" min="1" className="agri-input" value={form.durationMinutes} onChange={set('durationMinutes')} /></div>
          </div>
          <div>
            <label className="agri-label">Notes</label>
            <input className="agri-input" value={form.notes} onChange={set('notes')} placeholder="Early morning zone A" />
          </div>
          <button disabled={saving} className="agri-btn-primary w-full py-3">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Schedule
          </button>
        </form>

        <div className="lg:col-span-7 agri-card p-6">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Water Usage Analytics (Liters)</h2>
          <div className="h-72">
            {records.length === 0 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No irrigation records yet.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={records.slice(0, 8).reverse()}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.18} />
                  <XAxis dataKey="scheduledDate" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="waterLiters" name="Water (L)" fill="#0284C7" radius={[10, 10, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="agri-card p-6">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Irrigation History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100 dark:border-white/10">
                <th className="pb-2.5 pr-4">Date</th>
                <th className="pb-2.5 pr-4">Farm / Crop</th>
                <th className="pb-2.5 pr-4">Method</th>
                <th className="pb-2.5 pr-4">Moisture / Water</th>
                <th className="pb-2.5 pr-4">Status</th>
                <th className="pb-2.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {records.map((r) => (
                <tr key={r.id}>
                  <td className="py-3 pr-4 text-xs text-slate-500">{r.scheduledDate}</td>
                  <td className="py-3 pr-4 font-semibold">{r.farmName} • {r.cropName}</td>
                  <td className="py-3 pr-4">{r.irrigationMethod}</td>
                  <td className="py-3 pr-4 text-xs">{r.soilMoisturePercent}% • {r.waterLiters} L ({r.durationMinutes} min)</td>
                  <td className="py-3 pr-4">
                    <button onClick={() => toggleStatus(r)} className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${r.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                      {r.status}
                    </button>
                  </td>
                  <td className="py-3">
                    <button onClick={() => remove(r.id)} className="text-rose-500 hover:text-rose-700" aria-label="Delete record">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
