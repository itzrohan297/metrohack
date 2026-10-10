import React from 'react';

export default function PilotProposal() {
  return (
    <div className="card pilot-proposal-container space-y-6">
      {/* Proposal Header Banner */}
      <div className="proposal-badge-row">
        <span className="badge-proposal">PS-13 PROPOSAL</span>
        <span className="text-xs text-slate-500">
          Feasible Pilot Implementation & Public-Private Partnership (PPP) Business Model
        </span>
      </div>

      <div className="proposal-header">
        <h2 className="text-xl font-bold text-slate-900">
          Scaling PS-13: From Hackathon Prototype to Ahmedabad Operations Center
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          A low-risk, phased blueprint for deploying automated multimodal morning operational briefings across GMRC, Janmarg BRTS, and AMTS.
        </p>
      </div>

      {/* Grid: Pilot Roadmap + PPP Structure */}
      <div className="proposal-grid">
        {/* Card 1: 3-Phase Pilot Plan */}
        <div className="card bg-slate-50 border border-slate-200">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex-row items-center gap-2">
            <span>🚀 90-Day Phased Pilot Roadmap</span>
          </h3>
          <div className="timeline-steps space-y-4">
            <div className="step-item">
              <div className="step-header">
                <span className="step-number">Phase 1</span>
                <span className="step-title font-bold text-sm">Kalupur Multimodal Interchange (Days 1–30)</span>
              </div>
              <p className="step-desc text-xs text-slate-600 mt-1">
                Deploy at Ahmedabad Junction (Kalupur) linking Underground Metro, Janmarg BRTS terminal, and Western Railway arrivals. Ingest AFC turnstile and bus arrival feeds to automate the 06:00 AM shift handover brief.
              </p>
            </div>

            <div className="step-item">
              <div className="step-header">
                <span className="step-number">Phase 2</span>
                <span className="step-title font-bold text-sm">Citywide Shadow Operations (Days 31–60)</span>
              </div>
              <p className="step-desc text-xs text-slate-600 mt-1">
                Expand ingestion to cover all 32 GMRC stations, 13 BRTS corridors, and 142 AMTS feeder routes. System runs in parallel with existing manual logbooks to validate exception detection accuracy and false-alarm rates.
              </p>
            </div>

            <div className="step-item">
              <div className="step-header">
                <span className="step-number">Phase 3</span>
                <span className="step-title font-bold text-sm">Ahmedabad ICCC Production Integration (Days 61–90)</span>
              </div>
              <p className="step-desc text-xs text-slate-600 mt-1">
                Formal integration with the AMC Integrated Command and Control Centre (ICCC) and GMRC OCC. Automated morning brief auto-emailed and printed for Station Controllers and Transit Commissioners at 06:15 AM daily.
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: PPP Stakeholders & Roles */}
        <div className="card bg-slate-50 border border-slate-200">
          <h3 className="text-base font-bold text-slate-900 mb-3 flex-row items-center gap-2">
            <span>🤝 Public-Private Partnership (PPP) Structure</span>
          </h3>
          <div className="ppp-roles-table-wrap">
            <table className="ppp-table text-xs">
              <thead>
                <tr>
                  <th>Partner</th>
                  <th>Role & Responsibilities</th>
                  <th>Deliverables</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td><strong>GMRC (Metro Rail)</strong></td>
                  <td>Public Entity: Provide secure read-only AFC gate telemetry & SCADA train delay feeds.</td>
                  <td>Daily station tap-in logs, track headway telemetry.</td>
                </tr>
                <tr>
                  <td><strong>AJL Janmarg & AMTS</strong></td>
                  <td>Municipal Bus Authorities: Provide iBus GPS tracking, AVL logs, and depot muster data.</td>
                  <td>Real-time GTFS-RT feed, waterlogging detour notices.</td>
                </tr>
                <tr>
                  <td><strong>Private Tech Operator</strong></td>
                  <td>Technology Partner: Host & maintain PS-13 operations platform, deterministic anomaly engine, and PDF generator.</td>
                  <td>Sub-second data reconciliation, 99.9% uptime SLA, morning brief generation.</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Revenue & Cost Model */}
          <div className="business-model-box mt-4 p-3 bg-white border border-slate-200 rounded">
            <h4 className="font-bold text-xs text-slate-800">💡 Business Model & Financial Sustainability</h4>
            <ul className="text-xs text-slate-600 mt-1 space-y-1 list-disc list-inside">
              <li><strong>SaaS Maintenance Model:</strong> Annual unified transit software license shared between AMC and GMRC.</li>
              <li><strong>Cost Avoidance ROI:</strong> Eliminating 45 minutes of manual logbook compilation per station/depot per morning shift; reducing commuter churn during waterlogging disruptions through coordinated modal transfers.</li>
              <li><strong>Zero Cloud Lock-in:</strong> Lightweight architecture can be hosted on Ahmedabad Smart City on-premise servers without recurring third-party AI or cloud API expenses.</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-400 italic text-center">
        * Note: This document outlines an architectural proposal and business model feasibility assessment submitted for MetroHack PS-13 evaluation.
      </div>
    </div>
  );
}
