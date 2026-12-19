# AgriMind — Complete End-to-End Application Workflow Documentation

> **Repository:** https://github.com/YogaVarshini03/AgriMind-AI-Smart-Farming  
> **Live Website (Vercel):** https://agri-mind-ai-smart-farmingh.vercel.app/  
> **Backend API (Render):** https://agrimind-backend-krbr.onrender.com/api  
> **AI/ML Service (Render):** https://agrimind-ai-service-nwan.onrender.com  
> **Database:** Aiven MySQL 8.4 (`defaultdb`, SSL `REQUIRED`) / H2 MySQL-mode (local dev)

This document was authored strictly by inspecting the actual AgriMind source code (`frontend/`, `backend/`, `ai-service/`, and `database/schema.sql`). No unimplemented APIs, tables, or features have been invented.

---

## Implementation Status Matrix

| # | Feature | Status | Notes |
| :--- | :--- | :--- | :--- |
| 1 | User Registration & Login | **Implemented** | JWT + BCrypt + duplicate email/phone protection (`409`) |
| 2 | Forgot Password (OTP) | **Partially Implemented / Demo** | Full DB-backed OTP hashing/expiry/reset flow; returns `demoOtp` in API response because SMTP mail is not configured |
| 3 | Farmer Dashboard | **Implemented** | Live KPIs, charts, tasks, predictions; weekly weather preview chart uses illustrative sample data |
| 4 | Admin Dashboard | **Implemented** | RBAC-protected (`hasRole('ADMIN')`), user status/role management, AI health check, distribution charts |
| 5 | Expert Dashboard | **Partially Implemented** | `EXPERT` role exists in DB, signup, and Admin stats; **no separate `/expert` route or controller** — experts currently share `/dashboard/*` |
| 6 | Farm Management | **Implemented** | Create/list/delete farms (`farms`) & task reminders (`farming_tasks`) |
| 7 | Crop Management | **Implemented** | Add/list/delete active crop cycles linked to farms (`crops`) |
| 8 | AI Crop Recommendation | **Implemented** | Live Scikit-learn Random Forest model (`crop_recommender.joblib`) + rule-based offline fallback |
| 9 | Plant Disease Detection | **Implemented (Screening / Demo Model)** | Multipart upload + OpenCV/RF screening (`spectral-cv-rf`, `isDemoModel: true`), optional Keras CNN hook; Render free-tier uploads are ephemeral |
| 10 | Soil Analysis | **Implemented** | Calls FastAPI `/analyze/soil` + local agronomic banding fallback; persists history in `soil_analysis` |
| 11 | Weather Information | **Implemented (External API Dependent)** | Uses live free Open-Meteo geocoding + 7-day forecast API; honestly reports `OFFLINE_UNAVAILABLE` from restricted cloud IPs |
| 12 | Smart Irrigation | **Implemented (Simulated Sensor Mode)** | Full CRUD schedule & water analytics persisted in `irrigation_records` (`is_simulated_sensor = true`) |
| 13 | Fertilizer Recommendation | **Implemented** | Deficiency detection, fertilizer categories, organic alternatives & timing (intentionally no unsupported exact chemical dosages) |
| 14 | Market Price Information | **Implemented (Sample Data)** | Filterable & charted from `market_prices` (`is_sample_data = true`) |
| 15 | Notifications & Alerts | **Implemented** | Persistent DB alerts, unread badge, mark-read & mark-all-read |
| 16 | Reports & Analytics | **Implemented** | 6 client-side PDF exports generated via `jsPDF` + `jspdf-autotable` from live API data |
| 17 | User Profile & Settings | **Implemented** | DB-backed profile update, EN/TA/HI language switcher, dark/light theme toggle |
| 18 | Help & Support | **Demo / UI-only** | FAQs and Kisan Call Centre contacts work; message submission displays a demo confirmation toast (no backend ticket API/table) |

---

## 1. Complete System Architecture Diagram

```mermaid
flowchart TB
    User["Farmer / Expert / Admin Browser"]

    subgraph Vercel["Vercel (Production CDN)"]
        FE["React 18 + Vite + Tailwind + Framer Motion + Recharts<br/>frontend/src/*"]
    end

    subgraph RenderBE["Render (Docker - Singapore)"]
        BE["Spring Boot 3.4 REST API<br/>Spring Security + JWT + BCrypt<br/>Port 10000 (dynamic $PORT)"]
        FS["Local Ephemeral Disk<br/>/app/data/uploads"]
    end

    subgraph RenderAI["Render (Docker - Singapore)"]
        AI["Python 3.11 + FastAPI<br/>OpenCV + Scikit-learn + Joblib<br/>Port $PORT"]
        Models["Bundled Models<br/>crop_recommender.joblib<br/>disease_leaf_clf.joblib<br/>(Optional: plant_disease_cnn.keras)"]
    end

    subgraph Aiven["Aiven Cloud (Singapore)"]
        DB[("MySQL 8.4 (defaultdb)<br/>sslMode=REQUIRED<br/>15 Tables")]
    end

    ExtWeather["Open-Meteo Public API<br/>(Geocoding + 7-Day Forecast)"]

    User --> FE
    FE -->|"HTTPS JSON / Multipart<br/>Authorization: Bearer JWT"| BE
    BE -->|"JDBC over SSL"| DB
    BE -->|"Save temp image copy"| FS
    BE -->|"HTTP REST / Multipart<br/>AI_SERVICE_URL"| AI
    AI --> Models
    BE -->|"HTTPS GET"| ExtWeather
```

---

## 2. Frontend → Backend → AI → Database Data-Flow Diagram

```mermaid
flowchart LR
    UI["React Page<br/>(e.g. DiseaseDetectionPage.jsx)"]
    API["frontend/src/lib/api.js<br/>(fetch + Bearer JWT)"]
    SEC["JwtAuthenticationFilter<br/>+ SecurityConfig"]
    CTRL["Spring Boot Controller<br/>(e.g. DiseaseController)"]
    SVC["AiClientService / AuthService / WeatherService"]
    PY["FastAPI AI Service<br/>(main.py)"]
    REPO["Spring Data JPA Repository"]
    MYSQL[("MySQL / H2 Database")]

    UI --> API --> SEC --> CTRL
    CTRL --> SVC
    SVC -->|"POST /predict/disease<br/>/predict/crop<br/>/analyze/soil"| PY
    PY -->|"JSON result or fallback"| SVC
    CTRL --> REPO --> MYSQL
    MYSQL --> REPO --> CTRL --> UI
```

---

## 3. Farmer Workflow Diagram

```mermaid
flowchart TD
    Start["Visit / (LandingPage)"] --> Auth{"Has Account?"}
    Auth -->|No| Reg["POST /api/auth/register<br/>(FARMER role)"]
    Auth -->|Yes| Log["POST /api/auth/login"]
    Reg --> Dash["/dashboard (DashboardPage)"]
    Log --> Dash

    Dash --> CropRec["/dashboard/crop-recommendation<br/>ML Top 5 Crops"]
    Dash --> Disease["/dashboard/disease-detection<br/>Upload Leaf Image → PDF"]
    Dash --> Soil["/dashboard/soil<br/>NPK / pH Health Score"]
    Dash --> Fert["/dashboard/fertilizer<br/>Categories & Organic Options"]
    Dash --> Weather["/dashboard/weather<br/>Open-Meteo 7-Day Forecast"]
    Dash --> Irr["/dashboard/irrigation<br/>Schedule & Water Analytics"]
    Dash --> Farms["/dashboard/farms<br/>Farms, Crops & Tasks"]
    Dash --> Market["/dashboard/market<br/>Sample Mandi Prices"]
    Dash --> Reports["/dashboard/reports<br/>6 Downloadable PDFs"]
    Dash --> Settings["/dashboard/settings<br/>Profile, EN/TA/HI, Theme"]
```

---

## 4. Admin Workflow Diagram

```mermaid
flowchart TD
    AdminLogin["/login (role = ADMIN)"] --> AdminGuard{"ProtectedRoute<br/>roles=['ADMIN']"}
    AdminGuard -->|Valid| AdminPanel["/admin (AdminPage)"]
    AdminGuard -->|Not ADMIN| Redirect["Redirect to /dashboard"]
    AdminPanel --> Overview["GET /api/admin/overview<br/>Users, Farms, Predictions, AI Status"]
    AdminPanel --> Users["GET /api/admin/users<br/>Directory & Role Donut Chart"]
    Users --> Toggle["PATCH /api/admin/users/{id}/status<br/>Activate / Suspend"]
    Users --> RoleChange["PATCH /api/admin/users/{id}/role<br/>FARMER / EXPERT / ADMIN"]
    AdminPanel --> Shared["Also has full access to /dashboard/*"]
```

---

## 5. Expert Workflow Diagram

```mermaid
flowchart TD
    ExpAuth["Register/Login with role = EXPERT"] --> ExpGuard{"ProtectedRoute"}
    ExpGuard --> SharedDash["/dashboard/*<br/>(Shared Farmer/Agronomy Workspace)"]
    ExpGuard -.->|"Attempt /admin → HTTP 403"| Blocked["Redirected to /dashboard"]
    SharedDash --> RefLib["/dashboard/crop-health<br/>Disease Reference Library"]
    SharedDash --> Screen["/dashboard/disease-detection<br/>Leaf Screening & PDF Reports"]
    SharedDash --> SoilFert["/dashboard/soil & /fertilizer"]
```

> **Honest Note:** A separate dedicated `/expert` review dashboard or farmer-ticket queue is **not yet implemented** in the codebase. `EXPERT` users currently have the same UI routes as `FARMER` users and are counted separately in `AdminController.overview()` (`totalExperts`).

---

## 6. Authentication & Role-Based Access (RBAC) Workflow

```mermaid
sequenceDiagram
    participant C as React Client (AppContext)
    participant F as JwtAuthenticationFilter
    participant A as AuthController / AuthService
    participant DB as MySQL (users, roles, notifications)

    C->>A: POST /api/auth/register or /login
    A->>DB: Lookup/insert user (BCrypt password_hash)
    Note over A: Public signup blocks self-escalation to ADMIN<br/>(maps ADMIN → FARMER)
    A-->>C: { token: JWT (HS256, 24h), user: UserDto }
    C->>C: Save token (localStorage or sessionStorage)
    C->>F: Request with Authorization: Bearer <JWT>
    F->>F: Validate signature & expiry (JwtService)
    F->>DB: Load UserDetails & ROLE_<name>
    alt Path is /api/admin/** and role != ADMIN
        F-->>C: HTTP 403 Forbidden
    else Missing/invalid JWT on protected route
        F-->>C: HTTP 401 Unauthorized
    else Authorized
        F-->>C: Forward to Controller
    end
```

- **Public Endpoints:** `OPTIONS /**`, `/api/health`, `/api/auth/**`, `/api/public/**`, `/h2-console/**` (disabled under `mysql` profile).
- **Admin-Only Endpoints:** `/api/admin/**` (enforced by both `SecurityConfig` and `@PreAuthorize("hasRole('ADMIN')")`).
- **All Other `/api/**` Endpoints:** Require valid authenticated JWT (`FARMER`, `EXPERT`, or `ADMIN`).
- **Logout:** Client-side `clearToken()` removes JWT and cached user object from storage and redirects to `/login`.

---

## 7. Database Relationship Overview (15 Tables)

Source: `database/schema.sql`

```mermaid
erDiagram
    roles ||--o{ users : "role_id"
    users ||--o{ farms : "user_id"
    users ||--o{ disease_predictions : "user_id"
    users ||--o{ soil_analysis : "user_id"
    users ||--o{ crop_recommendations : "user_id"
    users ||--o{ weather_records : "user_id (nullable)"
    users ||--o{ irrigation_records : "user_id"
    users ||--o{ fertilizer_records : "user_id"
    users ||--o{ farming_tasks : "user_id"
    users ||--o{ notifications : "user_id"

    farms ||--o{ crops : "farm_id"
    farms ||--o{ disease_predictions : "farm_id (nullable)"
    farms ||--o{ soil_analysis : "farm_id (nullable)"
    farms ||--o{ irrigation_records : "farm_id (nullable)"
    farms ||--o{ fertilizer_records : "farm_id (nullable)"
    farms ||--o{ farming_tasks : "farm_id (nullable)"

    password_reset_otps
    crop_diseases
    market_prices
```

All user-owned records cascade on user delete (`ON DELETE CASCADE`), while optional `farm_id` foreign keys use `ON DELETE SET NULL` so history persists if a farm is deleted.

---

## 8. Feature-by-Feature End-to-End Workflows (18 Features)

### 1. User Registration & Login
- **User Action:** Fill signup form (`/register`) or login with email/phone + password (`/login`).
- **Frontend:** `RegisterPage.jsx`, `LoginPage.jsx`, `AppContext.jsx`, `lib/api.js`.
- **API Endpoints:** `POST /api/auth/register`, `POST /api/auth/login`.
- **Backend:** `AuthController` → `AuthService` → `JwtService`, `PasswordEncoder` (BCrypt).
- **AI Service:** None.
- **Tables:** `roles`, `users`, `notifications` (welcome alert created on signup).
- **Processing Logic:** Validates fields via Jakarta Validation; rejects duplicate email/phone (`409`); forces public `ADMIN` signup down to `FARMER`; hashes password with BCrypt; checks `is_active` flag; returns signed HS256 JWT (24h expiry).
- **Response:** `{ token, user: UserDto }`.
- **UI Shown:** Password strength bar, demo quick-fill buttons (`Farmer`, `Expert`, `Admin`), success redirect to `/dashboard` or `/admin`.
- **Error Handling:** Inline alert + toast for `400` validation errors, `401` invalid credentials, `403` suspended account, `409` duplicate account.

### 2. Forgot Password
- **User Action:** Enter email → verify 6-digit OTP → set new password.
- **Frontend:** `ForgotPasswordPage.jsx`.
- **API Endpoints:** `POST /api/auth/forgot-password`, `POST /api/auth/verify-otp`, `POST /api/auth/reset-password`.
- **Backend:** `AuthController` → `AuthService`.
- **AI Service:** None.
- **Tables:** `password_reset_otps`, `users`.
- **Processing Logic:** Generates 6-digit `SecureRandom` OTP, stores BCrypt hash with 10-min expiry, verifies & marks `used = true`, updates `users.password_hash`.
- **Response:** `{ message, demoMode: true, demoOtp, expiresInMinutes }` (if email exists).
- **UI Shown:** 3-step wizard + success confirmation screen; displays Demo Mode OTP banner since SMTP is not configured.
- **Error Handling:** Returns generic message for unknown emails (prevents enumeration); `400` for expired/invalid OTP.

### 3. Farmer Dashboard
- **User Action:** Land on `/dashboard` after login.
- **Frontend:** `DashboardPage.jsx` inside `DashboardLayout.jsx`.
- **API Endpoint:** `GET /api/dashboard/summary` (`@Transactional(readOnly = true)`).
- **Backend:** `DashboardController`.
- **AI Service:** None directly (reads persisted prediction summaries).
- **Tables:** `farms`, `crops`, `disease_predictions`, `soil_analysis`, `irrigation_records`, `farming_tasks`, `notifications`.
- **Processing Logic:** Sums total farm area (falls back to `users.land_size_acres`), averages crop health scores, counts non-`NONE` severity alerts, fetches latest soil moisture, irrigation status, unread notifications, top 5 predictions, top 5 tasks, and top 6 crops.
- **Response:** Aggregated summary JSON with `isSampleDataIncluded: true`.
- **UI Shown:** 4 primary KPI cards, 3 secondary status cards, Crop Health BarChart, illustrative Weekly Weather preview AreaChart, recent predictions & upcoming tasks lists.
- **Error Handling:** Skeleton loader during fetch; graceful empty-state messages when no crops/scans exist.

### 4. Admin Dashboard
- **User Action:** View platform metrics, disease chart, role breakdown, suspend/activate users, change roles.
- **Frontend:** `AdminPage.jsx` (`ProtectedRoute roles={['ADMIN']}`).
- **API Endpoints:** `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/{id}/status`, `PATCH /api/admin/users/{id}/role`.
- **Backend:** `AdminController` → `AiClientService.checkHealth()`.
- **AI Service:** `GET /health`.
- **Tables:** `users`, `roles`, `farms`, `disease_predictions`, `soil_analysis`, `crop_recommendations`.
- **Processing Logic:** Counts users by role/active status, groups predictions by disease name, checks FastAPI `/health`.
- **Response:** Overview KPIs, `diseaseDistribution`, `aiServiceStatus`, and `UserDto[]`.
- **UI Shown:** KPI cards, Disease Distribution BarChart, User Role Breakdown PieChart, interactive User Management table.
- **Error Handling:** `403` for non-admin roles; `404`/`400` for missing user/invalid role; toast error feedback.

### 5. Expert Dashboard
- **Status:** **Partially Implemented** (role exists in `roles`, `users`, and Admin counts; no separate `/expert` route or backend controller).
- **Actual Workflow:** Users with `role = EXPERT` sign in through `/login`, access all `/dashboard/*` tools (including Disease Reference Library at `/dashboard/crop-health`), and receive `403` on `/api/admin/**`.

### 6. Farm Management
- **User Action:** Add/delete farms and add/toggle/delete task reminders.
- **Frontend:** `FarmsPage.jsx`.
- **API Endpoints:** `GET /api/farms`, `POST /api/farms`, `DELETE /api/farms/{id}`, `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/{id}/toggle`, `DELETE /api/tasks/{id}`.
- **Backend:** `FarmController`, `TaskController`.
- **AI Service:** None.
- **Tables:** `farms`, `farming_tasks`.
- **Processing Logic:** Strictly scopes all reads/deletes/toggles to `currentUser.getCurrentUser().getId()`.
- **Response:** Farm/task JSON objects or `{ deleted: true }`.
- **UI Shown:** Three-column creation forms, farm cards grid, interactive task checklist.
- **Error Handling:** `404` if record missing or belongs to another user; form validation + toast errors.

### 7. Crop Management
- **User Action:** Add/delete active crop cycles under a chosen farm.
- **Frontend:** `FarmsPage.jsx` (also summarized on `DashboardPage.jsx` and `CropHealthPage.jsx`).
- **API Endpoints:** `GET /api/farms/crops`, `POST /api/farms/crops`, `DELETE /api/farms/crops/{cropId}`.
- **Backend:** `FarmController`.
- **AI Service:** None.
- **Tables:** `crops`, `farms`.
- **Processing Logic:** Verifies target farm belongs to current user; defaults status to `GROWING` and health score to `86.0`.
- **Response:** Crop list/object with `farmName`, sowing/harvest dates, area, health score.
- **UI Shown:** Active Crops list with delete actions and health summary on dashboard charts.
- **Error Handling:** Requires selecting a farm; returns `404` if unauthorized/missing.

### 8. AI Crop Recommendation
- **User Action:** Choose a soil preset (`Paddy Delta`, `Dryland Pulses`, `Garden Loam`) or enter N, P, K, pH, temp, humidity, rainfall, soil type, season, location.
- **Frontend:** `CropRecommendationPage.jsx`.
- **API Endpoints:** `POST /api/crop-recommendation`, `GET /api/crop-recommendation/history`.
- **Backend:** `CropRecommendationController` → `AiClientService.predictCrop()`.
- **AI Service:** `POST /predict/crop` → `crop_model.py` (`crop_recommender.joblib` Scikit-learn Random Forest).
- **Tables:** `crop_recommendations` (stores full JSON array in `results_json`).
- **Processing Logic:** Validates ranges; calls FastAPI for top-5 suitability ranking; persists input + output JSON + `model_type`.
- **Response:** `{ modelType, recommendations: [top 5], id, createdAt }`.
- **UI Shown:** Horizontal Suitability BarChart + top 5 ranked crop cards (with growing period & water requirement) + history table. Clear disclaimer that suitability % ≠ guaranteed yield.
- **Error Handling:** If FastAPI is unreachable, `AiClientService` returns a clearly labelled `offline-rule-demo` fallback (`isDemoMode: true`).

### 9. Plant Disease Detection
- **User Action:** Drag-and-drop or capture a crop leaf image, select crop type & optional farm, click **Analyze Crop**, inspect results, drag before/after contrast slider, export PDF.
- **Frontend:** `DiseaseDetectionPage.jsx`.
- **API Endpoints:** `POST /api/disease/predict` (multipart), `GET /api/disease/history`, `GET /api/disease/catalog`.
- **Backend:** `DiseaseController` → `AiClientService.predictDisease()`.
- **AI Service:** `POST /predict/disease` → `disease_model.py` (`spectral-cv-rf` using OpenCV + `disease_leaf_clf.joblib`, or TensorFlow CNN if `plant_disease_cnn.keras` is supplied).
- **Tables:** `disease_predictions`, `crop_diseases`, `notifications` (creates alert if severity is `MEDIUM`/`HIGH`).
- **Processing Logic:** Validates MIME type (`JPG/PNG/WEBP`) and size (`≤10 MB`); writes sanitized UUID filename to `UPLOAD_DIR`; forwards bytes to FastAPI; persists prediction and metadata.
- **Response:** `detectedCrop`, `predictedDisease`, `confidenceScore`, `cropHealthStatus`, `severity`, `leafHealthScore`, `modelType`, `isDemoModel`, `description`, `recommendedTreatment`, `organicOptions`, `chemicalInfo`, `preventiveMeasures`.
- **UI Shown:** Scan-line animation, ScoreRing, interactive contrast slider, organic & safety cards, history table with PDF download.
- **Error Handling:** `400` for unsupported/empty files, `413` for >10 MB; if FastAPI is offline, returns `offline-demo-mode` with `confidenceScore: 0.0` (never fakes a diagnosis). Note: Render free-tier `/app/data/uploads` disk is ephemeral.

### 10. Soil Analysis
- **User Action:** Enter target crop, soil type, pH, organic carbon, N, P, K, and moisture %.
- **Frontend:** `SoilAnalysisPage.jsx`.
- **API Endpoints:** `POST /api/soil/analyze`, `GET /api/soil/history`.
- **Backend:** `SoilController` → `AiClientService.analyzeSoil()`.
- **AI Service:** `POST /analyze/soil` → `fertilizer_engine.py`.
- **Tables:** `soil_analysis`.
- **Processing Logic:** Computes nutrient status bands, deficiencies, pH alerts, soil health score (0–100), and improvement suggestions; persists record.
- **Response:** `{ soilHealthScore, deficiencies, recommendedCategories, organicAlternatives, status, id, createdAt }`.
- **UI Shown:** ScoreRing, NPK/Moisture BarChart, deficiency & improvement panels, history table.
- **Error Handling:** Falls back to identical local agronomic banding in `AiClientService.buildOfflineSoilFallback()` if FastAPI is unreachable.

### 11. Weather Information
- **User Action:** View default location weather (from profile district) or search any city/district.
- **Frontend:** `WeatherPage.jsx`.
- **API Endpoint:** `GET /api/weather?location=<query>`.
- **Backend:** `WeatherController` → `WeatherService`.
- **AI Service:** None.
- **Tables:** `weather_records` (stores live snapshots).
- **Processing Logic:** Geocodes query via `geocoding-api.open-meteo.com`, fetches current + 7-day daily forecast via `api.open-meteo.com`, derives heat/rain/wind/fungal alerts and spraying/irrigation advisories.
- **Response:** `{ location, dataSource: "OPEN_METEO_LIVE" | "OFFLINE_UNAVAILABLE", isLiveData, current, forecast, alerts, recommendations }`.
- **UI Shown:** KPI cards, alert banner, 7-day Temperature & Rain Probability AreaChart, daily breakdown cards, advisories.
- **Error Handling:** When Open-Meteo is unreachable (e.g., from Render's shared cloud IP), returns `OFFLINE_UNAVAILABLE` (`isLiveData: false`) with **no fabricated live readings**.

### 12. Smart Irrigation
- **User Action:** Log/schedule watering cycles, toggle status (`SCHEDULED` ↔ `COMPLETED`), delete records.
- **Frontend:** `IrrigationPage.jsx`.
- **API Endpoints:** `GET /api/irrigation`, `POST /api/irrigation`, `PATCH /api/irrigation/{id}/status`, `DELETE /api/irrigation/{id}`.
- **Backend:** `IrrigationController`.
- **AI Service:** None.
- **Tables:** `irrigation_records` (`is_simulated_sensor = true`).
- **Processing Logic:** Persists moisture, water liters, duration, method, and schedule scoped to current user.
- **Response:** Irrigation record list / updated entity.
- **UI Shown:** Simulated Sensor Mode banner, KPI stats, scheduling form, Water Usage BarChart, interactive history table.
- **Error Handling:** `404` for missing/unauthorized records; form validation + toast feedback.

### 13. Fertilizer Recommendation
- **User Action:** Enter crop, N, P, K, and soil pH.
- **Frontend:** `FertilizerPage.jsx`.
- **API Endpoints:** `POST /api/fertilizer/recommend`, `GET /api/fertilizer/history`.
- **Backend:** `FertilizerController` → `AiClientService.analyzeSoil()`.
- **AI Service:** `POST /analyze/soil` → `fertilizer_engine.py`.
- **Tables:** `fertilizer_records`.
- **Processing Logic:** Reuses soil nutrient banding engine to return **categories, organic alternatives, timing, and safety precautions** (intentionally no unsupported exact chemical dosages).
- **Response:** `{ deficiencies, recommendedCategories, organicAlternatives, applicationTiming, safetyPrecautions, id, createdAt }`.
- **UI Shown:** 4-card advisory grid + warning disclaimer banner + history list.
- **Error Handling:** Uses `AiClientService.buildOfflineSoilFallback()` if FastAPI is offline.

### 14. Market Price Information
- **User Action:** View indicative mandi prices and filter by crop name.
- **Frontend:** `MarketPage.jsx`.
- **API Endpoint:** `GET /api/market/prices?crop=<optional>`.
- **Backend:** `MarketController`.
- **AI Service:** None.
- **Tables:** `market_prices` (`is_sample_data = true`).
- **Processing Logic:** Queries all seeded prices or case-insensitive crop substring match.
- **Response:** `{ isSampleData: true, dataSourceNotice, items }`.
- **UI Shown:** Sample Reference Data banner, filter bar, Modal Price BarChart, comparison table.
- **Error Handling:** Gracefully handles empty filter matches.

### 15. Notifications & Alerts
- **User Action:** Click bell icon in header, mark individual or all alerts as read.
- **Frontend:** `DashboardLayout.jsx` (bell dropdown + unread badge).
- **API Endpoints:** `GET /api/notifications`, `PATCH /api/notifications/{id}/read`, `PATCH /api/notifications/read-all`.
- **Backend:** `NotificationController`.
- **AI Service:** None.
- **Tables:** `notifications`.
- **Processing Logic:** Alerts are automatically inserted on signup (`SYSTEM`) and when disease scans flag `MEDIUM`/`HIGH` severity (`DISEASE`).
- **Response:** `{ unreadCount, items }`.
- **UI Shown:** Unread red counter badge and scrollable dropdown panel.
- **Error Handling:** Silent fallback on initial bell load; `404` for unauthorized notification ID.

### 16. Reports & Analytics
- **User Action:** Click **Download PDF** on any of 6 report cards (or on Disease Detection results/history).
- **Frontend:** `ReportsPage.jsx` + `frontend/src/lib/pdf.js`.
- **API Endpoints Used:** Reuses `/api/dashboard/summary`, `/api/disease/history`, `/api/soil/history`, `/api/farms`, `/api/irrigation`, `/api/crop-recommendation/history`.
- **Backend / AI / Tables:** Read-only reuse of existing endpoints/tables (PDF rendering happens in-browser via `jsPDF` + `jspdf-autotable`).
- **UI Shown:** 6 report cards with loading spinners and success toasts; downloads formatted A4 PDF with AgriMind branding and disclaimer footer.
- **Error Handling:** Toast error message if fetching underlying data fails.

### 17. User Profile & Settings
- **User Action:** Update personal/farm profile fields, change language (`en`, `ta`, `hi`), toggle Light/Dark theme.
- **Frontend:** `SettingsPage.jsx`, `AppContext.jsx`, `lib/i18n.js`.
- **API Endpoints:** `GET /api/profile`, `PUT /api/profile`.
- **Backend:** `ProfileController`.
- **AI Service:** None.
- **Tables:** `users`.
- **Processing Logic:** Updates editable profile columns and `preferred_language`; syncs React context & `localStorage` (`agrimind_theme`, `agrimind_lang`, `agrimind_user`).
- **Response:** Updated `UserDto`.
- **UI Shown:** Editable profile form, language dropdown, appearance toggle card.
- **Error Handling:** Validation + toast notifications.

### 18. Help & Support
- **Status:** **Demo / UI-only** for message submission.
- **User Action:** Read FAQs, view Kisan Call Centre (`1800-180-1551`), submit support inquiry text.
- **Frontend:** `HelpPage.jsx`.
- **API / Backend / Tables:** None (client-side only; shows confirmation toast).

---

## 9. Complete Verified API Endpoint Reference

### Spring Boot Backend (`/api`)
| Method | Path | Auth | Controller |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | `HealthController` |
| `POST` | `/api/auth/register` | Public | `AuthController` |
| `POST` | `/api/auth/login` | Public | `AuthController` |
| `POST` | `/api/auth/forgot-password` | Public | `AuthController` |
| `POST` | `/api/auth/verify-otp` | Public | `AuthController` |
| `POST` | `/api/auth/reset-password` | Public | `AuthController` |
| `GET/PUT` | `/api/profile` | Auth | `ProfileController` |
| `GET` | `/api/dashboard/summary` | Auth | `DashboardController` |
| `POST` | `/api/disease/predict` | Auth | `DiseaseController` |
| `GET` | `/api/disease/history` | Auth | `DiseaseController` |
| `GET` | `/api/disease/catalog` | Auth | `DiseaseController` |
| `POST` | `/api/crop-recommendation` | Auth | `CropRecommendationController` |
| `GET` | `/api/crop-recommendation/history` | Auth | `CropRecommendationController` |
| `POST` | `/api/soil/analyze` | Auth | `SoilController` |
| `GET` | `/api/soil/history` | Auth | `SoilController` |
| `GET` | `/api/weather?location=` | Auth | `WeatherController` |
| `GET/POST` | `/api/irrigation` | Auth | `IrrigationController` |
| `PATCH` | `/api/irrigation/{id}/status` | Auth | `IrrigationController` |
| `DELETE` | `/api/irrigation/{id}` | Auth | `IrrigationController` |
| `POST` | `/api/fertilizer/recommend` | Auth | `FertilizerController` |
| `GET` | `/api/fertilizer/history` | Auth | `FertilizerController` |
| `GET/POST` | `/api/farms` | Auth | `FarmController` |
| `DELETE` | `/api/farms/{id}` | Auth | `FarmController` |
| `GET/POST` | `/api/farms/crops` | Auth | `FarmController` |
| `DELETE` | `/api/farms/crops/{cropId}` | Auth | `FarmController` |
| `GET/POST` | `/api/tasks` | Auth | `TaskController` |
| `PATCH` | `/api/tasks/{id}/toggle` | Auth | `TaskController` |
| `DELETE` | `/api/tasks/{id}` | Auth | `TaskController` |
| `GET` | `/api/market/prices?crop=` | Auth | `MarketController` |
| `GET` | `/api/notifications` | Auth | `NotificationController` |
| `PATCH` | `/api/notifications/{id}/read` | Auth | `NotificationController` |
| `PATCH` | `/api/notifications/read-all` | Auth | `NotificationController` |
| `GET` | `/api/admin/overview` | `ADMIN` | `AdminController` |
| `GET` | `/api/admin/users` | `ADMIN` | `AdminController` |
| `PATCH` | `/api/admin/users/{id}/status` | `ADMIN` | `AdminController` |
| `PATCH` | `/api/admin/users/{id}/role` | `ADMIN` | `AdminController` |

### Python FastAPI AI Service
| Method | Path | Purpose |
| :--- | :--- | :--- |
| `GET` | `/health` | AI service & model readiness check |
| `POST` | `/predict/disease` | Multipart leaf image screening (`spectral-cv-rf` / optional Keras CNN) |
| `POST` | `/predict/crop` | Top-5 ML crop recommendation (`crop_recommender.joblib`) |
| `POST` | `/analyze/soil` | Soil health score, deficiencies & fertilizer categories |
