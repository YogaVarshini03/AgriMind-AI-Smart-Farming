import React, { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity, Bell, CheckCheck, CloudSun, Droplets, FileText, FlaskConical,
  Globe, HelpCircle, LayoutDashboard, LogOut, Menu, Moon, ScanLine,
  Settings, Shield, Sprout, Sun, TrendingUp, Tractor, Wheat, X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';
import { api } from '../lib/api';

export function DashboardLayout() {
  const { user, logout, dark, toggleDark, lang, setLang, t } = useApp();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState({ unreadCount: 0, items: [] });

  const loadNotifs = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data);
    } catch {
      // silent
    }
  };

  useEffect(() => {
    loadNotifs();
  }, []);

  const markRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      loadNotifs();
    } catch {}
  };

  const markAll = async () => {
    try {
      await api.markAllNotificationsRead();
      loadNotifs();
    } catch {}
  };

  const navItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: t.sidebar.dashboard, end: true },
    { to: '/dashboard/crop-health', icon: Activity, label: t.sidebar.cropHealth },
    { to: '/dashboard/disease-detection', icon: ScanLine, label: t.sidebar.disease },
    { to: '/dashboard/soil', icon: FlaskConical, label: t.sidebar.soil },
    { to: '/dashboard/weather', icon: CloudSun, label: t.sidebar.weather },
    { to: '/dashboard/irrigation', icon: Droplets, label: t.sidebar.irrigation },
    { to: '/dashboard/crop-recommendation', icon: Sprout, label: t.sidebar.cropRec },
    { to: '/dashboard/fertilizer', icon: Wheat, label: t.sidebar.fertilizer },
    { to: '/dashboard/farms', icon: Tractor, label: t.sidebar.farms },
    { to: '/dashboard/market', icon: TrendingUp, label: t.sidebar.market },
    { to: '/dashboard/reports', icon: FileText, label: t.sidebar.reports },
    { to: '/dashboard/settings', icon: Settings, label: t.sidebar.settings },
    { to: '/dashboard/help', icon: HelpCircle, label: t.sidebar.help },
  ];

  if (user?.role === 'ADMIN') {
    navItems.unshift({ to: '/admin', icon: Shield, label: t.sidebar.admin, end: true });
  }

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-forest text-white">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <NavLink to="/" onClick={() => setSidebarOpen(false)}>
          <BrandLogo />
        </NavLink>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 rounded-lg hover:bg-white/10">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-emeraldBrand text-white shadow-sm'
                  : 'text-emerald-50/80 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <item.icon className="w-4 h-4 shrink-0" />
            <span className="truncate">{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-white/10 shrink-0">
        <div className="rounded-2xl bg-white/10 p-3 mb-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-limeBrand text-forest font-display font-extrabold flex items-center justify-center shrink-0">
              {(user?.fullName || 'F').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold truncate">{user?.fullName || 'Farmer'}</p>
              <p className="text-[11px] text-limeBrand truncate">{user?.role || 'FARMER'}</p>
            </div>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-semibold text-emerald-100/80 hover:bg-rose-500/20 hover:text-rose-200 transition-colors"
        >
          <LogOut className="w-4 h-4" /> {t.sidebar.logout}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-canvas dark:bg-forest-950 text-charcoal dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl">{SidebarContent}</aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/85 dark:bg-forest-900/85 backdrop-blur-xl border-b border-emerald-950/5 dark:border-white/10 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 rounded-xl bg-forest-50 dark:bg-forest-800 flex items-center justify-center text-forest dark:text-white"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 truncate">
                {user?.district ? `${user.district}, ${user.state || ''}` : 'AgriMind Smart Workspace'}
              </p>
              <p className="text-sm font-display font-bold text-forest dark:text-white truncate">
                {user?.primaryCrop ? `Primary Crop: ${user.primaryCrop}` : `Welcome, ${user?.fullName || 'Grower'}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <div className="hidden sm:flex items-center gap-1 rounded-xl bg-forest-50 dark:bg-forest-800 px-2.5 py-1.5 text-xs">
              <Globe className="w-3.5 h-3.5 text-emeraldBrand" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent font-semibold text-forest dark:text-white focus:outline-none cursor-pointer"
                aria-label="Language"
              >
                <option value="en" className="text-charcoal">English</option>
                <option value="ta" className="text-charcoal">தமிழ்</option>
                <option value="hi" className="text-charcoal">हिन्दी</option>
              </select>
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleDark}
              className="w-9 h-9 rounded-xl bg-forest-50 dark:bg-forest-800 flex items-center justify-center text-forest dark:text-limeBrand hover:bg-forest-100 transition-colors"
              aria-label="Toggle theme"
            >
              {dark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative w-9 h-9 rounded-xl bg-forest-50 dark:bg-forest-800 flex items-center justify-center text-forest dark:text-white hover:bg-forest-100 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                {notifications.unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center px-1">
                    {notifications.unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 agri-card p-4 z-50 shadow-2xl">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-display font-bold text-forest dark:text-white">Notifications</h3>
                    <button onClick={markAll} className="inline-flex items-center gap-1 text-[11px] font-semibold text-emeraldBrand hover:underline">
                      <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-2">
                    {notifications.items.length === 0 ? (
                      <p className="text-xs text-slate-500 py-4 text-center">No notifications right now.</p>
                    ) : (
                      notifications.items.slice(0, 8).map((n) => (
                        <button
                          key={n.id}
                          onClick={() => markRead(n.id)}
                          className={`w-full text-left rounded-2xl p-3 border transition-colors ${
                            n.isRead
                              ? 'border-transparent bg-slate-50/60 dark:bg-forest-950/40 opacity-75'
                              : 'border-emeraldBrand/25 bg-emerald-50/60 dark:bg-emerald-950/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-forest dark:text-white truncate">{n.title}</p>
                            <span className="text-[10px] font-semibold uppercase text-emeraldBrand shrink-0">{n.category}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 leading-snug">{n.message}</p>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
