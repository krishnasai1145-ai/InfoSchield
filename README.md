# 🛡️ InfoShield — AI-Powered Cybersecurity Platform

InfoShield is a full-stack cybersecurity platform that unifies threat detection, vulnerability assessment, incident management, and AI-driven security insights into a single dashboard.

## Features

| Feature | Description |
|---|---|
| **Threat Scans** | Scan URLs, IPs, domains, and file hashes via VirusTotal + AbuseIPDB |
| **AI Analysis** | Google Gemini-powered threat analysis and actionable recommendations |
| **Incident Management** | Create, track, and resolve security incidents with status workflows |
| **Vulnerability Reports** | Track CVEs with CVSS scoring and remediation tracking |
| **Live Dashboard** | Real-time stats, activity charts, and threat distribution visuals |
| **Activity Timeline** | 30-day scan history with risk-level trend charts |
| **Demo Mode** | Fully functional without API keys — uses heuristic analysis |

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + Recharts
- **Backend**: Python FastAPI + SQLAlchemy + aiosqlite
- **Auth**: JWT (HS256) + bcrypt password hashing
- **AI**: Google Gemini 1.5 Flash
- **Security APIs**: VirusTotal, AbuseIPDB

---

## Quick Start

### 1. Start the Backend

```powershell
# From the InfoSchield root:
.\start-backend.ps1
```

The backend starts at **http://localhost:8000**  
API docs available at **http://localhost:8000/api/docs**

### 2. Start the Frontend

Open a second terminal:

```powershell
.\start-frontend.ps1
```

The app opens at **http://localhost:5173**

### 3. Register & Log In

Navigate to `http://localhost:5173`, click **Create one**, and register your account. The first registered user becomes **admin**.

---

## API Keys (Optional)

InfoShield runs in demo mode without API keys — all features work with deterministic synthetic data. To enable live threat intelligence:

1. Copy `backend/.env.example` → `backend/.env`
2. Add your keys:

| Key | Source | Free Tier |
|---|---|---|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) | Yes |
| `VIRUSTOTAL_API_KEY` | [VirusTotal](https://www.virustotal.com/gui/join-us) | 500 req/day |
| `ABUSEIPDB_API_KEY` | [AbuseIPDB](https://www.abuseipdb.com/register) | 1,000 req/day |

3. Restart the backend — the health endpoint at `/api/health` shows which integrations are active.

---

## Project Structure

```
InfoSchield/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI app, middleware, routers
│   │   ├── config.py         # Settings from .env
│   │   ├── database.py       # Async SQLAlchemy + SQLite
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic request/response schemas
│   │   ├── routers/          # API endpoints
│   │   │   ├── auth.py       # Register, login, JWT
│   │   │   ├── scans.py      # Threat scanning
│   │   │   ├── incidents.py  # Incident CRUD
│   │   │   ├── vulnerabilities.py
│   │   │   ├── dashboard.py  # Aggregated stats
│   │   │   └── ai_insights.py
│   │   ├── services/
│   │   │   ├── ai_service.py    # Gemini AI + fallback analysis
│   │   │   └── scan_service.py  # VirusTotal + AbuseIPDB
│   │   └── utils/
│   │       └── auth.py          # JWT helpers, password hashing
│   ├── .env.example
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx            # Routes + auth guards
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx  # Main stats + charts
│   │   │   ├── Scans.tsx      # Scan form + history + details
│   │   │   ├── Incidents.tsx  # Incident tracker
│   │   │   ├── Vulnerabilities.tsx
│   │   │   ├── AIInsights.tsx # AI analysis interface
│   │   │   ├── Activity.tsx   # Timeline + trend charts
│   │   │   └── Settings.tsx   # Account + API key guide
│   │   ├── components/        # Layout, Sidebar, RiskBadge, RiskGauge
│   │   ├── services/api.ts    # Axios client + all API calls
│   │   ├── store/authStore.ts # Zustand auth state
│   │   └── types/index.ts     # TypeScript interfaces
│   └── package.json
│
├── start-backend.ps1
├── start-frontend.ps1
└── README.md
```

---

## API Reference

Base URL: `http://localhost:8000/api`

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/auth/register` | Create account |
| `POST` | `/auth/login` | Login, get JWT |
| `GET` | `/auth/me` | Current user |
| `POST` | `/scans/` | Run a threat scan |
| `GET` | `/scans/` | List scans |
| `GET` | `/dashboard/stats` | Dashboard metrics |
| `GET` | `/dashboard/activity` | Daily scan counts |
| `POST` | `/incidents/` | Create incident |
| `PATCH` | `/incidents/{id}` | Update incident |
| `GET` | `/vulnerabilities/` | List vulnerabilities |
| `POST` | `/ai/analyze` | AI security analysis |
| `GET` | `/ai/tips` | Security best practices |
| `GET` | `/health` | API health + feature flags |
