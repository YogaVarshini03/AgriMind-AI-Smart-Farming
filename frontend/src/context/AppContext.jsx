import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, clearToken, getToken, setToken } from '../lib/api';
import { translations } from '../lib/i18n';
import { AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [dark, setDark] = useState(() => localStorage.getItem('agrimind_theme') === 'dark');
  const [lang, setLang] = useState(() => localStorage.getItem('agrimind_lang') || 'en');
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('agrimind_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState(Boolean(getToken()));
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('agrimind_theme', dark ? 'dark' : 'light');
  }, [dark]);

  useEffect(() => {
    localStorage.setItem('agrimind_lang', lang);
  }, [lang]);

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!getToken()) {
      setAuthLoading(false);
      return null;
    }
    try {
      const profile = await api.getProfile();
      setUser(profile);
      localStorage.setItem('agrimind_user', JSON.stringify(profile));
      if (profile.preferredLanguage && translations[profile.preferredLanguage]) {
        setLang(profile.preferredLanguage);
      }
      return profile;
    } catch {
      clearToken();
      setUser(null);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = useCallback(async (identifier, password, remember = true) => {
    const res = await api.login({ identifier, password });
    setToken(res.token, remember);
    setUser(res.user);
    localStorage.setItem('agrimind_user', JSON.stringify(res.user));
    if (res.user?.preferredLanguage && translations[res.user.preferredLanguage]) {
      setLang(res.user.preferredLanguage);
    }
    toast(`Welcome back, ${res.user?.fullName || 'Farmer'}!`, 'success');
    return res.user;
  }, [toast]);

  const register = useCallback(async (payload) => {
    const res = await api.register(payload);
    setToken(res.token, true);
    setUser(res.user);
    localStorage.setItem('agrimind_user', JSON.stringify(res.user));
    toast('Account created successfully!', 'success');
    return res.user;
  }, [toast]);

  const logout = useCallback(() => {
    clearToken();
    setUser(null);
    toast('Signed out successfully.', 'info');
  }, [toast]);

  const t = useMemo(() => translations[lang] || translations.en, [lang]);

  const value = useMemo(
    () => ({
      dark,
      setDark,
      toggleDark: () => setDark((d) => !d),
      lang,
      setLang,
      t,
      user,
      setUser,
      authLoading,
      login,
      register,
      logout,
      refreshProfile,
      toast,
    }),
    [dark, lang, t, user, authLoading, login, register, logout, refreshProfile, toast]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      {/* Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((item) => {
            const Icon =
              item.type === 'success' ? CheckCircle2 : item.type === 'error' ? AlertTriangle : Info;
            const ring =
              item.type === 'success'
                ? 'border-emeraldBrand/40 bg-emerald-50/95 dark:bg-forest-900/95 text-forest dark:text-emerald-200'
                : item.type === 'error'
                ? 'border-rose-400/40 bg-rose-50/95 dark:bg-rose-950/95 text-rose-800 dark:text-rose-200'
                : 'border-forest/20 bg-white/95 dark:bg-forest-900/95 text-charcoal dark:text-slate-100';
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 18, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className={`pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-card backdrop-blur-md ${ring}`}
              >
                <Icon className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm font-medium leading-snug flex-1">{item.message}</p>
                <button
                  onClick={() => dismissToast(item.id)}
                  className="opacity-60 hover:opacity-100 transition-opacity"
                  aria-label="Dismiss notification"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
