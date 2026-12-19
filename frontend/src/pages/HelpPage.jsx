import React, { useState } from 'react';
import { HelpCircle, Mail, MessageSquare, Phone, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PageHeader } from '../components/UiPrimitives';

const FAQS = [
  ['How accurate is AI Disease Detection?', 'When a trained PlantVillage CNN model is loaded, it classifies leaf diseases from pixel features. Otherwise AgriMind transparently activates its screening fallback and flags demo mode.'],
  ['Does AgriMind provide exact pesticide dosages?', 'No. To protect farmer safety and crops, AgriMind provides fertilizer categories, organic options, timing guidance, and safety precautions — not unsupported exact chemical dosages.'],
  ['How do I enable live weather forecasts?', 'Set WEATHER_API_KEY in backend/.env using a valid OpenWeatherMap API key and restart the Spring Boot server.'],
  ['Which languages are supported?', 'English, Tamil (தமிழ்), and Hindi (हिन्दी) can be switched anytime from the top header or Settings.'],
];

export function HelpPage() {
  const { toast } = useApp();
  const [msg, setMsg] = useState('');

  const send = (e) => {
    e.preventDefault();
    if (!msg.trim()) return;
    toast('Support inquiry logged (demo mode). Our team will reply via email.', 'success');
    setMsg('');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Help & Support" subtitle="Frequently asked questions, KVK guidance contacts, and support messaging." />

      <div className="grid md:grid-cols-2 gap-4">
        {FAQS.map(([q, a]) => (
          <div key={q} className="agri-card p-5">
            <h3 className="font-display font-bold text-sm text-forest dark:text-white flex items-start gap-2">
              <HelpCircle className="w-4 h-4 text-emeraldBrand shrink-0 mt-0.5" /> {q}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{a}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="agri-card p-6 space-y-3">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white">Agronomy & Support Contacts</h2>
          <p className="text-sm flex items-center gap-2 text-slate-600 dark:text-slate-300"><Phone className="w-4 h-4 text-emeraldBrand" /> Kisan Call Centre (India): <b>1800-180-1551</b></p>
          <p className="text-sm flex items-center gap-2 text-slate-600 dark:text-slate-300"><Mail className="w-4 h-4 text-emeraldBrand" /> support@agrimind.demo</p>
        </div>

        <form onSubmit={send} className="agri-card p-6 space-y-3">
          <h2 className="font-display font-bold text-lg text-forest dark:text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emeraldBrand" /> Send a Message
          </h2>
          <textarea className="agri-input min-h-[90px]" placeholder="Describe your question or issue..." value={msg} onChange={(e) => setMsg(e.target.value)} required />
          <button className="agri-btn-primary text-xs"><Send className="w-3.5 h-3.5" /> Submit Inquiry</button>
        </form>
      </div>
    </div>
  );
}
