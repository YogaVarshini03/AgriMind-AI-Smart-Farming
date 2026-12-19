import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export function RegisterPage() {
  const { register, toast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    state: 'Tamil Nadu',
    district: '',
    village: '',
    preferredLanguage: 'en',
    farmingExperienceYears: 3,
    landSizeAcres: 5,
    primaryCrop: 'Rice',
    role: 'FARMER',
  });
  const [terms, setTerms] = useState(false);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const pwStrength = useMemo(() => {
    const p = form.password;
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[A-Z]/.test(p) && /[a-z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  }, [form.password]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Full name, email, and phone number are required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (!terms) {
      setError('Please accept the Terms and Conditions.');
      return;
    }
    setLoading(true);
    try {
      const user = await register({
        ...form,
        farmingExperienceYears: Number(form.farmingExperienceYears) || 0,
        landSizeAcres: Number(form.landSizeAcres) || 0,
      });
      setSuccess(true);
      setTimeout(() => navigate(user?.role === 'ADMIN' ? '/admin' : '/dashboard'), 1200);
    } catch (err) {
      setError(err.message || 'Registration failed.');
      toast(err.message || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-canvas dark:bg-forest-950 p-6">
        <div className="agri-card max-w-md w-full p-8 text-center">
          <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emeraldBrand flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-display font-extrabold text-forest dark:text-white">Registration Complete!</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">Redirecting you to your AgriMind dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas dark:bg-forest-950 py-10 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Link to="/"><BrandLogo darkText /></Link>
          <Link to="/login" className="text-sm font-semibold text-emeraldBrand hover:underline">Already have an account? Sign in</Link>
        </div>

        <div className="agri-card p-6 sm:p-9">
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-forest dark:text-white">Create Your AgriMind Account</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Join the precision agriculture platform for smart crop diagnostics and farm management.</p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            {error && (
              <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/30 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="agri-label">Full Name *</label>
                <input className="agri-input" value={form.fullName} onChange={set('fullName')} placeholder="e.g. Karthik Sundaram" required />
              </div>
              <div>
                <label className="agri-label">Email Address *</label>
                <input type="email" className="agri-input" value={form.email} onChange={set('email')} placeholder="you@example.com" required />
              </div>
              <div>
                <label className="agri-label">Phone Number *</label>
                <input className="agri-input" value={form.phone} onChange={set('phone')} placeholder="+91 9876543210" required />
              </div>
              <div>
                <label className="agri-label">User Role</label>
                <select className="agri-input" value={form.role} onChange={set('role')}>
                  <option value="FARMER">Farmer</option>
                  <option value="EXPERT">Agricultural Expert</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="agri-label">Password *</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} className="agri-input pr-10" value={form.password} onChange={set('password')} placeholder="Min. 6 characters" required />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {form.password && (
                  <div className="flex gap-1 mt-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className={`h-1.5 flex-1 rounded-full ${
                          i <= pwStrength
                            ? pwStrength >= 4 ? 'bg-emeraldBrand' : pwStrength >= 3 ? 'bg-amber-500' : 'bg-rose-500'
                            : 'bg-slate-200 dark:bg-forest-800'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="agri-label">Confirm Password *</label>
                <input type="password" className="agri-input" value={form.confirmPassword} onChange={set('confirmPassword')} placeholder="Re-enter password" required />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="agri-label">State</label>
                <input className="agri-input" value={form.state} onChange={set('state')} placeholder="Tamil Nadu" />
              </div>
              <div>
                <label className="agri-label">District</label>
                <input className="agri-input" value={form.district} onChange={set('district')} placeholder="Thanjavur" />
              </div>
              <div>
                <label className="agri-label">Village</label>
                <input className="agri-input" value={form.village} onChange={set('village')} placeholder="Pattukkottai" />
              </div>
            </div>

            <div className="grid sm:grid-cols-4 gap-4">
              <div>
                <label className="agri-label">Language</label>
                <select className="agri-input" value={form.preferredLanguage} onChange={set('preferredLanguage')}>
                  <option value="en">English</option>
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                </select>
              </div>
              <div>
                <label className="agri-label">Experience (Yrs)</label>
                <input type="number" min="0" className="agri-input" value={form.farmingExperienceYears} onChange={set('farmingExperienceYears')} />
              </div>
              <div>
                <label className="agri-label">Land Size (Acres)</label>
                <input type="number" step="0.1" min="0" className="agri-input" value={form.landSizeAcres} onChange={set('landSizeAcres')} />
              </div>
              <div>
                <label className="agri-label">Primary Crop</label>
                <input className="agri-input" value={form.primaryCrop} onChange={set('primaryCrop')} placeholder="Rice" />
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 rounded accent-emeraldBrand" />
              I agree to the AgriMind Terms of Service and acknowledge that AI crop advisories should be cross-checked with certified agricultural experts for critical interventions.
            </label>

            <button type="submit" disabled={loading} className="agri-btn-primary w-full py-3.5 text-base">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
