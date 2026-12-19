import React, { useEffect, useState } from 'react';
import { CalendarCheck2, CheckSquare, Plus, Sprout, Trash2, Tractor } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/UiPrimitives';

export function FarmsPage() {
  const { toast } = useApp();
  const [farms, setFarms] = useState([]);
  const [crops, setCrops] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [farmForm, setFarmForm] = useState({ name: '', location: '', state: 'Tamil Nadu', district: '', areaAcres: 3, soilType: 'Loamy', irrigationMethod: 'Drip' });
  const [cropForm, setCropForm] = useState({ farmId: '', cropName: '', variety: '', sowingDate: new Date().toISOString().slice(0, 10), expectedHarvestDate: '', areaAcres: 2, healthScore: 88 });
  const [taskForm, setTaskForm] = useState({ farmId: '', title: '', category: 'IRRIGATION', dueDate: new Date().toISOString().slice(0, 10), priority: 'MEDIUM' });

  const load = async () => {
    try {
      const [f, c, t] = await Promise.all([api.getFarms(), api.getCrops(), api.getTasks()]);
      setFarms(Array.isArray(f) ? f : []);
      setCrops(Array.isArray(c) ? c : []);
      setTasks(Array.isArray(t) ? t : []);
      if (f?.length && !cropForm.farmId) setCropForm((prev) => ({ ...prev, farmId: String(f[0].id) }));
    } catch {}
  };

  useEffect(() => { load(); }, []);

  const addFarm = async (e) => {
    e.preventDefault();
    try {
      await api.createFarm({ ...farmForm, areaAcres: Number(farmForm.areaAcres) });
      setFarmForm({ name: '', location: '', state: 'Tamil Nadu', district: '', areaAcres: 3, soilType: 'Loamy', irrigationMethod: 'Drip' });
      toast('Farm added!', 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  const addCrop = async (e) => {
    e.preventDefault();
    if (!cropForm.farmId) return toast('Add or select a farm first.', 'error');
    try {
      await api.createCrop({
        ...cropForm,
        farmId: Number(cropForm.farmId),
        areaAcres: Number(cropForm.areaAcres),
        healthScore: Number(cropForm.healthScore),
        expectedHarvestDate: cropForm.expectedHarvestDate || null,
      });
      setCropForm((p) => ({ ...p, cropName: '', variety: '' }));
      toast('Crop added to farm!', 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  const addTask = async (e) => {
    e.preventDefault();
    try {
      await api.createTask({ ...taskForm, farmId: taskForm.farmId ? Number(taskForm.farmId) : null });
      setTaskForm((p) => ({ ...p, title: '' }));
      toast('Task reminder created!', 'success');
      load();
    } catch (err) { toast(err.message, 'error'); }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Farm Management" subtitle="Manage multiple farms, active crop cycles, sowing/harvest dates, and farming task reminders." />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Add Farm */}
        <form onSubmit={addFarm} className="agri-card p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-forest dark:text-white flex items-center gap-2">
            <Tractor className="w-4 h-4 text-emeraldBrand" /> Add Farm
          </h2>
          <input className="agri-input" placeholder="Farm name (e.g. Green Valley Plot)" value={farmForm.name} onChange={(e) => setFarmForm({ ...farmForm, name: e.target.value })} required />
          <input className="agri-input" placeholder="Location / Village" value={farmForm.location} onChange={(e) => setFarmForm({ ...farmForm, location: e.target.value })} required />
          <div className="grid grid-cols-2 gap-2">
            <input type="number" step="0.1" className="agri-input" placeholder="Acres" value={farmForm.areaAcres} onChange={(e) => setFarmForm({ ...farmForm, areaAcres: e.target.value })} required />
            <select className="agri-input" value={farmForm.soilType} onChange={(e) => setFarmForm({ ...farmForm, soilType: e.target.value })}>
              {['Loamy', 'Alluvial', 'Clay', 'Red Soil', 'Sandy'].map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button className="agri-btn-primary w-full text-xs py-2.5"><Plus className="w-4 h-4" /> Save Farm</button>
        </form>

        {/* Add Crop */}
        <form onSubmit={addCrop} className="agri-card p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-forest dark:text-white flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emeraldBrand" /> Add Crop Cycle
          </h2>
          <select className="agri-input" value={cropForm.farmId} onChange={(e) => setCropForm({ ...cropForm, farmId: e.target.value })} required>
            <option value="">Select Farm</option>
            {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input className="agri-input" placeholder="Crop (e.g. Rice)" value={cropForm.cropName} onChange={(e) => setCropForm({ ...cropForm, cropName: e.target.value })} required />
            <input className="agri-input" placeholder="Variety" value={cropForm.variety} onChange={(e) => setCropForm({ ...cropForm, variety: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" className="agri-input" value={cropForm.sowingDate} onChange={(e) => setCropForm({ ...cropForm, sowingDate: e.target.value })} />
            <input type="date" className="agri-input" value={cropForm.expectedHarvestDate} onChange={(e) => setCropForm({ ...cropForm, expectedHarvestDate: e.target.value })} />
          </div>
          <button className="agri-btn-primary w-full text-xs py-2.5"><Plus className="w-4 h-4" /> Add Crop</button>
        </form>

        {/* Add Task */}
        <form onSubmit={addTask} className="agri-card p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-forest dark:text-white flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-emeraldBrand" /> Add Task Reminder
          </h2>
          <input className="agri-input" placeholder="Task title (e.g. Apply neem spray)" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} required />
          <div className="grid grid-cols-2 gap-2">
            <select className="agri-input" value={taskForm.category} onChange={(e) => setTaskForm({ ...taskForm, category: e.target.value })}>
              {['IRRIGATION', 'FERTILIZER', 'SPRAYING', 'HARVEST', 'INSPECTION'].map((c) => <option key={c}>{c}</option>)}
            </select>
            <input type="date" className="agri-input" value={taskForm.dueDate} onChange={(e) => setTaskForm({ ...taskForm, dueDate: e.target.value })} required />
          </div>
          <select className="agri-input" value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}>
            {['LOW', 'MEDIUM', 'HIGH'].map((p) => <option key={p}>{p}</option>)}
          </select>
          <button className="agri-btn-primary w-full text-xs py-2.5"><Plus className="w-4 h-4" /> Add Reminder</button>
        </form>
      </div>

      {/* Farms Grid */}
      <div className="agri-card p-6">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Your Farms ({farms.length})</h2>
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {farms.map((f) => (
            <div key={f.id} className="rounded-2xl bg-canvas dark:bg-forest-950/60 p-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-forest dark:text-white">{f.name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{f.location} • {f.areaAcres} acres</p>
                <p className="text-xs text-emeraldBrand font-semibold mt-1.5">{f.soilType || 'Loamy'} • {f.irrigationMethod || 'Drip'} • {f.cropCount} crops</p>
              </div>
              <button onClick={async () => { await api.deleteFarm(f.id); load(); }} className="text-rose-500 hover:text-rose-700" aria-label="Delete farm">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Crops & Tasks */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="agri-card p-6">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Active Crops ({crops.length})</h2>
          <div className="space-y-2.5">
            {crops.map((c) => (
              <div key={c.id} className="rounded-2xl bg-canvas dark:bg-forest-950/60 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-sm text-forest dark:text-white">{c.cropName} {c.variety ? `(${c.variety})` : ''}</p>
                  <p className="text-xs text-slate-500">{c.farmName} • Sown: {c.sowingDate || '-'} • Health: {c.healthScore}%</p>
                </div>
                <button onClick={async () => { await api.deleteCrop(c.id); load(); }} className="text-rose-500 hover:text-rose-700">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="agri-card p-6">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white mb-4">Task Calendar & Reminders ({tasks.length})</h2>
          <div className="space-y-2.5">
            {tasks.map((t) => (
              <div key={t.id} className="rounded-2xl bg-canvas dark:bg-forest-950/60 p-3.5 flex items-center justify-between gap-3">
                <button onClick={async () => { await api.toggleTask(t.id); load(); }} className="flex items-start gap-2.5 text-left">
                  <CheckSquare className={`w-4 h-4 mt-0.5 shrink-0 ${t.status === 'COMPLETED' ? 'text-emeraldBrand' : 'text-slate-400'}`} />
                  <div>
                    <p className={`font-bold text-sm ${t.status === 'COMPLETED' ? 'line-through text-slate-400' : 'text-forest dark:text-white'}`}>{t.title}</p>
                    <p className="text-xs text-slate-500">{t.category} • Due {t.dueDate} • {t.priority}</p>
                  </div>
                </button>
                <button onClick={async () => { await api.deleteTask(t.id); load(); }} className="text-rose-500 hover:text-rose-700">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
