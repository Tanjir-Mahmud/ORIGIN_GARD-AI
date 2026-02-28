# 🛡️ Origin-Guard AI

> **AI-Powered Global Trade Compliance & Tariff Optimization Platform**

Origin-Guard AI is a full-stack, real-time trade compliance intelligence system that leverages **Google Gemini 2.0 Flash** and the **You.com Search API** to help global importers and exporters optimize tariffs, verify supply chain provenance, and achieve duty-free savings across multiple industry sectors.

---

## 📋 Table of Contents

- [What It Does](#-what-it-does)
- [System Architecture](#-system-architecture)
- [Tech Stack](#-tech-stack)
- [Backend: The Intelligence Engine](#-backend-the-intelligence-engine)
- [Frontend: The Dashboard](#-frontend-the-dashboard)
- [Core Logic & Data Flow](#-core-logic--data-flow)
- [AI Models & External APIs](#-ai-models--external-apis)
- [Database Schema](#-database-schema)
- [API Reference](#-api-reference)
- [How to Run](#-how-to-run)
- [Project Structure](#-project-structure)

---

## 🎯 What It Does

Origin-Guard AI solves a critical problem in international trade: **How can importers know if they qualify for a reduced (or 0%) tariff, and what do they need to change to get there?**

### Key Capabilities

| Feature | Description |
|---|---|
| **Live Tariff Intelligence** | Fetches real-time 2026 tariff rules, trade agreements, and Rules of Origin using the You.com Search API |
| **AI-Powered HS Code Mapping** | Uses Google Gemini 2.0 Flash to automatically identify the correct Harmonized System (HS) code for any product |
| **Multi-Sector Support** | Works across Apparel & Textiles, Electronics & Tech, Automotive, and Agriculture & Food |
| **Smart Sourcing Advisor** | AI-driven recommendations that calculate the exact percentage of local content needed to unlock 0% duty |
| **One-Click Tariff Optimization** | Instantly applies the AI's recommended sourcing adjustments to show projected savings |
| **3-Stage Verification Pipeline** | Simulates deep supply chain verification (PBI/DNA/Blockchain or sector-specific equivalents) |
| **AI Document Extraction** | Upload invoices, BOMs, or shipping manifests — Gemini extracts product data automatically |
| **Global Competitor Map** | Compares tariff rates across alternative sourcing countries |
| **Compliance Passport (PDF)** | Generates a downloadable customs-ready certificate with a verifiable QR code |
| **Real-Time Provenance Log** | Live audit trail showing every AI verification step |

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Vite)                   │
│                                                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌───────────────┐  │
│  │Executive │ │  Smart   │ │Competitor│ │ Verification  │  │
│  │Scorecard │ │ Sourcing │ │   Map    │ │   Pipeline    │  │
│  │          │ │ Advisor  │ │          │ │               │  │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └──────┬────────┘  │
│       │            │            │               │           │
│       └────────────┴────────────┴───────────────┘           │
│                          │                                  │
│                     HTTP / REST                             │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────┴──────────────────────────────────┐
│                  BACKEND (FastAPI + Python)                  │
│                                                             │
│  main.py ──► services.py ──► You.com API (Live Web Search)  │
│                          ──► OpenRouter (Gemini 2.0 Flash)  │
│                                                             │
│  database.py ──► SQLite (origin_guard.db)                   │
│  models.py   ──► SQLAlchemy ORM                             │
│  schemas.py  ──► Pydantic Validation                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Python 3.11+** | Core backend language |
| **FastAPI** | High-performance async REST API framework |
| **SQLAlchemy** | ORM for database operations |
| **SQLite** | Lightweight relational database (`origin_guard.db`) |
| **Pydantic** | Request/response schema validation |
| **httpx** | Async HTTP client for external API calls |
| **PyMuPDF (fitz)** | PDF text extraction for invoice parsing |

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI framework |
| **TypeScript (TSX)** | Type-safe component development |
| **Vite 6** | Build tool and dev server |
| **Tailwind CSS 4** | Utility-first styling ("Glassmorphism 2026" aesthetic) |
| **Framer Motion** | Animations and transitions |
| **Recharts** | Radial compliance gauge and data visualization |
| **Lucide React** | Icon library |
| **react-select** | Styled dropdown components |
| **react-countup** | Animated number counters |
| **jsPDF** | Client-side PDF generation |
| **qrcode.react** | QR code generation for certificates |
| **Inter + JetBrains Mono** | Typography (body + monospace data) |

### External AI Services
| Service | Role |
|---|---|
| **You.com Search API** | Live web search for real-time tariff rules, trade agreements, and supplier verification |
| **OpenRouter → Google Gemini 2.0 Flash** | AI reasoning engine for HS code mapping, compliance analysis, and document extraction |

---

## ⚙️ Backend: The Intelligence Engine

The backend (`backend/`) is a FastAPI server with 5 core service functions and 6 API endpoints.

### Service Functions (`services.py`)

#### 1. `fetch_tariff_bulletin(product, source, destination)`
- **Purpose**: Gathers live trade intelligence from the web.
- **How**: Fires 3 parallel search queries via the You.com API:
  1. `"Current import tariff for {product} from {source} to {dest} 2026"`
  2. `"Free Trade Agreements (FTA) between {source} and {dest} 2026"`
  3. `"Rules of Origin requirements for {product} in {dest}"`
- **Output**: A concatenated string of top search snippets, forming the AI's "rule context."

#### 2. `analyze_material_origin(material, origin, dest, weight%, cost, bulletin)`
- **Purpose**: The core AI analysis engine.
- **How**: Sends a structured prompt to **Gemini 2.0 Flash** via OpenRouter, passing the live bulletin context.
- **AI Tasks**:
  1. Identify the product's **sector** (Apparel, Electronics, Automotive, Agriculture)
  2. Map to a probable **6-digit HS Code**
  3. Determine the **base tariff** (MFN rate without agreements)
  4. Calculate the **preferential threshold** (minimum local content % for 0% duty)
  5. Evaluate current **compliance status**
- **Output**: Structured JSON with `sector`, `hs_code`, `tariff_rate`, `base_tariff`, `preferential_threshold`, `is_compliant`, and a detailed `audit_log`.

#### 3. `perform_smart_verification(product, origin, external_id)`
- **Purpose**: Cross-references supplier data against live web registries.
- **How**: Queries You.com for `"verify {product} supplier certificate {id} from {origin} official registry"`.
- **Output**: Verification status with context snippets from real search results.

#### 4. `fetch_competitor_tariffs(product, destination)`
- **Purpose**: Provides alternative sourcing comparisons.
- **Output**: Tariff rates for competing origin countries (China, Vietnam, Mexico, etc.).

#### 5. `extract_invoice_data(file_content, filename)`
- **Purpose**: AI-powered document parsing.
- **How**: Accepts PDFs (extracted via PyMuPDF), images (base64-encoded for multimodal AI), or raw text. Sends to Gemini with a structured extraction prompt.
- **Output**: Parsed `product_name`, `sector`, `origin_country`, `destination_country`, `unit_cost`, `quantity`.

---

## 🖥️ Frontend: The Dashboard

The frontend (`frontend/src/GlobalOriginGuard.tsx`) is a single-page React dashboard with a **"Glassmorphism 2026"** aesthetic — deep slate backgrounds (`#0B0E14`), translucent glass panels (`bg-white/5`, `backdrop-blur-xl`), and emerald green accents.

### Dashboard Components

#### 1. 🔔 Optimization Alert Banner
A top-of-page animated banner that appears when the user's current sourcing percentage is below the preferential threshold. Displays the exact deficit and potential dollar savings.

#### 2. 🌐 Global Sourcing Context (Trade Lane Selector)
Three styled dropdowns for:
- **Industry Sector**: Apparel & Textiles, Electronics & Tech, Automotive, Agriculture & Food
- **Source Country**: Bangladesh, Vietnam, India, Mexico, USA, EU, UK, China, Cambodia
- **Destination Country**: Same options

Changing any selector instantly triggers a full re-analysis via the backend.

#### 3. 📄 AI Document Upload
A drag-and-drop upload zone that accepts invoices, BOMs, or manifests. Files are sent to `/api/upload-invoice`, where Gemini extracts product data and auto-populates all trade lane dropdowns.

#### 4. 📊 Executive Scorecard
Three animated counters showing:
- **Live Tariff Rate** (with color-coded status: 0% = green, >0% = amber/red)
- **Optimized Savings** (dollar amount if 0% duty is achieved)
- **Preferred Origin Sourcing** (current sourcing percentage)

#### 5. 🧠 Smart Sourcing Advisor (formerly "Scenario Bench")
An AI-powered recommendation panel powered by the `generateTradeAdvice()` function. It calculates the exact deficit between the current origin content and the preferential threshold, producing advice like:

> *"Your current tariff is 19.0%. To achieve 0.0%, source 51% more local components from Bangladesh to meet the USA FTA threshold."*

Includes a **"One-Click Apply: Optimize to 0%"** button that instantly sets the sourcing percentage to the required threshold, updating all dashboard metrics in real time.

#### 6. 🗺️ Global Competitor Map
A table showing tariff rates for alternative sourcing countries, with color-coded cost impact indicators (green for savings, amber for increased costs).

#### 7. 🔍 Verification Pipeline Status
A 3-stage sequential verification system that adapts per industry:

| Sector | Stage 1 | Stage 2 | Stage 3 |
|---|---|---|---|
| Apparel | PBI Registry Check | DNA Fiber Scan | Blockchain Trace |
| Electronics | Conflict Minerals Audit | Cyber-Security Check | Blockchain Trace |
| Automotive | Steel/Aluminum Melt Check | Labor Value Content | Blockchain Trace |
| Agriculture | Cold-Chain Integrity | HACCP Certification | Blockchain Trace |

Each stage shows real-time loading spinners, success checkmarks, or warning indicators.

#### 8. 🎯 Audit Integrity Gauge
A radial gauge (Recharts `RadialBarChart`) that visually represents the current tariff rate. Turns fully emerald green at 0% tariff compliance.

#### 9. 📜 AI Provenance Log
A scrollable, auto-updating log showing every AI verification step in real time with timestamps and `success`/`warning`/`info` status indicators.

#### 10. 📑 Compliance Passport Generator
A button that generates a downloadable PDF certificate containing:
- Certificate ID, sector, trade route, and date
- Product details (name, HS code, origin content %)
- Compliance status (COMPLIANT / NON-COMPLIANT)
- Embedded QR code for verification

---

## 🔄 Core Logic & Data Flow

### End-to-End Flow

```
User selects Trade Lane (Industry + Source + Destination)
         │
         ▼
Frontend calls POST /analyze with material data
         │
         ▼
Backend: fetch_tariff_bulletin() ──► You.com API (3 live searches)
         │
         ▼
Backend: analyze_material_origin() ──► Gemini 2.0 Flash
         │                              (receives live search context)
         │
         ▼
Gemini returns: { sector, hs_code, base_tariff,
                   preferential_threshold, tariff_rate,
                   is_compliant, audit_log }
         │
         ▼
Backend: Stores result in SQLite ──► Returns to Frontend
         │
         ▼
Frontend updates all reactive state:
  ├─ Executive Scorecard (tariff %, savings $)
  ├─ Smart Sourcing Advisor (deficit calculation)
  ├─ Optimization Alert Banner (show/hide)
  ├─ Audit Integrity Gauge (radial chart)
  └─ Provenance Log (audit trail)
```

### Tariff Calculation Logic (Frontend)

```typescript
// Core tariff math — no hardcoded fallback values
const currentTariff = cottonOrigin >= preferentialThreshold ? 0 : (baseTariff * 100);
const isCompliant   = cottonOrigin >= preferentialThreshold;
const totalValue    = unitCost * quantity;
const savingsPercentage = baseTariff - (currentTariff / 100);
const calculatedSavings = savingsPercentage > 0 ? (totalValue * savingsPercentage) : 0;
```

### Smart Sourcing Advisor Logic

```typescript
const generateTradeAdvice = (currentTariff, baseTariff, currentOrigin, prefThreshold, src, dest) => {
    if (currentTariff === 0) return "You are currently at 0% duty. No further optimization required.";
    const deficit = prefThreshold - currentOrigin;
    if (deficit > 0) {
        return `Your current tariff is ${currentTariff.toFixed(1)}%. To achieve 0.0%, source ${deficit.toFixed(0)}% more local components from ${src} to meet the ${dest} FTA threshold.`;
    }
    return "Optimizing routing protocols...";
};
```

### One-Click Apply Logic

```typescript
// When the user clicks "One-Click Apply: Optimize to 0%"
setCottonOrigin(preferentialThreshold);  // Instantly sets sourcing to required %
analyzeMaterial(materialName, preferentialThreshold, unitCost, quantity, src, dest);
// This triggers: baseTariff recalculation → currentTariff → 0 → savings update
```

---

## 🤖 AI Models & External APIs

### You.com Search API
- **Endpoint**: `https://api.ydc-index.io/search`
- **Used For**: Real-time web search for tariff rules, FTAs, Rules of Origin, and supplier verification
- **Query Strategy**: Triple-query approach for comprehensive coverage of trade regulations

### OpenRouter → Google Gemini 2.0 Flash
- **Endpoint**: `https://openrouter.ai/api/v1/chat/completions`
- **Model**: `google/gemini-2.0-flash-001`
- **Used For**:
  1. **Trade Analysis**: HS code mapping, tariff rate inference, compliance evaluation
  2. **Document Extraction**: Multimodal parsing of invoices (text + image support)
- **Prompt Engineering**: Structured system prompts that enforce exact JSON output schemas

---

## 🗄️ Database Schema

**Engine**: SQLite (`origin_guard.db`)  
**ORM**: SQLAlchemy

### `analysis_results` Table

| Column | Type | Description |
|---|---|---|
| `id` | Integer (PK) | Auto-incrementing primary key |
| `material_name` | String | Product name (indexed) |
| `origin_country` | String | Source country |
| `destination_country` | String | Destination country (default: "USA") |
| `weight_percentage` | Float | Origin content percentage |
| `unit_cost` | Float | Per-unit cost |
| `sector` | String | Industry sector (default: "General") |
| `hs_code` | String | 6-digit Harmonized System code |
| `tariff_rate` | Float | Applied tariff rate (decimal) |
| `base_tariff` | Float | MFN tariff without agreements (default: 0.19) |
| `preferential_threshold` | Float | Min % for 0% duty (default: 51.0) |
| `is_compliant` | String | Compliance status |
| `potential_savings` | Float | Calculated duty-free savings |
| `audit_log` | String (JSON) | Serialized audit trail |
| `created_at` | DateTime | Timestamp |

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Health check |
| `POST` | `/analyze` | Full trade compliance analysis (You.com + Gemini) |
| `POST` | `/api/upload-invoice` | AI document extraction from uploaded files |
| `POST` | `/api/verify-pbi` | Stage 1: Registry verification (live You.com search) |
| `POST` | `/api/run-dna-scan` | Stage 2: Simulated forensic verification |
| `POST` | `/api/check-blockchain-trace` | Stage 3: Simulated blockchain trace |
| `GET` | `/api/competitors` | Fetch competitor country tariff comparisons |

### Example: `POST /analyze`

**Request:**
```json
{
    "name": "Men's Cotton Trousers",
    "origin_country": "Bangladesh",
    "destination_country": "USA",
    "weight_percentage": 45.0,
    "unit_cost": 25.0
}
```

**Response:**
```json
{
    "id": 1,
    "material_name": "Men's Cotton Trousers",
    "sector": "Apparel",
    "hs_code": "6203.42",
    "tariff_rate": 0.19,
    "base_tariff": 0.19,
    "preferential_threshold": 51.0,
    "is_compliant": false,
    "potential_savings": 0.0,
    "audit_log": [
        {"step": "Sector Analysis", "detail": "Identified as Apparel/Textile", "status": "info"},
        {"step": "HS Code Mapping", "detail": "Mapped to 6203.42", "status": "info"},
        {"step": "Trade Agreement Check", "detail": "No FTA between BD-US", "status": "warning"}
    ]
}
```

---

## 🚀 How to Run

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install fastapi uvicorn sqlalchemy httpx pymupdf pydantic
uvicorn main:app --reload --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The application will be available at `http://localhost:5173` (frontend) and `http://localhost:8000` (backend API).

---

## 📁 Project Structure

```
ORIGIN_GARD AI/
├── backend/
│   ├── main.py              # FastAPI app with 6 endpoints
│   ├── services.py          # 5 core AI service functions
│   ├── models.py            # SQLAlchemy ORM models
│   ├── schemas.py           # Pydantic request/response schemas
│   ├── database.py          # SQLite engine configuration
│   └── origin_guard.db      # SQLite database file
│
├── frontend/
│   ├── src/
│   │   ├── GlobalOriginGuard.tsx  # Main dashboard component (878 lines)
│   │   ├── App.jsx                # React app entry point
│   │   └── index.css              # Glassmorphism 2026 styles
│   ├── package.json               # Dependencies & scripts
│   └── vite.config.js             # Vite build configuration
│
└── README.md                      # This file
```

---

## 🏆 Key Differentiators

1. **No Hardcoded Tariff Rules** — Every tariff rate, HS code, and preferential threshold is dynamically inferred by Gemini using live web search context from You.com.
2. **Industry-Agnostic** — A single codebase handles Apparel, Electronics, Automotive, and Agriculture with sector-specific verification pipelines.
3. **AI Document Understanding** — Multimodal Gemini processes PDFs and images to auto-populate trade lane data.
4. **One-Click Optimization** — The Smart Sourcing Advisor doesn't just inform; it acts — one button press rewrites the entire compliance posture.
5. **Full Audit Trail** — Every AI decision is logged in real time for regulatory transparency.

---

> Built with 🤖 AI-First Architecture for the **2026 Global Trade Landscape**.
