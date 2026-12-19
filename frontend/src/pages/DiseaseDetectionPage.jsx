import React, { useEffect, useRef, useState } from 'react';
import {
  Camera, CheckCircle2, Download, History, Leaf, Loader2,
  ScanLine, ShieldAlert, Sparkles, UploadCloud,
} from 'lucide-react';
import { api } from '../lib/api';
import { useApp } from '../context/AppContext';
import { exportStructuredPdf } from '../lib/pdf';
import { NoticeBanner, PageHeader, ScoreRing, SeverityBadge } from '../components/UiPrimitives';

const CROP_OPTIONS = ['General Crop', 'Tomato', 'Rice', 'Potato', 'Maize', 'Cotton', 'Wheat', 'Chili', 'Banana', 'Sugarcane'];

export function DiseaseDetectionPage() {
  const { toast } = useApp();
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);

  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [cropType, setCropType] = useState('Tomato');
  const [farms, setFarms] = useState([]);
  const [farmId, setFarmId] = useState('');
  const [dragging, setDragging] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [comparePos, setComparePos] = useState(50);

  const loadData = async () => {
    try {
      const [h, f] = await Promise.all([api.getDiseaseHistory(), api.getFarms()]);
      setHistory(Array.isArray(h) ? h : []);
      setFarms(Array.isArray(f) ? f : []);
    } catch {}
  };

  useEffect(() => {
    loadData();
  }, []);

  const acceptFile = (f) => {
    if (!f) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(f.type)) {
      toast('Please upload a JPG, PNG, or WEBP image.', 'error');
      return;
    }
    if (f.size > 10 * 1024 * 1024) {
      toast('Image must be under 10 MB.', 'error');
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  };

  const handleAnalyze = async () => {
    if (!file) {
      toast('Please upload or capture a crop leaf image first.', 'error');
      return;
    }
    setScanning(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('cropType', cropType);
      if (farmId) fd.append('farmId', farmId);
      const res = await api.predictDisease(fd);
      setResult(res);
      toast('AI leaf screening complete!', 'success');
      loadData();
    } catch (err) {
      toast(err.message || 'Analysis failed.', 'error');
    } finally {
      setScanning(false);
    }
  };

  const downloadPdf = (item) => {
    exportStructuredPdf({
      title: 'Crop Disease Detection Report',
      subtitle: `${item.detectedCrop || item.cropType} — ${item.predictedDisease}`,
      meta: [
        ['Detected Crop', item.detectedCrop || item.cropType],
        ['Predicted Disease', item.predictedDisease],
        ['Confidence Score', `${Number(item.confidenceScore || 0).toFixed(1)}%`],
        ['Health Status', item.cropHealthStatus || item.healthStatus],
        ['Severity', item.severity],
        ['Model Type', `${item.modelType || 'unknown'} ${item.isDemoModel ? '(Demo / Heuristic Fallback)' : '(ML Model)'}`],
      ],
      columns: ['Section', 'Advisory Details'],
      rows: [
        ['Description', item.description || '-'],
        ['Recommended Treatment', item.recommendedTreatment || '-'],
        ['Organic Options', Array.isArray(item.organicOptions) ? item.organicOptions.join('; ') : item.organicOptions || '-'],
        ['Chemical Precautions', item.chemicalInfo || '-'],
        ['Preventive Measures', Array.isArray(item.preventiveMeasures) ? item.preventiveMeasures.join('; ') : item.preventiveMeasures || '-'],
      ],
    });
  };

  const asList = (v) => (Array.isArray(v) ? v : String(v || '').split('\n').filter(Boolean));

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Crop Disease Detection"
        subtitle="Upload or capture a leaf photo for computer-vision & ML screening, symptoms, organic options, and PDF report export."
        badge="Flagship AI"
      />

      <NoticeBanner>
        AgriMind transparently labels the active model type (<b>Keras CNN / Scikit-learn RF / Demo Mode</b>). Treat results as decision-support screening and confirm severe outbreaks with your local Krishi Vigyan Kendra (KVK).
      </NoticeBanner>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Upload & Controls */}
        <div className="lg:col-span-5 agri-card p-6 space-y-4">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white flex items-center gap-2">
            <ScanLine className="w-5 h-5 text-emeraldBrand" /> Upload Leaf Image
          </h2>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              acceptFile(e.dataTransfer.files?.[0]);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`relative rounded-3xl border-2 border-dashed p-6 text-center cursor-pointer transition-all overflow-hidden ${
              dragging
                ? 'border-emeraldBrand bg-emerald-50 dark:bg-emerald-950/30'
                : 'border-slate-300 dark:border-white/15 hover:border-emeraldBrand bg-canvas/70 dark:bg-forest-950/50'
            }`}
          >
            {preview ? (
              <div className="relative rounded-2xl overflow-hidden">
                <img src={preview} alt="Leaf preview" className="w-full h-64 object-cover" />
                {scanning && (
                  <>
                    <div className="absolute inset-0 bg-forest-950/35 backdrop-blur-[1px]" />
                    <div className="animate-scan-line absolute left-0 right-0 h-1 bg-limeBrand shadow-[0_0_20px_#B7E36A]" />
                  </>
                )}
              </div>
            ) : (
              <div className="py-10">
                <UploadCloud className="w-12 h-12 text-emeraldBrand mx-auto mb-3" />
                <p className="text-sm font-bold text-forest dark:text-white">Drag & drop a leaf photo here</p>
                <p className="text-xs text-slate-500 mt-1">JPG, PNG, or WEBP • Max 10 MB</p>
              </div>
            )}
          </div>

          <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => acceptFile(e.target.files?.[0])} />
          <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={(e) => acceptFile(e.target.files?.[0])} />

          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => fileInputRef.current?.click()} className="agri-btn-ghost text-xs py-2.5">
              <UploadCloud className="w-4 h-4" /> Choose File
            </button>
            <button type="button" onClick={() => cameraInputRef.current?.click()} className="agri-btn-ghost text-xs py-2.5">
              <Camera className="w-4 h-4" /> Use Camera
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className="agri-label">Crop Type</label>
              <select className="agri-input" value={cropType} onChange={(e) => setCropType(e.target.value)}>
                {CROP_OPTIONS.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="agri-label">Farm (Optional)</label>
              <select className="agri-input" value={farmId} onChange={(e) => setFarmId(e.target.value)}>
                <option value="">General Plot</option>
                {farms.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
          </div>

          <button onClick={handleAnalyze} disabled={scanning || !file} className="agri-btn-primary w-full py-3.5 text-base">
            {scanning ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
            {scanning ? 'Analyzing Leaf...' : 'Analyze Crop'}
          </button>
        </div>

        {/* Diagnostic Results */}
        <div className="lg:col-span-7 agri-card p-6">
          {!result ? (
            <div className="h-full min-h-[380px] flex flex-col items-center justify-center text-center p-6">
              <div className="w-16 h-16 rounded-3xl bg-emeraldBrand/10 text-emeraldBrand flex items-center justify-center mb-4">
                <Leaf className="w-8 h-8" />
              </div>
              <h3 className="font-display font-bold text-xl text-forest dark:text-white">Ready for Leaf Analysis</h3>
              <p className="text-sm text-slate-500 max-w-sm mt-2">
                Upload a clear, well-lit image of a single crop leaf. Our FastAPI pipeline will return health metrics, possible causes, organic remedies, and precautions.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <SeverityBadge severity={result.severity} />
                    <span className="rounded-full bg-forest-50 dark:bg-forest-800 text-forest dark:text-limeBrand px-2.5 py-0.5 text-xs font-semibold">
                      {result.isDemoModel ? 'Demo / Screening Model' : `ML: ${result.modelType}`}
                    </span>
                  </div>
                  <h2 className="text-2xl font-display font-extrabold text-forest dark:text-white mt-2">
                    {result.predictedDisease}
                  </h2>
                  <p className="text-sm text-slate-500">
                    Crop: <b>{result.detectedCrop}</b> • Status: <b>{result.cropHealthStatus}</b> • Confidence: <b>{Number(result.confidenceScore).toFixed(1)}%</b>
                  </p>
                </div>
                <button onClick={() => downloadPdf(result)} className="agri-btn-secondary text-xs py-2">
                  <Download className="w-4 h-4" /> Export PDF
                </button>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 items-center">
                <div className="flex justify-center">
                  <ScoreRing score={result.leafHealthScore ?? result.confidenceScore} label="Leaf Health Score" size={116} />
                </div>
                <div className="sm:col-span-2 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  <p className="font-bold text-forest dark:text-white mb-1">Overview</p>
                  <p>{result.description}</p>
                </div>
              </div>

              {/* Before / After visual filter comparison */}
              {preview && (
                <div>
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-500 mb-1.5">
                    <span>Original Image</span>
                    <span>Enhanced Contrast View (drag slider)</span>
                  </div>
                  <div className="relative h-48 rounded-2xl overflow-hidden select-none">
                    <img src={preview} alt="Original" className="w-full h-full object-cover" />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ clipPath: `inset(0 0 0 ${comparePos}%)` }}
                    >
                      <img src={preview} alt="Enhanced" className="w-full h-full object-cover contrast-125 saturate-150 brightness-105" />
                    </div>
                    <div className="absolute top-0 bottom-0 w-0.5 bg-limeBrand" style={{ left: `${comparePos}%` }} />
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={comparePos}
                      onChange={(e) => setComparePos(Number(e.target.value))}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                      aria-label="Compare original and enhanced leaf image"
                    />
                  </div>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 p-4">
                  <h4 className="font-display font-bold text-sm text-forest dark:text-limeBrand mb-2 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emeraldBrand" /> Recommended Treatment
                  </h4>
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{result.recommendedTreatment}</p>
                  {asList(result.organicOptions).length > 0 && (
                    <div className="mt-3">
                      <p className="text-xs font-bold text-forest dark:text-emerald-200 mb-1">Organic Options</p>
                      <ul className="text-xs space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300">
                        {asList(result.organicOptions).map((o, i) => <li key={i}>{o}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-950/25 p-4 space-y-3">
                  <div>
                    <h4 className="font-display font-bold text-sm text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4" /> Chemical Safety Precautions
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">{result.chemicalInfo}</p>
                  </div>
                  {asList(result.preventiveMeasures).length > 0 && (
                    <div>
                      <p className="text-xs font-bold text-forest dark:text-amber-200 mb-1">Preventive Measures</p>
                      <ul className="text-xs space-y-1 list-disc list-inside text-slate-700 dark:text-slate-300">
                        {asList(result.preventiveMeasures).map((p, i) => <li key={i}>{p}</li>)}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History */}
      <div className="agri-card p-6">
        <h2 className="font-display font-bold text-lg text-forest dark:text-white flex items-center gap-2 mb-4">
          <History className="w-5 h-5 text-emeraldBrand" /> Screening History
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500 border-b border-slate-100 dark:border-white/10">
                <th className="pb-3 pr-4">Date</th>
                <th className="pb-3 pr-4">Crop</th>
                <th className="pb-3 pr-4">Prediction</th>
                <th className="pb-3 pr-4">Confidence</th>
                <th className="pb-3 pr-4">Severity</th>
                <th className="pb-3">Report</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-white/5">
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="py-3 pr-4 text-xs text-slate-500 whitespace-nowrap">{new Date(h.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 pr-4 font-semibold">{h.cropType}</td>
                  <td className="py-3 pr-4">{h.predictedDisease}</td>
                  <td className="py-3 pr-4">{Number(h.confidenceScore).toFixed(1)}%</td>
                  <td className="py-3 pr-4"><SeverityBadge severity={h.severity} /></td>
                  <td className="py-3">
                    <button onClick={() => downloadPdf(h)} className="inline-flex items-center gap-1 text-xs font-semibold text-emeraldBrand hover:underline">
                      <Download className="w-3.5 h-3.5" /> PDF
                    </button>
                  </td>
                </tr>
              ))}
              {history.length === 0 && (
                <tr><td colSpan="6" className="py-6 text-center text-slate-400">No scans recorded yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
