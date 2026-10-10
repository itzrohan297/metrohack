import React from 'react';
import { IconMetro, IconBus, IconActivity, IconAlertTriangle } from './Icons';

export default function KpiCards({ metrics, onJumpToExceptions }) {
  if (!metrics) return null;

  const totalDelta = metrics.totalRidership - metrics.totalLastWeek;
  const totalDeltaPct = ((totalDelta / metrics.totalLastWeek) * 100).toFixed(1);
  const isTotalUp = totalDelta >= 0;

  const metroDelta = metrics.metroRidership - metrics.metroTarget;
  const metroDeltaPct = ((metroDelta / metrics.metroTarget) * 100).toFixed(1);

  const brtsDelta = metrics.brtsRidership - metrics.brtsTarget;
  const brtsDeltaPct = ((brtsDelta / metrics.brtsTarget) * 100).toFixed(1);

  const amtsDelta = metrics.amtsRidership - metrics.amtsTarget;
  const amtsDeltaPct = ((amtsDelta / metrics.amtsTarget) * 100).toFixed(1);

  return (
    <div className="kpi-grid">
      {/* Total Network Card */}
      <div className="kpi-card total-card">
        <div className="kpi-header">
          <span className="kpi-title">Total Multimodal Ridership</span>
          <span className="kpi-icon-wrap bg-indigo-soft">
            <IconActivity className="w-5 h-5 text-indigo" />
          </span>
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value">{metrics.totalRidership.toLocaleString()}</span>
          <span className={`kpi-badge ${isTotalUp ? 'badge-green' : 'badge-red'}`}>
            {isTotalUp ? `+${totalDeltaPct}%` : `${totalDeltaPct}%`} vs LW
          </span>
        </div>
        <div className="kpi-footer">
          <span>Target: {metrics.totalTarget.toLocaleString()}</span>
          <span>{((metrics.totalRidership / metrics.totalTarget) * 100).toFixed(1)}% achieved</span>
        </div>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fill fill-indigo"
            style={{ width: `${Math.min(100, (metrics.totalRidership / metrics.totalTarget) * 100)}%` }}
          />
        </div>
      </div>

      {/* Metro Card */}
      <div className="kpi-card metro-card">
        <div className="kpi-header">
          <div className="flex-row items-center gap-2">
            <span className="kpi-pill pill-metro">GMRC Metro</span>
            <span className="kpi-title">Elevated & UG</span>
          </div>
          <span className="kpi-icon-wrap bg-blue-soft">
            <IconMetro className="w-5 h-5 text-blue" />
          </span>
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value">{metrics.metroRidership.toLocaleString()}</span>
          <span className="kpi-badge badge-green">
            {metrics.metroOnTimePct}% On-Time
          </span>
        </div>
        <div className="kpi-footer">
          <span>Target: {metrics.metroTarget.toLocaleString()}</span>
          <span className={metroDelta >= 0 ? 'text-green' : 'text-red'}>
            {metroDelta >= 0 ? `+${metroDeltaPct}%` : `${metroDeltaPct}%`}
          </span>
        </div>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fill fill-blue"
            style={{ width: `${Math.min(100, (metrics.metroRidership / metrics.metroTarget) * 100)}%` }}
          />
        </div>
      </div>

      {/* BRTS Card */}
      <div className="kpi-card brts-card">
        <div className="kpi-header">
          <div className="flex-row items-center gap-2">
            <span className="kpi-pill pill-brts">Janmarg BRTS</span>
            <span className="kpi-title">Dedicated Corridor</span>
          </div>
          <span className="kpi-icon-wrap bg-emerald-soft">
            <IconBus className="w-5 h-5 text-emerald" />
          </span>
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value">{metrics.brtsRidership.toLocaleString()}</span>
          <span className={`kpi-badge ${metrics.brtsOnTimePct < 85 ? 'badge-amber' : 'badge-green'}`}>
            {metrics.brtsOnTimePct}% On-Time
          </span>
        </div>
        <div className="kpi-footer">
          <span>Target: {metrics.brtsTarget.toLocaleString()}</span>
          <span className={brtsDelta >= 0 ? 'text-green' : 'text-amber'}>
            {brtsDelta >= 0 ? `+${brtsDeltaPct}%` : `${brtsDeltaPct}%`}
          </span>
        </div>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fill fill-emerald"
            style={{ width: `${Math.min(100, (metrics.brtsRidership / metrics.brtsTarget) * 100)}%` }}
          />
        </div>
      </div>

      {/* AMTS Card */}
      <div className="kpi-card amts-card">
        <div className="kpi-header">
          <div className="flex-row items-center gap-2">
            <span className="kpi-pill pill-amts">AMTS Bus</span>
            <span className="kpi-title">Feeder & City</span>
          </div>
          <span className="kpi-icon-wrap bg-amber-soft">
            <IconBus className="w-5 h-5 text-amber" />
          </span>
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value">{metrics.amtsRidership.toLocaleString()}</span>
          <span className={`kpi-badge ${metrics.amtsOnTimePct < 85 ? 'badge-amber' : 'badge-green'}`}>
            {metrics.amtsOnTimePct}% On-Time
          </span>
        </div>
        <div className="kpi-footer">
          <span>Target: {metrics.amtsTarget.toLocaleString()}</span>
          <span className={amtsDelta >= 0 ? 'text-green' : 'text-amber'}>
            {amtsDelta >= 0 ? `+${amtsDeltaPct}%` : `${amtsDeltaPct}%`}
          </span>
        </div>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fill fill-amber"
            style={{ width: `${Math.min(100, (metrics.amtsRidership / metrics.amtsTarget) * 100)}%` }}
          />
        </div>
      </div>

      {/* Network Reliability & Exceptions Card */}
      <div className="kpi-card alert-summary-card">
        <div className="kpi-header">
          <span className="kpi-title">Active Operations Alerts</span>
          <span className="kpi-icon-wrap bg-rose-soft">
            <IconAlertTriangle className="w-5 h-5 text-rose" />
          </span>
        </div>
        <div className="kpi-value-row">
          <span className="kpi-value text-rose">{metrics.activeIncidentsCount}</span>
          <button
            type="button"
            className="link-button"
            onClick={onJumpToExceptions}
          >
            Review Evidence &rarr;
          </button>
        </div>
        <div className="kpi-footer">
          <span>Overall System OTP</span>
          <span className="font-semibold text-slate-700">{metrics.overallOnTimePct}%</span>
        </div>
        <div className="progress-bar-bg">
          <div
            className="progress-bar-fill fill-rose"
            style={{ width: `${metrics.overallOnTimePct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
