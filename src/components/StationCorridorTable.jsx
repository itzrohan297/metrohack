import React, { useState } from 'react';
import { IconMapPin } from './Icons';

export default function StationCorridorTable({ stations }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState('ALL');

  if (!stations || stations.length === 0) {
    return <div className="card empty-state">No station or corridor records available.</div>;
  }

  const filtered = stations.filter((st) => {
    const matchesSearch = st.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.mode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      st.status.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesMode = filterMode === 'ALL' || st.mode.toUpperCase().includes(filterMode);
    return matchesSearch && matchesMode;
  });

  return (
    <div className="card station-table-card">
      <div className="table-header-row">
        <div>
          <h3 className="section-title flex-row items-center gap-2">
            <IconMapPin className="w-5 h-5 text-indigo" />
            <span>Key Multimodal Hubs & Station Corridors</span>
          </h3>
          <p className="section-subtitle">
            Transfer efficiency, concourse gate telemetry, and capacity utilization
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex-row items-center gap-3">
          <input
            type="text"
            className="search-input"
            placeholder="Search hub or corridor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />

          <select
            className="select-input select-sm"
            value={filterMode}
            onChange={(e) => setFilterMode(e.target.value)}
          >
            <option value="ALL">All Modes</option>
            <option value="METRO">Metro</option>
            <option value="BRTS">BRTS</option>
            <option value="AMTS">AMTS</option>
          </select>
        </div>
      </div>

      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Transit Hub / Station</th>
              <th>Network Integration</th>
              <th>Today's Volume (Pax)</th>
              <th>Capacity Utilization</th>
              <th>AFC Gates Active</th>
              <th>Transfer Wait Time</th>
              <th>Operational Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((station, idx) => (
              <tr key={idx}>
                <td>
                  <strong>{station.name}</strong>
                </td>
                <td>
                  <span className="badge-mode-pill">{station.mode}</span>
                </td>
                <td className="font-semibold">{station.ridership.toLocaleString()}</td>
                <td>
                  <div className="flex-row items-center gap-2">
                    <div className="progress-bar-bg w-24">
                      <div
                        className={`progress-bar-fill ${station.capacityPct > 85 ? 'fill-rose' : 'fill-blue'}`}
                        style={{ width: `${station.capacityPct}%` }}
                      />
                    </div>
                    <span className="text-xs font-semibold">{station.capacityPct}%</span>
                  </div>
                </td>
                <td>
                  <span className={station.gatesActive.includes('6/9') ? 'text-rose font-bold' : 'text-slate-700'}>
                    {station.gatesActive}
                  </span>
                </td>
                <td className="font-medium text-slate-700">{station.transferWaitTime}</td>
                <td>
                  <span
                    className={`status-pill ${
                      station.status.includes('Congestion') || station.status.includes('Delay')
                        ? 'pill-warning'
                        : 'pill-success'
                    }`}
                  >
                    {station.status}
                  </span>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan="7" className="text-center py-6 text-slate-500">
                  No matching transit hubs found for query "{searchQuery}".
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
