# Ahmedabad Multimodal Transit Operations — Public Data Provenance

This document details the authentic public data benchmarks integrated into the **Ahmedabad Multimodal Transit Operations Command** application.

## 1. Gujarat Metro Rail Corporation (GMRC)
- **Official Portal**: https://www.gujaratmetrorail.com/
- **Reporting Period**: October 2022 – September 2026
- **Published Metrics**:
  - Daily Average Journeys: **153,000** passengers/day (as of May 2026).
  - Regular Weekday Peak: **200,000+** passengers/day.
  - Event Peak (Narendra Modi Stadium / IPL): **220,000+** journeys.
  - 4-Year Cumulative Journeys: **15.86 Crore** (158.6 million).
  - Highest Monthly Ridership: **54.29 Lakh** (August 2026).
- **Application Integration**: Used as the baseline target benchmark for GMRC Phase 1 operations (~185k target for weekend/festival operations, ~153k baseline split between North-South and East-West corridors).

## 2. Ahmedabad Janmarg Limited (AJL) BRTS
- **Official Portal**: https://www.ahmedabadbrts.com/ / AMC Urban Transport
- **Reporting Period**: FY 2024–2026
- **Published Metrics**:
  - Daily Average Journeys: **165,000** passengers/day.
  - Network Scope: 13 Corridors, ~160 km network, 160 stations.
- **Application Integration**: Used as baseline target for dedicated BRTS corridor operations (~195k target peak, ~165k daily baseline).

## 3. Ahmedabad Municipal Transport Service (AMTS)
- **Official Portal**: https://ahmedabadcity.gov.in/
- **Reporting Period**: August 2026 Bulletins
- **Published Metrics**:
  - Nominal Weekday Journeys: **400,000** passengers/day.
  - Single-Day Milestone Record: **631,761** passengers (August 10, 2026).
  - Network Scope: 142 bus routes, 890 operating fleet.
- **Application Integration**: Used as baseline benchmark for city feeder and bus loop integration.

## 4. Distinction Between Benchmarks & Synthetic Demonstration Data
- **Real Public Benchmarks**: Overall daily totals and baseline agency targets are directly derived from published reports of GMRC, AJL, and AMC.
- **Synthetic Operational Telemetry**: Granular minute-by-minute turnstile tap-ins, specific gate transceiver faults, and localized underpass flood depths are simulated demonstration scenarios designed to evaluate multimodal exception handling, correlation rules, and morning operations brief synthesis without claiming live municipal API access.
