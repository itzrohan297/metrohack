import React, { useState } from 'react';
import { IconPrinter, IconDownload, IconCheckCircle } from './Icons';
import { downloadMorningBriefPDF } from '../utils/pdfGenerator';

export default function MorningBrief({ date, weather, metrics, exceptions, recommendations }) {
  const [downloadStatus, setDownloadStatus] = useState('');

  const handlePrint = () => {
    window.print();
  };

  const handleDirectDownloadPdf = () => {
    const res = downloadMorningBriefPDF({ date, weather, metrics, exceptions, recommendations });
    if (res.success) {
      setDownloadStatus('Downloaded PDF!');
      setTimeout(() => setDownloadStatus(''), 3500);
    } else {
      setDownloadStatus('Download Failed');
      setTimeout(() => setDownloadStatus(''), 3500);
    }
  };

  const totalPax = metrics?.totalRidership || 0;
  const targetPax = metrics?.totalTarget || 1;
  const targetPct = ((totalPax / targetPax) * 100).toFixed(1);
  const baselineDeltaPct = metrics?.totalLastWeek
    ? (((totalPax - metrics.totalLastWeek) / metrics.totalLastWeek) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="brief-container">
      {/* Screen Toolbar (Hidden on Print) */}
      <div className="brief-actions-bar no-print">
        <div className="flex-row items-center gap-2">
          <span className="badge-brief-tag">OPERATIONAL EXECUTIVE BRIEF</span>
          <span className="text-xs text-slate-500">
            One-Page Management Brief &bull; Ahmedabad Multimodal Transit (Metro, BRTS, AMTS)
          </span>
        </div>
        <div className="flex-row items-center gap-2">
          <button
            type="button"
            className="btn btn-primary btn-sm flex-row items-center gap-1.5"
            onClick={handleDirectDownloadPdf}
            title="Download verified single-page PDF directly to your device (bypasses Windows print spooler)"
          >
            {downloadStatus ? <IconCheckCircle className="w-4 h-4 text-emerald-300" /> : <IconDownload className="w-4 h-4" />}
            <span>{downloadStatus || 'Direct Download PDF (.pdf)'}</span>
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm flex-row items-center gap-1.5"
            onClick={handlePrint}
            title="Open browser print dialog for printing or system PDF export"
          >
            <IconPrinter className="w-4 h-4" />
            <span>Browser Print Dialog</span>
          </button>
        </div>
      </div>

      {/* The Printable One-Page Brief Sheet */}
      <article className="printable-brief-sheet one-page-compact" id="morning-brief-sheet">
        {/* Document Header & Metadata */}
        <header className="sheet-header">
          <div className="sheet-header-top">
            <div className="sheet-branding">
              <span className="sheet-kicker">AHMEDABAD MULTIMODAL TRANSIT OPERATIONS COMMAND</span>
              <h1 className="sheet-main-title">The Two-Minute Morning Brief</h1>
              <p className="sheet-sub-title">
                Integrated Operations: GMRC Metro (Phase 1) &bull; Janmarg BRTS &bull; AMTS Feeder Network
              </p>
            </div>
            <div className="sheet-meta-box">
              <div className="meta-line"><span>Date:</span> <strong>{date}</strong></div>
              <div className="meta-line"><span>Shift:</span> <strong>Morning (06:00 - 14:00)</strong></div>
              <div className="meta-line"><span>Coverage:</span> <strong>3/3 Systems (99.4%)</strong></div>
              <div className="meta-line"><span>Brief Duration:</span> <strong>120 Seconds</strong></div>
              <div className="meta-tag">DEMO / SYNTHETIC DATASET</div>
            </div>
          </div>

          {/* Data Coverage & Telemetry Status Strip */}
          <div className="sheet-coverage-strip">
            <div className="coverage-item">
              <strong>Data Coverage:</strong> Metro: 2 Lines / 32 Stations (100%) &bull; BRTS: 13 Corridors / 160 Stations (100%) &bull; AMTS: 142 Routes / 890 Buses (98.6% reporting)
            </div>
            {weather && (
              <div className="coverage-weather">
                <strong>Weather Telemetry:</strong> {weather.condition} ({weather.temp}) | Rainfall: <strong>{weather.rainfallMm} mm</strong>
              </div>
            )}
          </div>
        </header>

        {/* SECTION 1: 120-Second Executive Summary */}
        <section className="sheet-section">
          <h2 className="sheet-section-title">
            <span className="section-num">1</span> Executive 120-Second Flash
          </h2>
          <div className="sheet-flash-box">
            <p>
              Total network demand reached <strong>{totalPax.toLocaleString()} passengers</strong> ({targetPct}% of target benchmark, 
              {Number(baselineDeltaPct) >= 0 ? ` +${baselineDeltaPct}%` : ` ${baselineDeltaPct}%`} vs baseline). 
              {weather?.rainfallMm > 15 ? (
                <>
                  {' '}Heavy precipitation ({weather.rainfallMm}mm) caused surface bus corridor waterlogging, triggering a 
                  <strong> +15.3% modal transfer surge toward elevated/underground GMRC Metro</strong>. 
                  Janmarg BRTS on-time performance contracted to <strong>{metrics?.brtsOnTimePct}%</strong> due to Ranip underpass submergence, while Metro maintained <strong>{metrics?.metroOnTimePct}%</strong> punctuality.
                </>
              ) : (
                <>
                  {' '}System operating under nominal weekday conditions with <strong>{metrics?.overallOnTimePct}% network-wide punctuality</strong> and steady multimodal transfer synchronization at Kalupur and Old High Court.
                </>
              )}
            </p>
          </div>
        </section>

        {/* SECTION 2: Multimodal Vitals & Baseline Variance */}
        <section className="sheet-section">
          <h2 className="sheet-section-title">
            <span className="section-num">2</span> Multimodal Network Vital Signs & Baseline Comparison
          </h2>
          <table className="sheet-table compact-table">
            <thead>
              <tr>
                <th>Transit System</th>
                <th>Network Scope</th>
                <th>Ridership (Pax)</th>
                <th>Target Variance</th>
                <th>Punctuality (OTP)</th>
                <th>Corridor Health</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>GMRC Metro</strong></td>
                <td>Phase 1 (North-South & East-West)</td>
                <td className="font-bold">{metrics?.metroRidership?.toLocaleString()}</td>
                <td className="text-green font-semibold">
                  {((((metrics?.metroRidership || 0) - (metrics?.metroTarget || 1)) / (metrics?.metroTarget || 1)) * 100).toFixed(1)}% vs Target
                </td>
                <td className="text-green font-bold">{metrics?.metroOnTimePct}%</td>
                <td><span className="status-badge badge-green">Punctual & Surging</span></td>
              </tr>
              <tr>
                <td><strong>Janmarg BRTS</strong></td>
                <td>13 Dedicated Corridors</td>
                <td className="font-bold">{metrics?.brtsRidership?.toLocaleString()}</td>
                <td className={metrics?.brtsOnTimePct < 85 ? 'text-amber font-semibold' : 'text-green font-semibold'}>
                  {((((metrics?.brtsRidership || 0) - (metrics?.brtsTarget || 1)) / (metrics?.brtsTarget || 1)) * 100).toFixed(1)}% vs Target
                </td>
                <td className={metrics?.brtsOnTimePct < 85 ? 'text-amber font-bold' : 'text-green font-bold'}>
                  {metrics?.brtsOnTimePct}%
                </td>
                <td>
                  <span className={`status-badge ${metrics?.brtsOnTimePct < 85 ? 'badge-amber' : 'badge-green'}`}>
                    {metrics?.brtsOnTimePct < 85 ? 'Underpass Submerged' : 'Normal Cycle'}
                  </span>
                </td>
              </tr>
              <tr>
                <td><strong>AMTS Feeder</strong></td>
                <td>142 Feeder Loops & City Routes</td>
                <td className="font-bold">{metrics?.amtsRidership?.toLocaleString()}</td>
                <td className={metrics?.amtsOnTimePct < 85 ? 'text-amber font-semibold' : 'text-green font-semibold'}>
                  {((((metrics?.amtsRidership || 0) - (metrics?.amtsTarget || 1)) / (metrics?.amtsTarget || 1)) * 100).toFixed(1)}% vs Target
                </td>
                <td className={metrics?.amtsOnTimePct < 85 ? 'text-amber font-bold' : 'text-green font-bold'}>
                  {metrics?.amtsOnTimePct}%
                </td>
                <td>
                  <span className={`status-badge ${metrics?.amtsOnTimePct < 85 ? 'badge-amber' : 'badge-green'}`}>
                    {metrics?.amtsOnTimePct < 85 ? 'Feeder Gaps' : 'Normal Operation'}
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* SECTION 3: Significant Exceptions & Evidence-Backed Hypotheses */}
        <section className="sheet-section">
          <h2 className="sheet-section-title">
            <span className="section-num">3</span> Significant Exceptions & Evidence-Backed Hypotheses
          </h2>
          <div className="sheet-exceptions-container compact-exceptions">
            {exceptions && exceptions.length > 0 ? (
              exceptions.map((ex) => (
                <div key={ex.id} className="sheet-exception-item compact-ex">
                  <div className="sheet-ex-header">
                    <span className={`sheet-tag tag-${(ex.severity || 'MODERATE').toLowerCase()}`}>{ex.severity || 'MODERATE'}</span>
                    <span className="sheet-ex-location">
                      <strong>{ex.mode}</strong>: {ex.location}
                    </span>
                    <span className="sheet-ex-time">Logged: {ex.timeDetected}</span>
                  </div>
                  <div className="sheet-ex-body">
                    <p className="sheet-ex-evidence">
                      <strong>Observed Evidence:</strong> {ex.evidence}
                    </p>
                    <p className="sheet-ex-hypothesis">
                      <span className="hypothesis-label">[HYPOTHESIS / LIKELY CAUSE]:</span> {ex.rootCause}
                    </p>
                    <p className="sheet-ex-action">
                      <strong>Action Directive:</strong> {ex.operationalAction}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-600">No critical anomalies reported for this operating date.</p>
            )}
          </div>
        </section>

        {/* SECTION 4: Morning Shift Action Directives */}
        <section className="sheet-section">
          <h2 className="sheet-section-title">
            <span className="section-num">4</span> Priority Operations Directives (06:00 - 14:00 Shift)
          </h2>
          <div className="sheet-recommendations-list compact-recs">
            {recommendations && recommendations.length > 0 ? (
              recommendations.map((rec, i) => (
                <div key={i} className="sheet-rec-row compact-rec">
                  <span className="rec-p-badge">{rec.priority}</span>
                  <div className="sheet-rec-body">
                    <span className="sheet-rec-text">{rec.action}</span>
                    <span className="sheet-rec-owner">Owner: <strong>{rec.owner}</strong></span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-600">All corridor operations nominal.</p>
            )}
          </div>
        </section>

        {/* SECTION 5: Limitations & Data-Quality Notes (Explicit Requirement) */}
        <section className="sheet-section sheet-limitations-box">
          <h3 className="limitations-title">⚠️ Limitations & Data-Quality Notes</h3>
          <p className="limitations-text">
            1. <strong>Synthetic Demonstration Data:</strong> Values are generated for transit operations demonstration; do not represent real-time municipal telemetry. &bull; 
            2. <strong>Hypothesis Caution:</strong> Causal explanations are probabilistic hypotheses derived from correlated gate status and weather telemetry, not verified physical audits. &bull; 
            3. <strong>Feeder GPS Latency:</strong> 2 AMTS routes operating with ~8-minute telemetry polling latency.
          </p>
        </section>

        {/* Sign-off Footer */}
        <footer className="sheet-footer compact-footer">
          <div className="sheet-footer-line">
            <span>Prepared By: Unified Multimodal Operations Center (UMOC)</span>
            <span>Shift Lead: Duty Operations Controller</span>
            <span>System State: Deterministic Rule-Engine v1.0</span>
          </div>
        </footer>
      </article>
    </div>
  );
}
