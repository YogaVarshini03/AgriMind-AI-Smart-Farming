import React, { useState } from 'react';
import { Download, FileText, Loader2 } from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { exportStructuredPdf } from '../lib/pdf';
import { PageHeader } from '../components/UiPrimitives';

const REPORT_CARDS = [
  { id: 'crop-health', title: 'Crop Health Report', desc: 'Overview of farm area, active crops, health scores, and recent alerts.' },
  { id: 'disease', title: 'Disease Detection Report', desc: 'Complete history of AI leaf screenings, confidence scores, and severity.' },
  { id: 'soil', title: 'Soil Analysis Report', desc: 'Historical NPK, pH, moisture, organic carbon, and deficiency trends.' },
  { id: 'farms', title: 'Farm Performance Report', desc: 'Registered farms, active crops, sowing dates, and plot details.' },
  { id: 'irrigation', title: 'Irrigation Report', desc: 'Logged water consumption, moisture readings, and schedule statuses.' },
  { id: 'crop-rec', title: 'AI Recommendation Report', desc: 'Past ML crop suitability rankings and field climate parameters.' },
];

export function ReportsPage() {
  const { user, toast } = useApp();
  const [busy, setBusy] = useState('');

  const generate = async (id) => {
    setBusy(id);
    try {
      const meta = [
        ['Farmer / User', user?.fullName || 'AgriMind User'],
        ['Location', `${user?.district || '-'}, ${user?.state || '-'}`],
        ['Generated At', new Date().toLocaleString()],
      ];

      if (id === 'crop-health') {
        const s = await api.getDashboardSummary();
        exportStructuredPdf({
          title: 'Crop Health Summary Report',
          meta: [...meta, ['Total Area', `${s.totalFarmAreaAcres} acres`], ['Average Health', `${s.cropHealthScore}%`]],
          columns: ['Crop', 'Farm', 'Status', 'Health Score'],
          rows: (s.crops || []).map((c) => [c.cropName, c.farmName, c.status, `${c.healthScore}%`]),
        });
      } else if (id === 'disease') {
        const h = await api.getDiseaseHistory();
        exportStructuredPdf({
          title: 'Disease Detection Report',
          meta,
          columns: ['Date', 'Crop', 'Disease', 'Score', 'Severity'],
          rows: h.map((r) => [new Date(r.createdAt).toLocaleDateString(), r.cropType, r.predictedDisease, `${r.confidenceScore}%`, r.severity]),
        });
      } else if (id === 'soil') {
        const h = await api.getSoilHistory();
        exportStructuredPdf({
          title: 'Soil Analysis Report',
          meta,
          columns: ['Date', 'Crop', 'Score', 'pH', 'N / P / K', 'Deficiencies'],
          rows: h.map((r) => [new Date(r.createdAt).toLocaleDateString(), r.cropTarget, `${Math.round(r.healthScore)}/100`, r.ph, `${r.nitrogen}/${r.phosphorus}/${r.potassium}`, r.deficiencies]),
        });
      } else if (id === 'farms') {
        const f = await api.getFarms();
        exportStructuredPdf({
          title: 'Farm Performance Report',
          meta,
          columns: ['Farm Name', 'Location', 'Area (ac)', 'Soil', 'Irrigation', 'Crops'],
          rows: f.map((r) => [r.name, r.location, r.areaAcres, r.soilType, r.irrigationMethod, r.cropCount]),
        });
      } else if (id === 'irrigation') {
        const irr = await api.getIrrigation();
        exportStructuredPdf({
          title: 'Smart Irrigation Report',
          meta,
          columns: ['Date', 'Farm', 'Crop', 'Method', 'Moisture %', 'Water (L)', 'Status'],
          rows: irr.map((r) => [r.scheduledDate, r.farmName, r.cropName, r.irrigationMethod, r.soilMoisturePercent, r.waterLiters, r.status]),
        });
      } else if (id === 'crop-rec') {
        const h = await api.getCropRecHistory();
        exportStructuredPdf({
          title: 'AI Crop Recommendation Report',
          meta,
          columns: ['Date', 'Top Crop', 'Suitability %', 'Season', 'Soil', 'pH'],
          rows: h.map((r) => [new Date(r.createdAt).toLocaleDateString(), r.topCrop, r.topSuitability, r.season, r.soilType, r.ph]),
        });
      }
      toast('PDF report downloaded!', 'success');
    } catch (err) {
      toast(err.message || 'Failed to generate PDF.', 'error');
    } finally {
      setBusy('');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports & Analytics" subtitle="Export clean, presentation-ready PDF reports from your live AgriMind records." />
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {REPORT_CARDS.map((card) => (
          <div key={card.id} className="agri-card-hover p-6 flex flex-col justify-between">
            <div>
              <div className="w-11 h-11 rounded-2xl bg-forest text-limeBrand flex items-center justify-center mb-4">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="font-display font-bold text-lg text-forest dark:text-white">{card.title}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{card.desc}</p>
            </div>
            <button onClick={() => generate(card.id)} disabled={busy === card.id} className="agri-btn-primary mt-5 w-full text-xs py-2.5">
              {busy === card.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Download PDF
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
