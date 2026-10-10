import React, { useState } from 'react';

export default function RidershipCharts({ hourlyData, metrics }) {
  const [activeModeFilter, setActiveModeFilter] = useState('all');
  const [hoveredIndex, setHoveredIndex] = useState(null);

  if (!hourlyData || hourlyData.length === 0) {
    return <div className="card empty-state">No hourly ridership telemetry available for this date.</div>;
  }

  // Calculate scales for SVG
  const width = 640;
  const height = 240;
  const padding = { top: 20, right: 30, bottom: 35, left: 45 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Max value calculation
  const maxVal = Math.max(
    ...hourlyData.map((d) => Math.max(d.metro, d.brts, d.amts))
  ) * 1.15 || 30000;

  const divisor = hourlyData.length > 1 ? hourlyData.length - 1 : 1;
  const getX = (index) => padding.left + (index / divisor) * chartWidth;
  const getY = (val) => padding.top + chartHeight - (val / maxVal) * chartHeight;

  // Line paths generator
  const createPath = (key) => {
    return hourlyData.reduce((path, d, i) => {
      const x = getX(i);
      const y = getY(d[key]);
      return i === 0 ? `M ${x} ${y}` : `${path} L ${x} ${y}`;
    }, '');
  };

  const metroPath = createPath('metro');
  const brtsPath = createPath('brts');
  const amtsPath = createPath('amts');

  // Modal shares
  const totalRidership = metrics?.totalRidership || 1;
  const metroPct = (((metrics?.metroRidership || 0) / totalRidership) * 100).toFixed(1);
  const brtsPct = (((metrics?.brtsRidership || 0) / totalRidership) * 100).toFixed(1);
  const amtsPct = (((metrics?.amtsRidership || 0) / totalRidership) * 100).toFixed(1);

  // Peak band sums
  const morningPeak = hourlyData
    .filter((d) => ['08:00', '09:00', '10:00'].includes(d.time))
    .reduce((acc, d) => acc + d.metro + d.brts + d.amts, 0);

  const eveningPeak = hourlyData
    .filter((d) => ['17:00', '18:00', '19:00', '20:00'].includes(d.time))
    .reduce((acc, d) => acc + d.metro + d.brts + d.amts, 0);

  const middayOffPeak = hourlyData
    .filter((d) => ['11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].includes(d.time))
    .reduce((acc, d) => acc + d.metro + d.brts + d.amts, 0);

  return (
    <div className="charts-container">
      {/* Main Hourly Chart Card */}
      <div className="card chart-card main-chart">
        <div className="chart-header">
          <div>
            <h3 className="section-title">Hourly Ridership by Transit Mode</h3>
            <p className="section-subtitle">
              Interactive timeline of passenger tap-ins and boardings (06:00 to 22:00)
            </p>
          </div>

          {/* Mode toggle */}
          <div className="mode-toggle-group">
            <button
              type="button"
              className={`toggle-btn ${activeModeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setActiveModeFilter('all')}
            >
              All Modes
            </button>
            <button
              type="button"
              className={`toggle-btn btn-metro ${activeModeFilter === 'metro' ? 'active' : ''}`}
              onClick={() => setActiveModeFilter('metro')}
            >
              Metro
            </button>
            <button
              type="button"
              className={`toggle-btn btn-brts ${activeModeFilter === 'brts' ? 'active' : ''}`}
              onClick={() => setActiveModeFilter('brts')}
            >
              BRTS
            </button>
            <button
              type="button"
              className={`toggle-btn btn-amts ${activeModeFilter === 'amts' ? 'active' : ''}`}
              onClick={() => setActiveModeFilter('amts')}
            >
              AMTS
            </button>
          </div>
        </div>

        {/* SVG Chart */}
        <div className="svg-wrapper">
          <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto">
            {/* Grid Lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((pct, i) => {
              const yVal = padding.top + chartHeight * (1 - pct);
              const labelVal = Math.round((maxVal * pct) / 1000) + 'k';
              return (
                <g key={i}>
                  <line
                    x1={padding.left}
                    y1={yVal}
                    x2={width - padding.right}
                    y2={yVal}
                    stroke="#e2e8f0"
                    strokeDasharray="3,3"
                  />
                  <text
                    x={padding.left - 8}
                    y={yVal + 4}
                    textAnchor="end"
                    fontSize="11"
                    fill="#94a3b8"
                  >
                    {labelVal}
                  </text>
                </g>
              );
            })}

            {/* X-axis labels */}
            {hourlyData.map((d, i) => {
              if (i % 2 !== 0 && i !== hourlyData.length - 1) return null;
              const xVal = getX(i);
              return (
                <text
                  key={i}
                  x={xVal}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11"
                  fill="#64748b"
                >
                  {d.time}
                </text>
              );
            })}

            {/* Mode Lines */}
            {(activeModeFilter === 'all' || activeModeFilter === 'metro') && (
              <path
                d={metroPath}
                fill="none"
                stroke="#2563eb"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
            {(activeModeFilter === 'all' || activeModeFilter === 'brts') && (
              <path
                d={brtsPath}
                fill="none"
                stroke="#059669"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}
            {(activeModeFilter === 'all' || activeModeFilter === 'amts') && (
              <path
                d={amtsPath}
                fill="none"
                stroke="#d97706"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
            )}

            {/* Hover trigger zones */}
            {hourlyData.map((d, i) => {
              const xVal = getX(i);
              const isHovered = hoveredIndex === i;
              return (
                <g
                  key={i}
                  onMouseEnter={() => setHoveredIndex(i)}
                  onMouseLeave={() => setHoveredIndex(null)}
                  style={{ cursor: 'pointer' }}
                >
                  <rect
                    x={xVal - chartWidth / hourlyData.length / 2}
                    y={padding.top}
                    width={chartWidth / hourlyData.length}
                    height={chartHeight}
                    fill="transparent"
                  />
                  {isHovered && (
                    <>
                      <line
                        x1={xVal}
                        y1={padding.top}
                        x2={xVal}
                        y2={padding.top + chartHeight}
                        stroke="#64748b"
                        strokeDasharray="2,2"
                      />
                      {(activeModeFilter === 'all' || activeModeFilter === 'metro') && (
                        <circle cx={xVal} cy={getY(d.metro)} r="5" fill="#2563eb" stroke="#fff" strokeWidth="2" />
                      )}
                      {(activeModeFilter === 'all' || activeModeFilter === 'brts') && (
                        <circle cx={xVal} cy={getY(d.brts)} r="5" fill="#059669" stroke="#fff" strokeWidth="2" />
                      )}
                      {(activeModeFilter === 'all' || activeModeFilter === 'amts') && (
                        <circle cx={xVal} cy={getY(d.amts)} r="5" fill="#d97706" stroke="#fff" strokeWidth="2" />
                      )}
                    </>
                  )}
                </g>
              );
            })}
          </svg>
        </div>

        {/* Live Hover Tooltip Panel */}
        <div className="chart-tooltip-bar">
          {hoveredIndex !== null ? (
            <div className="tooltip-content">
              <span className="tooltip-time">Time: <strong>{hourlyData[hoveredIndex].time}</strong></span>
              <span className="tooltip-badge text-blue">Metro: <strong>{hourlyData[hoveredIndex].metro.toLocaleString()}</strong></span>
              <span className="tooltip-badge text-emerald">BRTS: <strong>{hourlyData[hoveredIndex].brts.toLocaleString()}</strong></span>
              <span className="tooltip-badge text-amber">AMTS: <strong>{hourlyData[hoveredIndex].amts.toLocaleString()}</strong></span>
              <span className="tooltip-badge font-bold">Total: <strong>{(hourlyData[hoveredIndex].metro + hourlyData[hoveredIndex].brts + hourlyData[hoveredIndex].amts).toLocaleString()}</strong></span>
            </div>
          ) : (
            <div className="tooltip-placeholder">
              Hover over any point on the chart above to inspect detailed hourly volumes by mode.
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="chart-legend">
          <div className="legend-item"><span className="legend-dot bg-blue"></span> Metro (GMRC)</div>
          <div className="legend-item"><span className="legend-dot bg-emerald"></span> Janmarg BRTS</div>
          <div className="legend-item"><span className="legend-dot bg-amber"></span> AMTS Bus</div>
        </div>
      </div>

      {/* Side Breakdown Panels */}
      <div className="charts-side-column">
        {/* Modal Split Donut / Bar */}
        <div className="card side-card">
          <h3 className="section-title">Multimodal Share</h3>
          <p className="section-subtitle">Relative distribution across transit layers</p>

          <div className="stacked-bar-container">
            <div className="stacked-bar">
              <div style={{ width: `${metroPct}%` }} className="stacked-seg seg-blue" title={`Metro ${metroPct}%`} />
              <div style={{ width: `${brtsPct}%` }} className="stacked-seg seg-emerald" title={`BRTS ${brtsPct}%`} />
              <div style={{ width: `${amtsPct}%` }} className="stacked-seg seg-amber" title={`AMTS ${amtsPct}%`} />
            </div>
          </div>

          <div className="share-breakdown-list">
            <div className="share-row">
              <span className="flex-row items-center gap-2">
                <span className="legend-dot bg-blue"></span> GMRC Metro
              </span>
              <span className="font-bold">{metroPct}% ({metrics?.metroRidership?.toLocaleString()})</span>
            </div>
            <div className="share-row">
              <span className="flex-row items-center gap-2">
                <span className="legend-dot bg-emerald"></span> Janmarg BRTS
              </span>
              <span className="font-bold">{brtsPct}% ({metrics?.brtsRidership?.toLocaleString()})</span>
            </div>
            <div className="share-row">
              <span className="flex-row items-center gap-2">
                <span className="legend-dot bg-amber"></span> AMTS Feeder
              </span>
              <span className="font-bold">{amtsPct}% ({metrics?.amtsRidership?.toLocaleString()})</span>
            </div>
          </div>
        </div>

        {/* Peak vs Off-Peak Card */}
        <div className="card side-card">
          <h3 className="section-title">Peak Band Concentration</h3>
          <p className="section-subtitle">Ridership concentration across operational hours</p>

          <div className="peak-band-list">
            <div className="peak-item">
              <div className="flex-row justify-between text-xs font-semibold">
                <span>Morning Peak (08:00 - 10:00)</span>
                <span>{morningPeak.toLocaleString()} pax</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill fill-indigo" style={{ width: `${(morningPeak / (metrics?.totalRidership || 1)) * 100 * 2.2}%` }}></div>
              </div>
            </div>

            <div className="peak-item">
              <div className="flex-row justify-between text-xs font-semibold">
                <span>Evening Rush (17:00 - 20:00)</span>
                <span>{eveningPeak.toLocaleString()} pax</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill fill-blue" style={{ width: `${(eveningPeak / (metrics?.totalRidership || 1)) * 100 * 2.2}%` }}></div>
              </div>
            </div>

            <div className="peak-item">
              <div className="flex-row justify-between text-xs font-semibold">
                <span>Midday Off-Peak (11:00 - 16:00)</span>
                <span>{middayOffPeak.toLocaleString()} pax</span>
              </div>
              <div className="progress-bar-bg">
                <div className="progress-bar-fill fill-slate" style={{ width: `${(middayOffPeak / (metrics?.totalRidership || 1)) * 100 * 2.2}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
