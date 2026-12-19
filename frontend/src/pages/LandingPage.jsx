import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity, ArrowRight, BarChart3, CheckCircle2, CloudSun, Cpu, Droplets,
  FlaskConical, Globe, Leaf, Mail, MapPin, Menu, Moon, Phone, Quote,
  ScanLine, ShieldCheck, Sparkles, Sun, Sprout, X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { useApp } from '../context/AppContext';

const FEATURES = [
  {
    icon: ScanLine,
    title: 'AI Crop Disease Detection',
    desc: 'Upload or capture leaf photos for fast screening, confidence scores, symptoms, organic remedies, and preventive plans.',
    img: '/images/leaf-scan.jpg',
  },
  {
    icon: Droplets,
    title: 'Smart Irrigation Scheduling',
    desc: 'Track soil moisture trends, estimate water requirements, and reduce wastage with crop-aware schedules.',
    img: '/images/smart-irrigation.jpg',
  },
  {
    icon: CloudSun,
    title: 'Weather Intelligence',
    desc: 'Hyper-local forecasts, rain alerts, and practical field-activity advisories powered by weather API integration.',
  },
  {
    icon: FlaskConical,
    title: 'Soil Health Intelligence',
    desc: 'Analyze pH, NPK, moisture, and organic carbon to detect nutrient deficiencies and build healthier soil.',
  },
  {
    icon: Sprout,
    title: 'ML Crop Recommendation',
    desc: 'Receive ranked top-5 crop suggestions based on soil chemistry, climate, season, and water availability.',
  },
  {
    icon: BarChart3,
    title: 'Market & Farm Analytics',
    desc: 'Monitor mandi trends, manage multi-farm crop cycles, schedule tasks, and export polished PDF reports.',
  },
];

const STEPS = [
  { step: '01', title: 'Add Your Farm & Soil Data', desc: 'Create your farm profile with crops, location, soil metrics, and irrigation method.' },
  { step: '02', title: 'Run AI Diagnostics', desc: 'Scan crop leaves and input field parameters for instant ML-assisted recommendations.' },
  { step: '03', title: 'Act With Precision', desc: 'Follow organic/preventive care steps, optimize watering, and track harvest readiness.' },
];

const TESTIMONIALS = [
  {
    name: 'M. Selvakumar (Sample Testimonial)',
    role: 'Paddy & Banana Grower, Thanjavur',
    quote: 'Early leaf screening helped me spot blight symptoms before spreading across the entire plot. Having Tamil labels makes it effortless.',
  },
  {
    name: 'Dr. Ananya Rao (Sample Testimonial)',
    role: 'Agronomy Advisor, Bengaluru',
    quote: 'AgriMind pairs clean soil diagnostics with practical organic alternatives while transparently flagging demo models and safety precautions.',
  },
  {
    name: 'R. Harishankar (Sample Testimonial)',
    role: 'Precision Horticulture Farmer, Coimbatore',
    quote: 'Scheduling irrigation around forecast alerts and soil moisture metrics significantly improved water discipline across our 12-acre farm.',
  },
];

export function LandingPage() {
  const { dark, toggleDark, lang, setLang, t, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-canvas dark:bg-forest-950 text-charcoal dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 border-b border-white/15 bg-forest/90 backdrop-blur-xl text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-emerald-50/90">
            <a href="#home" className="hover:text-limeBrand transition-colors">{t.nav.home}</a>
            <a href="#features" className="hover:text-limeBrand transition-colors">{t.nav.features}</a>
            <a href="#ai-tech" className="hover:text-limeBrand transition-colors">{t.nav.aiTech}</a>
            <a href="#about" className="hover:text-limeBrand transition-colors">{t.nav.about}</a>
            <a href="#contact" className="hover:text-limeBrand transition-colors">{t.nav.contact}</a>
          </nav>

          <div className="hidden md:flex items-center gap-2.5">
            <div className="flex items-center gap-1 bg-white/10 rounded-xl px-2 py-1 text-xs">
              <Globe className="w-3.5 h-3.5 text-limeBrand" />
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="bg-transparent text-white focus:outline-none cursor-pointer"
                aria-label="Language"
              >
                <option value="en" className="text-charcoal">EN</option>
                <option value="ta" className="text-charcoal">தமிழ்</option>
                <option value="hi" className="text-charcoal">हिन्दी</option>
              </select>
            </div>
            <button
              onClick={toggleDark}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label="Toggle color theme"
            >
              {dark ? <Sun className="w-4 h-4 text-limeBrand" /> : <Moon className="w-4 h-4" />}
            </button>
            {user ? (
              <Link to={user.role === 'ADMIN' ? '/admin' : '/dashboard'} className="agri-btn-primary text-sm py-2">
                Open Dashboard <ArrowRight className="w-4 h-4" />
              </Link>
            ) : (
              <>
                <Link to="/login" className="px-4 py-2 rounded-xl text-sm font-semibold hover:bg-white/10 transition-colors">
                  {t.nav.login}
                </Link>
                <Link to="/register" className="inline-flex items-center gap-1.5 rounded-xl bg-limeBrand hover:bg-limeBrand-soft text-forest font-bold text-sm px-4 py-2 transition-colors">
                  {t.nav.getStarted} <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-forest-900 px-4 py-4 space-y-3 text-sm">
            {['#home', '#features', '#ai-tech', '#about', '#contact'].map((href, idx) => (
              <a key={href} href={href} onClick={() => setMobileOpen(false)} className="block py-1.5 text-emerald-50 hover:text-limeBrand">
                {[t.nav.home, t.nav.features, t.nav.aiTech, t.nav.about, t.nav.contact][idx]}
              </a>
            ))}
            <div className="pt-2 flex gap-2">
              <Link to="/login" className="flex-1 text-center py-2.5 rounded-xl bg-white/10 font-semibold">{t.nav.login}</Link>
              <Link to="/register" className="flex-1 text-center py-2.5 rounded-xl bg-limeBrand text-forest font-bold">{t.nav.getStarted}</Link>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bg-forest-950 text-white">
        <img
          src="/images/hero-farm.jpg"
          alt="Lush green farmland landscape at sunrise"
          className="absolute inset-0 w-full h-full object-cover opacity-45 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-900/80 to-forest-900/35" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-emeraldBrand/25 blur-3xl" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 grid lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 backdrop-blur-md px-4 py-1.5 text-xs font-semibold text-limeBrand mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Next-Gen Precision Agriculture Platform
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold leading-[1.08] tracking-tight">
              {t.tagline}
            </h1>
            <p className="mt-5 text-lg text-emerald-50/85 max-w-xl leading-relaxed">
              Empowering farmers with AI-driven crop intelligence, disease prediction, soil health analytics, and precision agriculture workflows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/register" className="inline-flex items-center gap-2 rounded-2xl bg-limeBrand hover:bg-limeBrand-soft text-forest font-bold px-6 py-3.5 shadow-glow transition-all">
                {t.nav.getStarted} <ArrowRight className="w-5 h-5" />
              </Link>
              <a href="#features" className="inline-flex items-center gap-2 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-6 py-3.5 backdrop-blur-md transition-all">
                Explore Features
              </a>
            </div>
            <div className="mt-10 grid grid-cols-3 gap-6 max-w-lg border-t border-white/15 pt-6">
              {[
                ['14+', 'AI & Farm Modules'],
                ['3', 'Languages (EN/TA/HI)'],
                ['24/7', 'Field Intelligence'],
              ].map(([num, lbl]) => (
                <div key={lbl}>
                  <div className="text-2xl sm:text-3xl font-display font-extrabold text-limeBrand">{num}</div>
                  <div className="text-xs text-emerald-100/80 mt-0.5">{lbl}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Floating AI Analysis Cards */}
          <div className="lg:col-span-5 relative hidden sm:block">
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15 }}
              className="agri-glass rounded-3xl p-5 bg-white/12 border-white/20 text-white"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emeraldBrand flex items-center justify-center">
                    <ScanLine className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className="text-xs text-emerald-100/80">AI Leaf Diagnostic Preview</p>
                    <p className="text-sm font-bold">Tomato • Healthy Canopy</p>
                  </div>
                </div>
                <span className="rounded-full bg-limeBrand/25 text-limeBrand px-2.5 py-0.5 text-xs font-bold">Demo</span>
              </div>
              <div className="h-2.5 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full w-[92%] rounded-full bg-gradient-to-r from-emeraldBrand to-limeBrand" />
              </div>
              <div className="flex justify-between text-xs text-emerald-100/80 mt-2">
                <span>Leaf Health Index</span>
                <span className="font-bold text-limeBrand">92 / 100</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="grid grid-cols-2 gap-4 mt-4"
            >
              <div className="rounded-3xl p-4 bg-white/12 backdrop-blur-xl border border-white/20">
                <Droplets className="w-5 h-5 text-limeBrand mb-2" />
                <p className="text-xs text-emerald-100/80">Soil Moisture</p>
                <p className="text-2xl font-display font-extrabold">48%</p>
                <p className="text-[11px] text-limeBrand mt-0.5">Optimal irrigation window</p>
              </div>
              <div className="rounded-3xl p-4 bg-white/12 backdrop-blur-xl border border-white/20">
                <CloudSun className="w-5 h-5 text-limeBrand mb-2" />
                <p className="text-xs text-emerald-100/80">Weather Status</p>
                <p className="text-2xl font-display font-extrabold">29°C</p>
                <p className="text-[11px] text-emerald-100/80 mt-0.5">Low wind • Clear morning</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Why AgriMind */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block rounded-full bg-emeraldBrand/10 text-emeraldBrand px-4 py-1 text-xs font-bold uppercase tracking-wider">Why AgriMind</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-display font-extrabold text-forest dark:text-white">
            Built for Real-World Smart Farming
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Combining Spring Boot enterprise security, FastAPI machine learning pipelines, and farmer-friendly multilingual UX.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: Cpu, title: 'Transparent AI & ML', desc: 'Honest model-type badges clearly distinguish live ML outputs from demo or simulated modes.' },
            { icon: ShieldCheck, title: 'Secure & Role-Based', desc: 'BCrypt password hashing, JWT authentication, and protected Farmer, Expert & Admin workspaces.' },
            { icon: Globe, title: 'Multilingual Accessibility', desc: 'Switch effortlessly between English, Tamil (தமிழ்), and Hindi (हिन्दी) across core navigation.' },
          ].map((item) => (
            <div key={item.title} className="agri-card-hover p-7">
              <div className="w-12 h-12 rounded-2xl bg-forest text-limeBrand flex items-center justify-center mb-5">
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-display font-bold text-forest dark:text-white">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Core Features */}
      <section id="features" className="py-20 bg-white dark:bg-forest-900/40 border-y border-emerald-950/5 dark:border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <span className="inline-block rounded-full bg-emeraldBrand/10 text-emeraldBrand px-4 py-1 text-xs font-bold uppercase tracking-wider">Platform Capabilities</span>
              <h2 className="mt-3 text-3xl sm:text-4xl font-display font-extrabold text-forest dark:text-white">
                Complete Agricultural Intelligence Suite
              </h2>
            </div>
            <Link to="/register" className="agri-btn-secondary shrink-0">
              Try It Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => (
              <div key={f.title} className="agri-card-hover overflow-hidden flex flex-col">
                {f.img && (
                  <div className="h-44 overflow-hidden">
                    <img src={f.img} alt={f.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                  </div>
                )}
                <div className="p-6 flex-1">
                  <div className="w-11 h-11 rounded-2xl bg-emeraldBrand/10 text-emeraldBrand flex items-center justify-center mb-4">
                    <f.icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-display font-bold text-forest dark:text-white">{f.title}</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Technology Showcase */}
      <section id="ai-tech" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="relative rounded-3xl overflow-hidden shadow-card">
            <img src="/images/farmer-tablet.jpg" alt="Farmer using AgriMind tablet analytics in the field" className="w-full h-[420px] object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-white/15 backdrop-blur-xl border border-white/20 p-4 text-white">
              <p className="text-xs font-semibold text-limeBrand uppercase tracking-wider">Dual-Pipeline Architecture</p>
              <p className="text-sm font-medium mt-1">React + Vite → Spring Boot REST + JWT → MySQL/H2 • FastAPI Python ML Engine</p>
            </div>
          </div>

          <div>
            <span className="inline-block rounded-full bg-emeraldBrand/10 text-emeraldBrand px-4 py-1 text-xs font-bold uppercase tracking-wider">How It Works</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-display font-extrabold text-forest dark:text-white">
              From Field Photo to Actionable Plan
            </h2>
            <div className="mt-8 space-y-5">
              {STEPS.map((s) => (
                <div key={s.step} className="flex gap-4 items-start">
                  <div className="w-11 h-11 rounded-2xl bg-forest text-limeBrand font-display font-extrabold text-sm flex items-center justify-center shrink-0">
                    {s.step}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-forest dark:text-white">{s.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3 text-xs font-semibold text-forest dark:text-emerald-200">
              {['OpenCV Feature Extraction', 'Scikit-learn Classifier', 'Keras CNN Ready', 'PDF Advisory Reports'].map((tag) => (
                <span key={tag} className="inline-flex items-center gap-1.5 rounded-full bg-forest-50 dark:bg-forest-800 px-3.5 py-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emeraldBrand" /> {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* About & Testimonials */}
      <section id="about" className="py-20 bg-forest text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-block rounded-full bg-white/10 text-limeBrand px-4 py-1 text-xs font-bold uppercase tracking-wider">Community Voices</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-display font-extrabold">Trusted Vision for Modern Farming</h2>
            <p className="text-sm text-emerald-100/75 mt-2">Sample testimonials displayed for exhibition & demonstration purposes.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item) => (
              <div key={item.name} className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-md p-6">
                <Quote className="w-7 h-7 text-limeBrand mb-4 opacity-80" />
                <p className="text-sm leading-relaxed text-emerald-50/90">"{item.quote}"</p>
                <div className="mt-5 pt-4 border-t border-white/10">
                  <p className="font-bold text-sm text-white">{item.name}</p>
                  <p className="text-xs text-limeBrand mt-0.5">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact & Footer */}
      <footer id="contact" className="bg-forest-950 text-emerald-100/80 pt-16 pb-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-2">
            <BrandLogo size="lg" />
            <p className="text-sm text-emerald-100/70 mt-4 max-w-md leading-relaxed">
              AgriMind is an AI-powered crop health prediction and smart farming assistance platform engineered for sustainability, clarity, and farmer empowerment.
            </p>
          </div>
          <div>
            <h4 className="text-white font-display font-bold mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/login" className="hover:text-limeBrand">Login</Link></li>
              <li><Link to="/register" className="hover:text-limeBrand">Create Account</Link></li>
              <li><a href="#features" className="hover:text-limeBrand">Features</a></li>
              <li><a href="#ai-tech" className="hover:text-limeBrand">AI Architecture</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-display font-bold mb-4 text-sm uppercase tracking-wider">Contact</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2"><Mail className="w-4 h-4 text-limeBrand" /> support@agrimind.demo</li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 text-limeBrand" /> +91 44 2026 2026</li>
              <li className="flex items-center gap-2"><MapPin className="w-4 h-4 text-limeBrand" /> Coimbatore, Tamil Nadu</li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-emerald-100/55">
          <p>© {new Date().getFullYear()} AgriMind Smart Farming Platform. Built for SIH & exhibition presentation.</p>
          <p className="flex items-center gap-1"><Leaf className="w-3.5 h-3.5 text-limeBrand" /> Sustainable Precision Agriculture</p>
        </div>
      </footer>
    </div>
  );
}
