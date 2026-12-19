# AgriMind — Public Cloud Deployment Guide

This guide walks you through deploying **AgriMind** to free/managed public cloud infrastructure using:
- **Database:** Aiven MySQL 8+
- **AI Service (Python FastAPI):** Render (Docker)
- **Backend (Java Spring Boot):** Render (Docker)
- **Frontend (React + Vite):** Vercel

> **Important Security Rule:** Never commit `.env` files, database passwords, or `JWT_SECRET` values to GitHub. All secrets are configured inside Aiven, Render, and Vercel dashboards.

---

## Step 1 — Push Code to GitHub

1. Create a new **private or public** repository on GitHub (e.g., `agrimind`).
2. Confirm `.gitignore` is present in the root folder so `.env`, `backend/data/`, `frontend/node_modules/`, and `frontend/dist/` are ignored.
3. Run inside the project root:
   ```bash
   git init
   git add .
   git status   # verify NO .env files or real passwords are listed
   git commit -m "Prepare AgriMind for cloud deployment"
   git branch -M main
   git remote add origin https://github.com/<your-username>/agrimind.git
   git push -u origin main
   ```

---

## Step 2 — Provision Aiven MySQL Database

1. Sign in to [Aiven Console](https://console.aiven.io/) and click **Create service**.
2. Choose **MySQL**, pick a cloud region close to Singapore (to minimize latency to Render Singapore), and choose the **Free** plan.
3. Once status shows **Running**, copy these connection details:
   - **Host:** e.g. `mysql-xxxx.aivencloud.com`
   - **Port:** e.g. `12345`
   - **User:** `avnadmin`
   - **Password:** *(copy from Aiven dashboard)*
   - **Database name:** `defaultdb` (or create `agrimind_db`)
4. Build your JDBC URL for Spring Boot:
   ```text
   jdbc:mysql://<HOST>:<PORT>/<DATABASE>?sslMode=REQUIRED&serverTimezone=UTC&useUnicode=true&characterEncoding=UTF-8
   ```
5. *(Optional)* Hibernate is configured with `JPA_DDL_AUTO=update` in `application-mysql.yml`, so all tables and demo seed records are created automatically on first backend boot. You can also import `database/schema.sql` manually first if preferred, then set `JPA_DDL_AUTO=validate`.

---

## Step 3 — Deploy AI Service (FastAPI) on Render

1. Sign in to [Render](https://dashboard.render.com/).
2. Click **New → Web Service** and connect your GitHub `agrimind` repository.
3. Configure:
   - **Name:** `agrimind-ai-service`
   - **Root Directory:** `ai-service`
   - **Runtime:** `Docker` (uses `ai-service/Dockerfile`)
   - **Region:** `Singapore` (same as Aiven/Backend)
   - **Health Check Path:** `/health`
4. Set Environment Variables:
   - `MODEL_DIR` = `/app/models`
   - `CORS_ORIGINS` = `https://<your-vercel-app>.vercel.app,https://<your-backend>.onrender.com` *(you can update this after Steps 4 & 5)*
5. Deploy and note the public URL: `https://agrimind-ai-service.onrender.com`
6. Verify:
   ```bash
   curl https://agrimind-ai-service.onrender.com/health
   ```

---

## Step 4 — Deploy Backend (Spring Boot) on Render

1. Generate a secure Base64 `JWT_SECRET` (at least 64 random bytes):
   - **PowerShell:**
     ```powershell
     $b = New-Object byte[] 64; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($b); [Convert]::ToBase64String($b)
     ```
   - **macOS / Linux:**
     ```bash
     openssl rand -base64 64 | tr -d '\n'
     ```
2. On Render, click **New → Web Service** and connect the same `agrimind` repository.
3. Configure:
   - **Name:** `agrimind-backend`
   - **Root Directory:** `backend`
   - **Runtime:** `Docker` (uses `backend/Dockerfile`)
   - **Region:** `Singapore`
   - **Health Check Path:** `/api/health`
4. Set Environment Variables:
   | Key | Value |
   | :--- | :--- |
   | `SPRING_PROFILES_ACTIVE` | `mysql` |
   | `JPA_DDL_AUTO` | `update` |
   | `SEED_ENABLED` | `true` *(set to `false` after initial seed if desired)* |
   | `DB_URL` | `jdbc:mysql://<HOST>:<PORT>/<DATABASE>?sslMode=REQUIRED&serverTimezone=UTC&useUnicode=true&characterEncoding=UTF-8` |
   | `DB_USERNAME` | `<AIVEN_USER>` |
   | `DB_PASSWORD` | `<AIVEN_PASSWORD>` |
   | `JWT_SECRET` | `<GENERATED_BASE64_SECRET>` |
   | `JWT_EXPIRATION_MS` | `86400000` |
   | `AI_SERVICE_URL` | `https://agrimind-ai-service.onrender.com` |
   | `CORS_ALLOWED_ORIGINS` | `https://<your-vercel-app>.vercel.app,https://*.vercel.app` |
   | `UPLOAD_DIR` | `/app/data/uploads` |
   | `WEATHER_API_KEY` | *(optional — Open-Meteo works automatically without a key)* |
5. *(Note on Uploaded Images)* Render free-tier containers use an **ephemeral filesystem**. Uploaded leaf images are stored safely in `/app/data/uploads` for screening, and prediction history/metadata is persisted in Aiven MySQL. For permanent image archival across redeploys, attach a Render Persistent Disk mounted at `/app/data/uploads` or switch storage to S3/Cloudinary.
6. Deploy and note the public URL: `https://agrimind-backend.onrender.com`
7. Verify:
   ```bash
   curl https://agrimind-backend.onrender.com/api/health
   ```
   Confirm `"status":"UP"` and `"aiService":{"status":"UP",...}`.

---

## Step 5 — Deploy Frontend (React + Vite) on Vercel

1. Sign in to [Vercel](https://vercel.com/) and click **Add New → Project**.
2. Import your GitHub `agrimind` repository.
3. Configure:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `frontend`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variables:
   - `VITE_API_BASE_URL` = `https://agrimind-backend.onrender.com/api`
   - `VITE_AI_SERVICE_URL` = `https://agrimind-ai-service.onrender.com`
5. Click **Deploy** (uses `frontend/vercel.json` for SPA route rewrites & security headers).
6. Once deployed, copy your Vercel URL (e.g., `https://agrimind.vercel.app`).
7. Go back to **Render** and update:
   - `agrimind-backend` → `CORS_ALLOWED_ORIGINS` = `https://agrimind.vercel.app,https://*.vercel.app`
   - `agrimind-ai-service` → `CORS_ORIGINS` = `https://agrimind.vercel.app,https://agrimind-backend.onrender.com`

---

## Step 6 — Production Verification Checklist

- [ ] `GET https://agrimind-ai-service.onrender.com/health` returns `UP`
- [ ] `GET https://agrimind-backend.onrender.com/api/health` returns `UP` with `aiService.status = UP`
- [ ] Register a new farmer account on the Vercel URL and verify it persists in Aiven MySQL
- [ ] Login as Farmer, verify `/dashboard`, `/dashboard/weather` (live Open-Meteo), `/dashboard/crop-recommendation` (ML RF), and `/dashboard/disease-detection` (leaf image upload)
- [ ] Verify Farmer receives `403` on Admin endpoints
- [ ] Login as Admin (`admin@agrimind.demo` / `Admin@1234`) and verify `/admin` panel loads live statistics from MySQL
- [ ] Refresh nested routes like `/dashboard/disease-detection` directly in the browser (confirms Vercel SPA rewrite works)
- [ ] Change seeded demo passwords immediately after exhibition/testing if exposing publicly
