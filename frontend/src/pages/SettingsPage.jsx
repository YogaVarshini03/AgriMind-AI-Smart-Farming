import React, { useState } from 'react';
import { Loader2, Moon, Save, Sun } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/UiPrimitives';

export function SettingsPage() {
  const { user, setUser, dark, toggleDark, lang, setLang, toast } = useApp();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    state: user?.state || '',
    district: user?.district || '',
    village: user?.village || '',
    preferredLanguage: user?.preferredLanguage || lang,
    farmingExperienceYears: user?.farmingExperienceYears ?? 0,
    landSizeAcres: user?.landSizeAcres ?? 0,
    primaryCrop: user?.primaryCrop || '',
  });
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateProfile({
        ...form,
        farmingExperienceYears: Number(form.farmingExperienceYears) || 0,
        landSizeAcres: Number(form.landSizeAcres) || 0,
      });
      setUser(updated);
      localStorage.setItem('agrimind_user', JSON.stringify(updated));
      setLang(form.preferredLanguage);
      toast('Profile & preferences saved!', 'success');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title="Settings & Preferences" subtitle="Manage your farmer profile, language preference, and display theme." />

      <form onSubmit={handleSave} className="agri-card p-6 space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="agri-label">Full Name</label><input className="agri-input" value={form.fullName} onChange={set('fullName')} required /></div>
          <div><label className="agri-label">Phone</label><input className="agri-input" value={form.phone} onChange={set('phone')} /></div>
          <div><label className="agri-label">State</label><input className="agri-input" value={form.state} onChange={set('state')} /></div>
          <div><label className="agri-label">District</label><input className="agri-input" value={form.district} onChange={set('district')} /></div>
          <div><label className="agri-label">Village</label><input className="agri-input" value={form.village} onChange={set('village')} /></div>
          <div><label className="agri-label">Primary Crop</label><input className="agri-input" value={form.primaryCrop} onChange={set('primaryCrop')} /></div>
          <div><label className="agri-label">Experience (Years)</label><input type="number" className="agri-input" value={form.farmingExperienceYears} onChange={set('farmingExperienceYears')} /></div>
          <div><label className="agri-label">Land Size (Acres)</label><input type="number" step="0.1" className="agri-input" value={form.landSizeAcres} onChange={set('landSizeAcres')} /></div>
        </div>
        <div>
          <label className="agri-label">Preferred Language</label>
          <select className="agri-input max-w-xs" value={form.preferredLanguage} onChange={set('preferredLanguage')}>
            <option value="en">English</option>
            <option value="ta">தமிழ் (Tamil)</option>
            <option value="hi">हिन्दी (Hindi)</option>
          </select>
        </div>
        <button disabled={saving} className="agri-btn-primary">
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Profile
        </button>
      </form>

      <div className="agri-card p-6 flex items-center justify-between">
        <div>
          <h3 className="font-display font-bold text-forest dark:text-white">Appearance</h3>
          <p className="text-xs text-slate-500">Switch between crisp Light mode and Deep Forest Dark mode.</p>
        </div>
        <button onClick={toggleDark} className="agri-btn-ghost">
          {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {dark ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>
    </div>
  );
}
