import React from 'react';
import { motion } from 'framer-motion';

export function PageHeader({ title, subtitle, badge, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
      <div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-forest dark:text-white tracking-tight">
            {title}
          </h1>
          {badge && (
            <span className="inline-flex items-center gap-1 rounded-full bg-limeBrand/30 dark:bg-limeBrand/15 text-forest dark:text-limeBrand px-3 py-0.5 text-xs font-semibold">
              {badge}
            </span>
          )}
        </div>
        {subtitle && <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, sub, tone = 'emerald', delay = 0 }) {
  const toneMap = {
    emerald: 'bg-emerald-50 dark:bg-emerald-500/15 text-emeraldBrand',
    forest: 'bg-forest-50 dark:bg-forest-800 text-forest dark:text-limeBrand',
    amber: 'bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-300',
    rose: 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300',
    sky: 'bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-300',
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay }}
      className="agri-card-hover p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
          <p className="text-2xl sm:text-3xl font-display font-extrabold text-forest dark:text-white mt-1.5">
            {value}
          </p>
          {sub && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sub}</p>}
        </div>
        {Icon && (
          <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${toneMap[tone] || toneMap.emerald}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </motion.div>
  );
}

export function SkeletonCards({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="agri-card p-5 animate-pulse">
          <div className="h-3 w-24 bg-slate-200 dark:bg-forest-800 rounded-full" />
          <div className="h-8 w-20 bg-slate-200 dark:bg-forest-800 rounded-xl mt-3" />
          <div className="h-2.5 w-32 bg-slate-100 dark:bg-forest-800/70 rounded-full mt-2.5" />
        </div>
      ))}
    </div>
  );
}

export function SeverityBadge({ severity }) {
  const s = String(severity || 'LOW').toUpperCase();
  const cls =
    s === 'HIGH'
      ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
      : s === 'MEDIUM'
      ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
      : s === 'NONE'
      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
      : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300';
  return <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{s}</span>;
}

export function ScoreRing({ score = 0, label = 'Health Score', size = 124 }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0));
  const stroke = 10;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const dash = (clamped / 100) * circ;
  const color = clamped >= 75 ? '#16A36A' : clamped >= 50 ? '#D97706' : '#E11D48';

  return (
    <div className="inline-flex flex-col items-center">
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeWidth={stroke} className="text-slate-200 dark:text-forest-800" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${dash} ${circ}`}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      </svg>
      <div className="-mt-[84px] mb-8 text-center">
        <div className="text-2xl font-display font-extrabold text-forest dark:text-white">{Math.round(clamped)}</div>
        <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">/ 100</div>
      </div>
      <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 mt-2">{label}</span>
    </div>
  );
}

export function NoticeBanner({ children, tone = 'info' }) {
  const cls =
    tone === 'warning'
      ? 'bg-amber-50/90 dark:bg-amber-950/30 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200'
      : 'bg-forest-50/90 dark:bg-forest-900/70 border-emeraldBrand/25 text-forest dark:text-emerald-200';
  return (
    <div className={`rounded-2xl border px-4 py-3 text-xs sm:text-sm leading-relaxed ${cls}`}>
      {children}
    </div>
  );
}
