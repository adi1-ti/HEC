# Assam Human–Elephant Conflict (HEC) Monitoring and Incident Mapping Platform

A responsive, field-operations conservation monitoring and research dashboard for tracking, analyzing, and documenting Human–Elephant Conflict across Assam's 27 districts.

> [!IMPORTANT]
> **CONSERVATION RESEARCH PLATFORM — NOT AN EMERGENCY DISPATCH SERVICE**
> This application is an analytical monitoring and historical incident mapping tool. It does **NOT** provide real-time automated emergency dispatch, live elephant telemetry tracking, or official forest patrol alerts. In immediate danger or active conflict situations, contact the **Assam Police & Emergency Helpline (112)** or the nearest **Divisional Forest Office (DFO)**.

---

## 1. Visual & Architectural Overview

The interface is inspired by high-density, field-operations command centers:
- **Palette**: Deep charcoal and forest-green night palette (`#070c0a`, `#0c1411`, `#101c17`), muted emerald/mint illumination (`#10b981`, `#34d399`), and purpose-driven status colors (amber for reports needing review, crimson for human casualties, cyan for field-verified reports).
- **Cartographic Focus**: Assam valley interactive Leaflet map using CartoDB Dark Matter tiles with standard OpenStreetMap attribution, real Assam coordinate boundaries, and distinctive markers distinguishing historical records from community submissions.
- **Data Density**: Summary metrics, hotspot district bar breakdowns, live IST operational clock, and four bottom analytical charts (yearly trends, monthly seasonal distribution, impact breakdown, and seasonal proportions).

---

## 2. Historical Dataset & Provenance

The historical dataset was analyzed from the research notebook `Project.ipynb` (Google Colab export).

### Statistical Synthesis (820 Total Documented Records, 2010–2024):
- **Districts Covered**: 27 districts in Assam (Tinsukia: 127, Udalguri: 116, Kamrup: 99, Goalpara: 89, Baksa: 56, Chirang: 55, Kokrajhar: 42, Golaghat: 36, Sivasagar: 29, Nagaon: 27, Dibrugarh: 26, Biswanath: 25, Karbi Anglong: 22, Hojai: 12, Jorhat: 12, Sonitpur: 12, Majuli: 8, Tamulpur: 6, Karimganj: 5, S_S_Mankachar: 4, Morigaon: 4, Lakhimpur: 2, Kamrup_Rural: 2, Charaideo: 1, Darrang: 1, Bongaigaon: 1, Nalbari: 1).
- **Villages & Locations**: 499 distinct villages, 509 unique geographical coordinates.
- **Impact Totals**:
  - **Human Fatalities**: 162
  - **Human Injuries**: 511
  - **Elephant Deaths**: 95 (electrocution, train strikes, retaliation)
  - **Elephant Injuries**: 29
  - **Crop Damage Events**: 807 (present in 98.4% of recorded incidents)
  - **Property Damage Events**: 780 (present in 95.1% of recorded incidents)
  - **Total Impact Score**: 2,384 occurrences
- **Temporal Patterns**:
  - Peaks during the **winter rice harvest (Nov–Dec–Jan)** with **337 incidents** as herds enter agrarian valleys to feed on ripening Sali paddy.
  - Monsoon peak (**264 incidents, 32.2%**) when Brahmaputra floodwaters submerge lowland sanctuaries, driving herds toward elevated tea gardens.
- **Data Sources**: Primary Field Surveys (276 records), Digboi Forest Division Elephant Corridor Study (40 records), The Sentinel Assam (36+ records), The Telegraph India (13 records), and regional investigative news reports.

### Excel File & Sample Point Transparency:
The raw 820-row file `Project Dataset.xlsx` referenced in the Colab notebook was not provided in the repository workspace. The application strictly maintains scientific integrity:
1. All aggregates, district rankings, and monthly/yearly trends display the **exact 820-row published figures** from the notebook.
2. The interactive map displays **verified sample coordinates** directly extracted from the notebook cells (35 verified points across Assam's major hotspots).
3. Once the complete `Project Dataset.xlsx` file is provided, all 820 individual rows can be ingested immediately into SQLite.

---

## 3. Machine Learning Experiments & Limitations

Pages 20–28 of the research notebook documented attempts to predict annual district conflict counts:

| Evaluated Model | Test MAE | Test RMSE | Test R² Score | Outcome |
| :--- | :---: | :---: | :---: | :--- |
| **Naive Baseline (Prior Year Count)** | **3.75** | **5.16** | **-0.95** | *Outperformed all ML models on MAE* |
| **Random Forest Regressor (n=200)** | 4.06 | 4.885 | -0.748 | Negative R² (worse than mean predictor) |
| **Decision Tree Regressor (depth=5)** | 4.112 | 5.311 | -1.066 | Negative R² |
| **Linear Regression (OLS)** | 4.434 | 5.314 | -1.069 | Negative R² |

### Why Did Models Yield Negative R²?
1. **Mathematical Meaning**: An $R^2 < 0$ indicates the model's predictions had greater residual variance than simply guessing the average incident count.
2. **Ecological Complexity**: Elephants move along landscape corridors driven by seasonal monsoon flooding, localized crop ripening, and human infrastructure barriers. A simple tabular lag of annual counts cannot capture spatial-ecological movement.
3. **Safety Protocol**: Because no pre-trained model artifact was supplied and evaluated notebook models exhibited negative $R^2$, **no synthetic predictions, simulated probabilities, or automated risk warnings are fabricated**. The system presents an explicit **"Model integration pending"** status and preserves a documented future REST API interface (`POST /api/model/predict`).

---

## 4. Technology Stack

- **Frontend**: React 19, Vite, JavaScript, Leaflet 1.9, Chart.js & react-chartjs-2, Lucide Icons.
- **Backend**: Node.js v24, Express, SQLite (via `sql.js` WebAssembly engine — zero native compilation dependencies, zero secrets required), Multer for image evidence uploads.
- **Database**: Local SQLite for development or optional Supabase Postgres for report storage, with historical incidents kept separate and read-only.

### Supabase Auth and report workflow

Public reporters register with email/password, confirm their email when confirmation is enabled, then sign in to submit a report with incident type, Assam district, village/landmark, date/time, map coordinates, description, and optional photo. Reports begin as **Under Review**. A signed-in reporter can use **My Reports** to see their status timeline and official notes. Officials can request more information, verify, reject (with a reason), or close a report. Supabase photo evidence is stored in a private bucket and served with short-lived signed links. Public map markers round community coordinates to reduce location exposure. Historical records remain read-only. This is a monitoring workflow, not emergency dispatch; call 112 for immediate danger.

1. In Supabase, enable Email authentication and run `backend/supabase_schema.sql` in the SQL Editor. Re-run it after workflow schema changes to add the report history table and private evidence bucket/policies. The schema creates profiles, report tables, and RLS policies. Do not add a user-facing profile role editor.
2. Set `frontend/.env` to `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the publishable/anon key is intended for browser use). Set `backend/.env` to `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Set `USE_SUPABASE_DB=true` to store reports in Supabase; report API calls use the signed-in user's token and RLS, so a service role key is not needed. Otherwise reports use the existing local SQLite database while Supabase verifies identity.
3. After the official has registered and confirmed their account, promote them through the Supabase Dashboard using the trusted SQL Editor, for example:

   ```sql
   UPDATE public.profiles SET role = 'official', division = 'Udalguri Forest Division'
   WHERE email = 'official.name@example.com';
   ```

   For direct database access from a signed-in official, refresh the session after promotion so the profile-based role check is reflected. Never grant official status from registration metadata or a browser form. `ADMIN_EMAILS` is a server-side API allowlist; for direct RLS access, use `profiles.role` or trusted `app_metadata`.

4. Add the local `.env` files using the examples in the frontend and backend folders, start the backend and frontend as described below, then register a public account and separately promote an official account.

When Supabase Auth is configured, the API requires a verified bearer token for report submission and viewing. Reporters see only reports linked to their account; officials see the review queue. The SQL policies enforce the same access at the database. Local no-Supabase mode remains available for offline/demo development and should not be exposed as a production reporting service.

---

## 5. API Documentation

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health status, uptime, dataset coverage, and disclaimer |
| `GET` | `/api/historical-incidents` | Historical records with filters (`district`, `year`, `season`, `impact_type`, `search`) |
| `GET` | `/api/summary` | Colab 820-row aggregates, impact totals, monthly/seasonal counts, district rankings |
| `GET` | `/api/reports` | Sign-in required with Supabase; reporters see their own reports and officials see the review queue (`status`, `district`, `incident_type`) |
| `POST` | `/api/reports` | Submit new community incident report with validation and optional image upload |
| `PATCH` | `/api/reports/:id/status` | Official-only status update (`Under Review`, `Verified`, `Rejected`, `Closed`) with audit notes |
| `GET` | `/api/model/status` | Status of predictive model service, Colab evaluation benchmarks, and limitations |
| `POST` | `/api/model/predict` | Safe 503 fallback explaining disengagement of experimental predictions |

---

## 6. Local Setup and Running Instructions

### Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)

### Step 1: Clone or Navigate to the Project
```bash
cd C:\Users\aditi\.gemini\antigravity\scratch\assam-hec-monitor
```

### Step 2: Set Up & Start Backend Service
```bash
cd backend
npm install
npm run seed     # Initializes and seeds SQLite database
npm run dev      # Starts Express server on http://localhost:5000
```
Backend Health Check: `http://localhost:5000/api/health`

### Step 3: Set Up & Start Frontend Service (in a separate terminal)
```bash
cd frontend
npm install
npm run dev      # Starts Vite dev server on http://localhost:5173
```
Open your browser and navigate to: **`http://localhost:5173`**

---

## 7. Project Structure

```
assam-hec-monitor/
├── backend/
│   ├── data/
│   │   ├── dataset_aggregates.json       # Exact 820-record statistics from Colab
│   │   ├── historical_sample_records.json # Verified notebook coordinates
│   │   └── hec_database.sqlite           # SQLite database
│   ├── src/
│   │   ├── db.js                         # SQLite connection and query helpers
│   │   ├── seed.js                       # Database seeder
│   │   ├── server.js                     # Express API entrypoint
│   │   └── routes/
│   │       ├── historical.js             # /api/historical-incidents, /api/summary
│   │       ├── reports.js                # /api/reports, /api/reports/:id/status
│   │       └── model.js                  # /api/model/status, /api/model/predict
│   ├── uploads/                          # Uploaded incident evidence images
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx                # Operations header with live IST clock
│   │   │   ├── SafetyBanner.jsx          # Non-emergency advisory notice
│   │   │   ├── AssamMap.jsx              # Leaflet Dark Matter interactive map
│   │   │   ├── MetricCards.jsx           # Top impact metrics
│   │   │   ├── DistrictBars.jsx          # 27 Assam districts conflict hotspot bars
│   │   │   ├── ModelStatusCard.jsx       # Experimental model status pill
│   │   │   ├── QuickReportsPanel.jsx     # Recent community reports feed
│   │   │   └── TrendsCharts.jsx          # Chart.js analytics deck
│   │   ├── pages/
│   │   │   ├── OverviewDashboard.jsx     # Command center layout matching visual ref
│   │   │   ├── HistoricalMapPage.jsx     # Multi-filter interactive map explorer
│   │   │   ├── TrendsPage.jsx            # Deep-dive analytics and harvest narrative
│   │   │   ├── ReportIncidentPage.jsx    # Community form with map picker & geolocation
│   │   │   ├── AdminReviewPage.jsx       # Verification workflow & audit trail
│   │   │   ├── ModelMethodPage.jsx       # Colab ML evaluation & negative R² analysis
│   │   │   └── AboutSafetyPage.jsx       # Provenance, limitations & coexistence guide
│   │   ├── services/
│   │   │   └── api.js                    # Frontend API client
│   │   ├── App.jsx                       # Master page coordinator
│   │   └── index.css                     # Deep charcoal & forest operations styles
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
└── README.md
```
