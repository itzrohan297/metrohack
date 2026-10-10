import React, { useState } from 'react';
import { IconAlertTriangle, IconCheckCircle, IconMapPin, IconClock } from './Icons';

export default function ExceptionsSection({ exceptions, weather }) {
  const [filterSeverity, setFilterSeverity] = useState('ALL');
  const [acknowledgedMap, setAcknowledgedMap] = useState({});
  const [actionTakenMap, setActionTakenMap] = useState({});

  if (!exceptions || exceptions.length === 0) {
    return (
      <div className="card empty-state">
        <IconCheckCircle className="w-8 h-8 text-emerald mb-2" />
        <h3 className="text-base font-bold text-slate-800">No Critical Operational Exceptions Detected</h3>
        <p className="text-sm text-slate-500">All corridors, AFC gates, and feeder bus routes are operating within nominal thresholds.</p>
      </div>
    );
  }

  const handleToggleAcknowledge = (id) => {
    setAcknowledgedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleDispatchAction = (id) => {
    setActionTakenMap((prev) => ({
      ...prev,
      [id]: true,
    }));
  };

  const filteredExceptions = exceptions.filter((ex) => {
    if (filterSeverity === 'ALL') return true;
    return ex.severity === filterSeverity;
  });

  return (
    <div className="exceptions-section">
      {/* Section Header & Weather Context Alert */}
      <div className="section-header-row">
        <div>
          <h2 className="section-title flex-row items-center gap-2">
            <IconAlertTriangle className="w-5 h-5 text-rose" />
            <span>Active Operational Exceptions & Ground Evidence</span>
          </h2>
          <p className="section-subtitle">
            Telemetry-detected anomalies across track, station concourses, and bus corridors
          </p>
        </div>

        {/* Severity Filter Tabs */}
        <div className="filter-pill-group">
          {['ALL', 'CRITICAL', 'MODERATE', 'ADVISORY'].map((sev) => (
            <button
              key={sev}
              type="button"
              className={`filter-pill ${filterSeverity === sev ? 'active' : ''}`}
              onClick={() => setFilterSeverity(sev)}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Environmental Warning Banner (Only shown if rainfall or severe weather exists) */}
      {weather && weather.rainfallMm > 0 && (
        <div className="weather-impact-alert">
          <div className="flex-row items-start gap-3">
            <span className="weather-icon-badge">🌧️</span>
            <div>
              <h4 className="font-bold text-sm text-blue-900">
                Weather Trigger Active: {weather.condition} ({weather.rainfallMm}mm)
              </h4>
              <p className="text-xs text-blue-800 mt-0.5">
                {weather.impact}. Ground telemetry indicates surface bus corridors have slow speeds while elevated/underground metro ridership is elevated.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Exceptions Grid */}
      <div className="exceptions-list">
        {filteredExceptions.map((item) => {
          const isAck = acknowledgedMap[item.id];
          const isDispatched = actionTakenMap[item.id];

          return (
            <div
              key={item.id}
              className={`card exception-card severity-${(item.severity || 'MODERATE').toLowerCase()} ${isAck ? 'acknowledged' : ''}`}
            >
              {/* Card Top Banner */}
              <div className="exception-top">
                <div className="flex-row items-center gap-2">
                  <span className={`badge-severity badge-${(item.severity || 'MODERATE').toLowerCase()}`}>
                    {item.severity || 'MODERATE'}
                  </span>
                  <span className={`badge-mode mode-${(item.mode || 'Metro').toLowerCase()}`}>
                    {item.mode || 'Metro'}
                  </span>
                  <span className="exception-id">{item.id}</span>
                </div>

                <div className="flex-row items-center gap-3 text-xs text-slate-500">
                  <span className="flex-row items-center gap-1">
                    <IconClock className="w-3.5 h-3.5" />
                    Detected: {item.timeDetected}
                  </span>
                  <span className="status-indicator">
                    Status: <strong>{isDispatched ? 'Action Dispatched' : item.status}</strong>
                  </span>
                </div>
              </div>

              {/* Title & Location */}
              <div className="exception-title-row">
                <h3 className="exception-title">{item.title}</h3>
                <div className="location-tag">
                  <IconMapPin className="w-3.5 h-3.5" />
                  <span>{item.location}</span>
                </div>
              </div>

              {/* Evidence Callout */}
              <div className="evidence-box">
                <div className="callout-header">
                  <span className="callout-label text-slate-700">🔎 Ground Telemetry & Evidence:</span>
                </div>
                <p className="callout-text">{item.evidence}</p>
              </div>

              {/* Root Cause Supported by Data */}
              <div className="rootcause-box">
                <span className="font-semibold text-xs text-slate-700">Identified Root Cause: </span>
                <span className="text-xs text-slate-600">{item.rootCause}</span>
              </div>

              {/* Recommended Operational Action */}
              <div className="action-box">
                <div className="callout-header">
                  <span className="callout-label text-emerald-800">⚡ Recommended Operational Directive:</span>
                </div>
                <p className="action-text">{item.operationalAction}</p>
              </div>

              {/* Action Buttons */}
              <div className="exception-footer">
                <div className="button-row">
                  <button
                    type="button"
                    className={`btn btn-sm ${isAck ? 'btn-acknowledged' : 'btn-outline'}`}
                    onClick={() => handleToggleAcknowledge(item.id)}
                  >
                    {isAck ? '✓ Acknowledged' : 'Acknowledge Incident'}
                  </button>

                  <button
                    type="button"
                    className={`btn btn-sm ${isDispatched ? 'btn-dispatched' : 'btn-primary'}`}
                    onClick={() => handleDispatchAction(item.id)}
                    disabled={isDispatched}
                  >
                    {isDispatched ? '✓ Operations Team Dispatched' : 'Dispatch Field Team'}
                  </button>
                </div>

                {isDispatched && (
                  <span className="text-xs font-semibold text-emerald-700">
                    Field order dispatched to station controller / depot manager.
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
