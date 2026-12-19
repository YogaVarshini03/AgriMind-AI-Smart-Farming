import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Loader2, Lock, Mail, Sparkles } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const { login, toast } = useApp();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password) {
      setError('Please enter your email/phone and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(identifier.trim(), password, remember);
      navigate(user?.role === 'ADMIN' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
      toast(err.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, pw = 'Demo@1234') => {
    setIdentifier(email);
    setPassword(pw);
    setError('');
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-canvas dark:bg-forest-950">
      {/* Left Image Panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 text-white overflow-hidden">
        <img src="/images/auth-farm.jpg" alt="Green agricultural rows" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-950/90 via-forest-900/75 to-emeraldBrand/40" />
        <div className="relative">
          <Link to="/"><BrandLogo size="lg" /></Link>
        </div>
        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-limeBrand mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Precision Farming Workspace
          </span>
          <h2 className="text-4xl font-display font-extrabold leading-tight">Welcome back to your smart farm cockpit.</h2>
          <p className="text-emerald-50/85 mt-3 text-sm leading-relaxed">
            Monitor crop health scores, run AI leaf diagnostics, check soil nutrients, and manage irrigation in one place.
          </p>
        </div>
        <p className="relative text-xs text-emerald-100/70">Secure JWT + BCrypt Authentication</p>
      </div>

      {/* Right Form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="lg:hidden mb-8"><Link to="/"><BrandLogo darkText /></Link></div>
          <h1 className="text-3xl font-display font-extrabold text-forest dark:text-white">Sign in to AgriMind</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Enter your email or phone number to continue.</p>

          <form onSubmit={handleSubmit} className="agri-card p-6 sm:p-7 mt-6 space-y-4">
            {error && (
              <div className="rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-500/30 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-200">
                {error}
              </div>
            )}

            <div>
              <label className="agri-label">Email or Phone Number</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  className="agri-input pl-10"
                  placeholder="farmer@agrimind.demo"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  autoComplete="username"
                />
              </div>
            </div>

            <div>
              <label className="agri-label">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPw ? 'text' : 'password'}
                  className="agri-input pl-10 pr-10"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-forest"
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer text-slate-600 dark:text-slate-300">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="rounded accent-emeraldBrand" />
                Remember me
              </label>
              <Link to="/forgot-password" className="font-semibold text-emeraldBrand hover:underline">Forgot password?</Link>
            </div>

            <button type="submit" disabled={loading} className="agri-btn-primary w-full py-3">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? 'Signing in...' : 'Sign In'}
            </button>

            <div className="pt-3 border-t border-slate-100 dark:border-white/10">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">Quick Demo Accounts</p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  ['Farmer', 'farmer@agrimind.demo', 'Demo@1234'],
                  ['Expert', 'expert@agrimind.demo', 'Demo@1234'],
                  ['Admin', 'admin@agrimind.demo', 'Admin@1234'],
                ].map(([label, email, pw]) => (
                  <button
                    key={email}
                    type="button"
                    onClick={() => fillDemo(email, pw)}
                    className="rounded-xl bg-forest-50 dark:bg-forest-800 hover:bg-emeraldBrand/15 text-forest dark:text-limeBrand text-xs font-semibold py-2 transition-colors"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </form>

          <p className="text-center text-sm text-slate-600 dark:text-slate-300 mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-emeraldBrand hover:underline">Create account</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
