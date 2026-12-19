import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, FlaskConical, ScanLine, ShieldCheck, Sprout } from 'lucide-react';
import { api } from '../lib/api';
import { PageHeader, ScoreRing, SeverityBadge } from '../components/UiPrimitives';

export function CropHealthPage() {
  const [summary, setSummary] = useState(null);
  const [catalog, setCatalog] = useState([]);

  useEffect(() => {
    Promise.all([api.getDashboardSummary(), api.getDiseaseCatalog()])
      .then(([s, c]) => {
        setSummary(s);
        setCatalog(Array.isArray(c) ? c : []);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Crop Health AI Command Center"
        subtitle="Unified hub connecting disease screening, soil diagnostics, and crop recommendation engines."
      />

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="agri-card p-6 flex flex-col items-center justify-center text-center">
          <ScoreRing score={summary?.cropHealthScore ?? 86} label="Overall Farm Canopy Health" size={140} />
          <p className="text-xs text-slate-500 mt-3 max-w-xs">
            Computed from active crop records across your {summary?.farmCount ?? 0} registered farms.
          </p>
          <div className="mt-5 flex gap-2">
            <Link to="/dashboard/disease-detection" className="agri-btn-primary text-xs py-2">
              <ScanLine className="w-3.5 h-3.5" /> New Scan
            </Link>
            <Link to="/dashboard/soil" className="agri-btn-ghost text-xs py-2">
              <FlaskConical className="w-3.5 h-3.5" /> Test Soil
            </Link>
          </div>
        </div>

        <div className="lg:col-span-2 grid sm:grid-cols-3 gap-4">
          {[
            {
              to: '/dashboard/disease-detection',
              icon: ScanLine,
              title: 'Leaf Disease AI',
              desc: 'Upload or capture leaf images for screening with treatment steps & PDF export.',
            },
            {
              to: '/dashboard/crop-recommendation',
              icon: Sprout,
              title: 'Crop Recommender',
              desc: 'ML-powered top 5 crop suitability ranking using NPK & climate metrics.',
            },
            {
              to: '/dashboard/fertilizer',
              icon: ShieldCheck,
              title: 'Nutrient Assistant',
              desc: 'Identify deficiencies and get organic alternatives with safety notes.',
            },
          ].map((card) => (
            <Link key={card.to} to={card.to} className="agri-card-hover p-5 flex flex-col justify-between">
              <div>
                <div className="w-11 h-11 rounded-2xl bg-emeraldBrand/10 text-emeraldBrand flex items-center justify-center mb-4">
                  <card.icon className="w-5 h-5" />
                </div>
                <h3 className="font-display font-bold text-forest dark:text-white">{card.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{card.desc}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-emeraldBrand">
                Launch <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Disease Reference Knowledge Base */}
      <div className="agri-card p-6">
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-emeraldBrand" />
          <h2 className="font-display font-bold text-lg text-forest dark:text-white">Crop Disease Reference Library</h2>
        </div>
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {catalog.map((d) => (
            <div key={d.id} className="rounded-2xl border border-slate-200/70 dark:border-white/10 p-4 bg-canvas/50 dark:bg-forest-950/40">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-emeraldBrand">{d.cropName}</p>
                  <h3 className="font-display font-bold text-sm text-forest dark:text-white">{d.diseaseName}</h3>
                </div>
                <SeverityBadge severity={d.severityLevel} />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-3">{d.symptoms || d.description}</p>
            </div>
          ))}
          {catalog.length === 0 && (
            <p className="text-sm text-slate-500">Reference library will populate after database seeding.</p>
          )}
        </div>
      </div>
    </div>
  );
}
