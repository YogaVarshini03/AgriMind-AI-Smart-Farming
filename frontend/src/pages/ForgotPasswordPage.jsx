import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';

export function ForgotPasswordPage() {
  const { toast } = useApp();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const sendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.forgotPassword(email.trim());
      if (res?.demoOtp) setDemoOtp(res.demoOtp);
      toast('OTP generated. Check your inbox (or demo notice below).', 'success');
      setStep(2);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.verifyOtp(email.trim(), otp.trim());
      toast('OTP verified!', 'success');
      setStep(3);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const reset = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.resetPassword({ email: email.trim(), otp: otp.trim(), newPassword });
      toast('Password reset successfully!', 'success');
      setStep(4);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-canvas dark:bg-forest-950 p-6">
      <div className="w-full max-w-md">
        <div className="mb-6 flex justify-center"><Link to="/"><BrandLogo darkText /></Link></div>
        <div className="agri-card p-7">
          {step === 1 && (
            <form onSubmit={sendOtp} className="space-y-4">
              <h1 className="text-2xl font-display font-extrabold text-forest dark:text-white">Reset Password</h1>
              <p className="text-sm text-slate-500">Enter your registered email to receive a 6-digit verification OTP.</p>
              <div>
                <label className="agri-label">Email Address</label>
                <input type="email" className="agri-input" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="farmer@agrimind.demo" />
              </div>
              <button disabled={loading} className="agri-btn-primary w-full py-3">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Send OTP
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={verify} className="space-y-4">
              <h1 className="text-2xl font-display font-extrabold text-forest dark:text-white">Verify OTP</h1>
              <p className="text-sm text-slate-500">Enter the OTP sent for <b>{email}</b>.</p>
              {demoOtp && (
                <div className="rounded-2xl bg-limeBrand/25 border border-emeraldBrand/25 px-4 py-2 text-xs font-semibold text-forest dark:text-limeBrand">
                  Demo Mode OTP: <span className="font-mono text-sm">{demoOtp}</span>
                </div>
              )}
              <input className="agri-input text-center text-lg tracking-widest font-mono" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" required />
              <button disabled={loading} className="agri-btn-primary w-full py-3">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Verify Code
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={reset} className="space-y-4">
              <h1 className="text-2xl font-display font-extrabold text-forest dark:text-white">Set New Password</h1>
              <div>
                <label className="agri-label">New Password</label>
                <input type="password" className="agri-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} required placeholder="Min. 6 characters" />
              </div>
              <button disabled={loading} className="agri-btn-primary w-full py-3">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Update Password
              </button>
            </form>
          )}

          {step === 4 && (
            <div className="text-center py-4">
              <CheckCircle2 className="w-12 h-12 text-emeraldBrand mx-auto mb-3" />
              <h2 className="text-2xl font-display font-extrabold text-forest dark:text-white">Password Updated!</h2>
              <p className="text-sm text-slate-500 mt-2">You can now sign in with your new password.</p>
              <Link to="/login" className="agri-btn-primary w-full mt-6 py-3">Return to Sign In</Link>
            </div>
          )}

          {step < 4 && (
            <Link to="/login" className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-forest">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
