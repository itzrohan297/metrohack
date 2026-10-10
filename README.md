# Ahmedabad Multimodal Transit Operations Command
## The Two-Minute Morning Brief for Metro, BRTS, and AMTS Operations

[![Vercel Deployment](https://img.shields.io/badge/Deployment-Live%20on%20Vercel-success)](https://metrohack.vercel.app/)
[![React 19](https://img.shields.io/badge/React-19.0-61dafb)](https://react.dev/)
[![Vite 8](https://img.shields.io/badge/Vite-8.3-646cff)](https://vitejs.dev/)
[![Status](https://img.shields.io/badge/Build-Passing-brightgreen)](https://github.com/itzrohan297/metrohack)

**Live Production Application**: [https://metrohack.vercel.app/](https://metrohack.vercel.app/)  
**Source Code Repository**: [https://github.com/itzrohan297/metrohack](https://github.com/itzrohan297/metrohack)

---

## 1. Overview & Operational Problem
Urban transit operations across Ahmedabad are fragmented across three distinct municipal and state operating agencies:
1. **Gujarat Metro Rail Corporation (GMRC)** — High-capacity elevated & underground rail (Phase 1: 40 km, 32 stations).
2. **Ahmedabad Janmarg Limited (AJL)** — Dedicated Bus Rapid Transit System (13 corridors, ~160 km, 160 stations).
3. **Ahmedabad Municipal Transport Service (AMTS)** — City feeder bus network (142 routes, 890 operating buses).

During adverse events (such as severe monsoon downpours or equipment outages), passengers dynamically divert across modes. When surface roads flood, surface bus headways collapse while metro rail ridership surges. Without unified multimodal intelligence, duty controllers cannot synchronize bus dispatch or station gate staffing.

This system takes raw daily operations telemetry across all three transport networks and produces a **concise, printable Two-Minute Morning Brief** highlighting significant exceptions, presenting empirical evidence, providing plausible causal hypotheses, and generating actionable shift directives.

---

## 2. Core Capabilities

### A. The Two-Minute Morning Operations Brief
- Single-page executive summary formatted to standard A4 specifications.
- **Section 1**: 120-Second Executive Flash summarizing network demand and modal transfer surges.
- **Section 2**: Multimodal Network Vital Signs (ridership, target variance, punctuality OTP, corridor health).
- **Section 3**: Significant Exceptions & Evidence-Backed Hypotheses.
- **Section 4**: Priority Operations Directives (06:00 - 14:00 shift action items with designated owners).
- **Section 5**: Data-Quality & Transparency Notes.
- **Dual Export Options**:
  - **Direct Download PDF (.pdf)**: Built-in client-side generator producing standard binary `%PDF-1.4` files directly to disk (bypassing Windows print spooler and dialog issues).
  - **Browser Print Dialog**: Compact print stylesheet (`@media print`) isolating the one-page brief and hiding all screen navigation.

### B. Drag-and-Drop CSV Ingestion & Validation
- Drag-and-drop file target with browse fallback and drag-over visual feedback.
- Robust RFC 4180 parsing supporting escaped quotes (`""`), commas within quotes, CRLF/LF line endings, and UTF-8 Byte Order Mark (BOM) stripping.
- Support for backward-compatible column aliases:
  - `mode` (case-insensitive)
  - `station_or_corridor` &harr; `station`
  - `ridership` &harr; `passengers`
  - `on_time_pct` &harr; `ridership_delta_pct`
  - `incident_type`, `severity`, `notes`, `date`
- Transparent row validation: reports exact counts of accepted and skipped rows with line-by-line inspection.
- 1-click loading of official published benchmarks and sample incident CSV templates.

### C. Deterministic Exception & Hypothesis Engine
- Evaluates drops ($>15\%$), spikes ($>15\%$), punctuality degradation ($\text{OTP} < 85\%$), AFC turnstile gate outages ($>25\%$), and rainfall correlations ($>15\text{mm}$).
- Strictly separates measured facts from hypotheses: causal explanations are explicitly flagged as `[HYPOTHESIS / LIKELY CAUSE]` based on correlated telemetry (e.g. gate telemetry, precipitation telemetry) rather than unverified assertions.

### D. Feasible Pilot & Public-Private Partnership (PPP) Roadmap
- 3-phase rollout roadmap (Phase 1: 90-day sandbox pilot at Kalupur Interchange & Ranip; Phase 2: Corridor-wide rollout; Phase 3: City-wide unified command center integration).
- Value-capture model detailing operating cost savings from optimized feeder bus headways and reduced dwell delays.

---

## 3. Public Data Provenance & Ethics
- **Official Public Benchmarks**:
  - **GMRC**: ~153,000 baseline daily passengers (crossing 200,000 on regular weekdays, 220,000+ during Narendra Modi Stadium event days; 15.86 crore cumulative 4-year journeys).
  - **Janmarg BRTS**: ~165,000 daily passengers across 13 corridors.
  - **AMTS**: ~400,000 nominal weekday passengers (milestone 631,761 on August 10, 2026).
- **Data Granularity Transparency**: Daily station-level minute-by-minute turnstile tap-ins and live SCADA alarms are internal to municipal control centers. To fulfill evaluation requirements, authentic published agency benchmarks are used as comparative targets, combined with transparently labelled synthetic telemetry for incident demonstrations.

---

## 4. Evaluator Demo Guide

1. **Access Live Deployment**: Open [https://metrohack.vercel.app/](https://metrohack.vercel.app/).
2. **Review Default Scenario**: Notice the Today view (heavy rainfall, Kalupur AFC gate outage, Ranip underpass waterlogging, and modal surge to Metro).
3. **Switch Operating Scenarios**: Toggle between *Today*, *Yesterday (Normal Weekday)*, and *Last Saturday (Baseline Weekend)* to observe dynamic metric updates.
4. **Export Morning Brief**: Click **"Direct Download PDF (.pdf)"** to instantly receive the verified single-page operations brief in your Downloads folder.
5. **Test CSV Upload**:
   - Click **"Upload CSV"** in the top navigation bar.
   - Click **"⚡ Load Official Benchmarks (1-Click)"** or drag and drop a custom CSV.
   - Click **"Apply Dataset to Dashboard"** to see all KPI cards, charts, and morning brief update instantly.
6. **Download Templates**: Click **"CSV Template"** to download pre-configured sample files.

---

## 5. Local Development & Testing

```bash
# Clone the repository
git clone https://github.com/itzrohan297/metrohack.git
cd metrohack

# Install dependencies
npm install

# Run Oxlint static analysis
npm run lint

# Build for production
npm run build

# Run automated validation test suite
node scratch/test_real_validation.mjs
```
