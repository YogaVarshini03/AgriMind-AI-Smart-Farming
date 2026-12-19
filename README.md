# AgriMind — AI-Based Crop Health Prediction and Smart Farming Assistance System

AgriMind is a full-stack precision agriculture platform designed for Smart India Hackathon (SIH), national hackathons, and project exhibitions.

## Architecture

```text
Frontend (React + Vite + Tailwind + Framer Motion + Recharts)
        │  http://localhost:5173
        ▼
Backend (Java 21 + Spring Boot 3.4 + Spring Security + JWT + BCrypt)
        │  http://localhost:8080/api
        ├──► Database: H2 MySQL-mode (default dev)  OR  MySQL 8+ (prod profile)
        └──► AI Service (Python 3.11 + FastAPI + Scikit-learn + OpenCV)
                http://localhost:8000
```

## Key Features

- **Landing Page & Branding:** Modern agricultural SaaS design (`#123D2B` Forest Green, `#16A36A` Emerald, `#B7E36A` Lime), dark/light mode, multilingual switcher (**English, Tamil, Hindi**).
- **Authentication & RBAC:** Real registration, login, forgot-password OTP reset flow, BCrypt password hashing, JWT tokens, protected routes (`FARMER`, `EXPERT`, `ADMIN`).
- **AI Crop Disease Detection:** Drag-and-drop & camera upload, scan animation, before/after contrast comparison slider, confidence score, organic options, chemical safety precautions, screening history, and downloadable PDF report.
- **AI Crop Recommendation:** Ranked top 5 crops from NPK, pH, temperature, humidity, and rainfall (suitability % clearly distinguished from guaranteed yield).
- **Soil Health Analysis:** pH/NPK/moisture/organic carbon diagnostics, health score ring, nutrient charts, deficiencies, and history.
- **Weather Intelligence:** Location lookup with real API integration (`WEATHER_API_KEY`); transparently reports when no live key is configured instead of fabricating live weather.
- **Smart Irrigation:** Simulated sensor mode, water scheduling, moisture & consumption analytics.
- **Fertilizer Assistant:** Deficiency detection, fertilizer categories, organic alternatives, and safety timing (no unsupported exact chemical dosages).
- **Farm Management:** Multiple farms, crop cycles, sowing/harvest dates, and task reminders.
- **Market Prices:** Mandi price comparison charts with clearly labelled sample reference data.
- **Reports & Analytics:** One-click PDF export for 6 report types via `jsPDF` + `jspdf-autotable`.
- **Admin Control Panel:** Role-based system overview, AI service status, disease distribution chart, and user activation/role management.

## Demo Accounts (Seeded Automatically on First Run)

| Role | Email | Password |
| :--- | :--- | :--- |
| Farmer | `farmer@agrimind.demo` | `Demo@1234` |
| Agricultural Expert | `expert@agrimind.demo` | `Demo@1234` |
| Admin | `admin@agrimind.demo` | `Admin@1234` |

## Prerequisites

- **Node.js** 18+ and npm
- **Java JDK 21** and Maven 3.9+
- **Python 3.10+**
- Optional: **MySQL 8+** (default dev profile uses persistent H2 in MySQL compatibility mode so it runs with zero DB setup)

## Quick Start

### 1. Environment Variables
Copy `.env.example` values into `frontend/.env`, `backend/.env`, and `ai-service/.env` as needed. Never commit real secret keys.

### 2. Start Python AI Service (Port 8000)
```bash
cd ai-service
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000
```

### 3. Start Spring Boot Backend (Port 8080)
```bash
cd backend
mvn spring-boot:run -DskipTests
```
To use **MySQL 8+** instead of H2:
1. Run `database/schema.sql` and optionally `database/seed.sql`.
2. Start with `SPRING_PROFILES_ACTIVE=mysql` and set `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.

### 4. Start Frontend (Port 5173)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Documentation

- [Complete End-to-End Application Workflow](docs/COMPLETE_APPLICATION_WORKFLOW.md) — Architecture, Mermaid diagrams (System, Farmer, Admin, Expert, Data-Flow, ER, Auth/RBAC), all 18 feature workflows, and verified API reference.
- [Cloud Deployment Guide](DEPLOYMENT.md) — Step-by-step instructions for Aiven MySQL, Render (Docker), and Vercel.

## Honesty & Safety Notes
- AI disease screening and crop suitability outputs transparently indicate the active model type (including Demo/Fallback mode when a trained Keras CNN is absent).
- Market prices and initial seeded dashboard records are clearly labelled as sample/demo data.
- Weather Intelligence never fabricates live weather data when `WEATHER_API_KEY` is not set.
- Fertilizer Assistant suggests nutrient categories and organic options rather than unsupported exact chemical dosages.
