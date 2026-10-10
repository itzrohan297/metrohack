import React from 'react';
import { SAMPLE_DATES } from '../data/transitData';
import { IconPrinter, IconUpload, IconDownload, IconCloudRain } from './Icons';
import { downloadSampleCsvTemplate } from '../utils/csvParser';

export default function Header({
  selectedDate,
  onDateChange,
  weather,
  onOpenUpload,
  activeView,
  onViewChange,
}) {
  const handlePrint = () => {
    onViewChange('brief');
    setTimeout(() => {
      window.print();
    }, 120);
  };

  return (
    <header className="header-container no-print">
      {/* Top Banner with Demo Data Warning */}
      <div className="demo-banner">
        <span className="demo-pill">DEMO / PROTOTYPE</span>
        <span>
          <strong>SIMULATED DATA ONLY:</strong> This operations platform uses realistic synthetic transit models for Ahmedabad (GMRC Metro, Janmarg BRTS & AMTS) demonstration. Not real-time GMRC telemetry.
        </span>
      </div>

      {/* Main Header Content */}
      <div className="header-main">
        <div className="header-branding">
          <div className="brand-badge">UMOC</div>
          <div>
            <h1 className="header-title">The Two-Minute Morning Brief</h1>
            <p className="header-subtitle">
              Ahmedabad Unified Multimodal Transit Operations &bull; GMRC Metro &bull; Janmarg BRTS &bull; AMTS
            </p>
          </div>
        </div>

        {/* Global Controls */}
        <div className="header-actions">
          {/* Date Selector */}
          <div className="control-group">
            <label htmlFor="date-select" className="control-label">Operating Date:</label>
            <select
              id="date-select"
              className="select-input"
              value={selectedDate}
              onChange={(e) => onDateChange(e.target.value)}
            >
              {SAMPLE_DATES.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="button-group">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={downloadSampleCsvTemplate}
              title="Download standard transit data CSV template"
            >
              <IconDownload className="w-4 h-4" />
              <span>CSV Template</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={onOpenUpload}
              title="Upload your own operational CSV dataset"
            >
              <IconUpload className="w-4 h-4" />
              <span>Upload CSV</span>
            </button>

            <button
              type="button"
              className="btn btn-primary"
              onClick={handlePrint}
              title="Print Morning Brief or Save as PDF"
            >
              <IconPrinter className="w-4 h-4" />
              <span>Print Brief (PDF)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation tabs & Weather ribbon */}
      <div className="header-subbar">
        <nav className="nav-tabs" aria-label="Main Navigation">
          <button
            type="button"
            className={`nav-tab ${activeView === 'brief' ? 'active' : ''}`}
            onClick={() => onViewChange('brief')}
          >
            📋 Morning Brief
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'dashboard' ? 'active' : ''}`}
            onClick={() => onViewChange('dashboard')}
          >
            📊 Operations Dashboard
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'exceptions' ? 'active' : ''}`}
            onClick={() => onViewChange('exceptions')}
          >
            ⚠️ Exceptions & Evidence
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'stations' ? 'active' : ''}`}
            onClick={() => onViewChange('stations')}
          >
            🚉 Hubs & Interchanges
          </button>
          <button
            type="button"
            className={`nav-tab ${activeView === 'pilot' ? 'active' : ''}`}
            onClick={() => onViewChange('pilot')}
          >
            🚀 Pilot & PPP Model
          </button>
        </nav>

        {weather && (
          <div className="weather-pill">
            <IconCloudRain className="w-4 h-4 text-cyan" />
            <span className="font-semibold">{weather.condition} ({weather.temp})</span>
            {weather.rainfallMm > 0 && (
              <span className="weather-alert-tag">{weather.rainfallMm}mm rain recorded</span>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
