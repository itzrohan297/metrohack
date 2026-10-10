import React, { useState } from 'react';
import Header from './components/Header';
import KpiCards from './components/KpiCards';
import RidershipCharts from './components/RidershipCharts';
import ExceptionsSection from './components/ExceptionsSection';
import MorningBrief from './components/MorningBrief';
import StationCorridorTable from './components/StationCorridorTable';
import CsvUploadModal from './components/CsvUploadModal';
import PilotProposal from './components/PilotProposal';
import { DATASETS_BY_DATE } from './data/transitData';
import { evaluateTransitExceptions } from './utils/exceptionEngine';
import './App.css';

export default function App() {
  const [selectedDate, setSelectedDate] = useState('2026-10-10');
  const [activeView, setActiveView] = useState('brief');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [customData, setCustomData] = useState(null);

  // Active dataset resolution (uploaded CSV overrides default if present)
  const defaultDataset = DATASETS_BY_DATE[selectedDate] || DATASETS_BY_DATE['2026-10-10'];

  const activeDataset = customData
    ? {
        ...defaultDataset,
        metrics: {
          ...defaultDataset.metrics,
          totalRidership: customData.summary.totalRidership,
          metroRidership: customData.summary.metroRidership,
          brtsRidership: customData.summary.brtsRidership,
          amtsRidership: customData.summary.amtsRidership,
        },
        stations: customData.rows.map((r) => ({
          name: r.station,
          mode: r.mode,
          ridership: r.ridership,
          capacityPct: Math.min(98, Math.round(50 + (r.ridership % 45))),
          status: r.incidentType !== 'None' ? r.incidentType : 'Normal',
          gatesActive: 'Active',
          transferWaitTime: '2.5 mins',
        })),
        exceptions: [
          ...customData.rows
            .filter((r) => r.incidentType && r.incidentType !== 'None')
            .map((r, idx) => ({
              id: `CSV-EX-${idx + 1}`,
              severity: r.severity || 'MODERATE',
              mode: r.mode,
              location: r.station,
              title: r.incidentType,
              evidence: r.notes || `Telemetry flag reported at ${r.station} on ${r.date}`,
              rootCause: `Corridor event captured in uploaded dataset for ${r.station}`,
              operationalAction: `Coordinate immediate corridor inspection and frequency adjustments for ${r.mode}`,
              status: 'Uploaded',
              timeDetected: '08:30 AM',
            })),
          ...evaluateTransitExceptions(
            {
              metroRidership: customData.summary.metroRidership,
              brtsRidership: customData.summary.brtsRidership,
              amtsRidership: customData.summary.amtsRidership,
              metroTarget: defaultDataset.metrics.metroTarget,
              brtsTarget: defaultDataset.metrics.brtsTarget,
              amtsTarget: defaultDataset.metrics.amtsTarget,
              metroOnTimePct: 92.0,
              brtsOnTimePct: 84.5,
              amtsOnTimePct: 80.2,
            },
            defaultDataset.metrics,
            defaultDataset.weather,
            []
          ).map((ex) => ({
            ...ex,
            title: ex.observedFact,
            rootCause: ex.hypothesis,
            operationalAction: ex.recommendedAction,
            status: 'Engine Flagged',
            timeDetected: '08:45 AM',
          })),
        ],
      }
    : defaultDataset;

  const handleApplyCustomData = (parsed) => {
    setCustomData(parsed);
  };

  const handleResetToStandard = () => {
    setCustomData(null);
  };

  return (
    <div className="app-shell">
      {/* Top Header & Global Controls */}
      <Header
        selectedDate={selectedDate}
        onDateChange={(d) => {
          setSelectedDate(d);
          setCustomData(null); // Reset custom override on date switch
        }}
        weather={activeDataset.weather}
        onOpenUpload={() => setIsUploadModalOpen(true)}
        activeView={activeView}
        onViewChange={(v) => setActiveView(v)}
      />

      {/* Uploaded Custom Data Banner */}
      {customData && (
        <div className="custom-data-alert no-print">
          <div className="flex-row items-center justify-between">
            <span className="text-xs font-semibold text-indigo-900">
              ⚡ Displaying custom dataset loaded from CSV ({customData.summary.rowCount} station records, {customData.summary.totalRidership.toLocaleString()} total ridership).
            </span>
            <button
              type="button"
              className="btn btn-outline btn-xs"
              onClick={handleResetToStandard}
            >
              Reset to Standard Demo Data
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="main-content">
        {/* VIEW 1: PS-13 Morning Brief (Core Executive Deliverable) */}
        {activeView === 'brief' && (
          <MorningBrief
            date={activeDataset.date}
            weather={activeDataset.weather}
            metrics={activeDataset.metrics}
            exceptions={activeDataset.exceptions}
            recommendations={activeDataset.recommendations}
          />
        )}

        {/* VIEW 2: Full Operations Dashboard */}
        {activeView === 'dashboard' && (
          <div className="dashboard-view space-y-6">
            <KpiCards
              metrics={activeDataset.metrics}
              onJumpToExceptions={() => setActiveView('exceptions')}
            />

            <RidershipCharts
              hourlyData={activeDataset.hourlyRidership}
              metrics={activeDataset.metrics}
            />

            <StationCorridorTable stations={activeDataset.stations} />

            <div className="dashboard-exceptions-preview">
              <ExceptionsSection
                exceptions={activeDataset.exceptions}
                weather={activeDataset.weather}
              />
            </div>
          </div>
        )}

        {/* VIEW 3: Dedicated Exceptions & Incident Evidence */}
        {activeView === 'exceptions' && (
          <div className="exceptions-view">
            <ExceptionsSection
              exceptions={activeDataset.exceptions}
              weather={activeDataset.weather}
            />
          </div>
        )}

        {/* VIEW 4: Hubs & Interchanges */}
        {activeView === 'stations' && (
          <div className="stations-view">
            <StationCorridorTable stations={activeDataset.stations} />
          </div>
        )}

        {/* VIEW 5: Feasible Pilot & PPP Business Model Proposal */}
        {activeView === 'pilot' && (
          <div className="pilot-view">
            <PilotProposal />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer no-print">
        <div className="footer-content">
          <div>
            <strong>MetroHack Hackathon — Problem Statement PS-13</strong>
            <p className="text-xs text-slate-500">
              The Two-Minute Morning Brief for Metro, BRTS and AMTS operations &bull; Offline-first &bull; Lightweight
            </p>
          </div>
          <div className="footer-links">
            <span className="badge-demo-footer">Demo Simulation Dataset</span>
            <span className="text-xs text-slate-500">Ahmedabad Unified Transit</span>
          </div>
        </div>
      </footer>

      {/* CSV Upload Modal */}
      <CsvUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onApplyCustomData={handleApplyCustomData}
      />
    </div>
  );
}
