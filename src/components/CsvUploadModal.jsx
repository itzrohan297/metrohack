import React, { useState, useRef, useEffect } from 'react';
import { parseTransitCSV, downloadSampleCsvTemplate, downloadBenchmarkCsvTemplate, BENCHMARK_CSV_CONTENT } from '../utils/csvParser';
import { IconUpload, IconDownload, IconX, IconCheckCircle, IconAlertTriangle } from './Icons';

export default function CsvUploadModal({ isOpen, onClose, onApplyCustomData }) {
  const [dragActive, setDragActive] = useState(false);
  const [parsedResult, setParsedResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [fileName, setFileName] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [showErrorsList, setShowErrorsList] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLoadOfficialBenchmarks = () => {
    setFileName('ahmedabad_published_benchmarks.csv (Official GMRC / Janmarg / AMTS)');
    setErrorMsg('');
    setIsParsing(true);
    setTimeout(() => {
      const result = parseTransitCSV(BENCHMARK_CSV_CONTENT);
      setIsParsing(false);
      if (result.success) {
        setParsedResult(result);
      }
    }, 150);
  };

  const handleFileProcess = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      setErrorMsg('Please select a valid .csv file.');
      setParsedResult(null);
      return;
    }

    setFileName(file.name);
    setErrorMsg('');
    setIsParsing(true);

    const reader = new FileReader();
    reader.onload = (e) => {
      setIsParsing(false);
      const text = e.target.result;
      const result = parseTransitCSV(text);
      if (result.success) {
        setParsedResult(result);
        setErrorMsg('');
      } else {
        setErrorMsg(result.error);
        setParsedResult(null);
      }
    };
    reader.onerror = () => {
      setIsParsing(false);
      setErrorMsg('Error reading file. Please try again.');
    };
    reader.readAsText(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileProcess(e.dataTransfer.files[0]);
    }
  };

  const handleApply = () => {
    if (parsedResult && parsedResult.success) {
      onApplyCustomData(parsedResult);
      onClose();
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div>
            <h3 className="modal-title flex-row items-center gap-2">
              <IconUpload className="w-5 h-5 text-indigo" />
              <span>Import Transit Operations CSV</span>
            </h3>
            <p className="modal-subtitle">
              Validate and load custom multimodal ridership and exception telemetry
            </p>
          </div>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close modal">
            <IconX className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="modal-body">
          {/* Instructions & Template Links */}
          <div className="csv-instruction-box">
            <p className="text-xs text-slate-600">
              Expected CSV columns: <code>date, mode, station_or_corridor, ridership, on_time_pct, incident_type, severity, notes</code>
            </p>
            <div className="flex-row items-center gap-2 mt-2 flex-wrap">
              <button
                type="button"
                className="btn btn-primary btn-xs flex-row items-center gap-1"
                onClick={handleLoadOfficialBenchmarks}
                title="Populate authentic Ahmedabad transit benchmarks published by GMRC, AJL, and AMTS"
              >
                <span>⚡ Load Official Benchmarks (1-Click)</span>
              </button>

              <button
                type="button"
                className="btn btn-outline btn-xs flex-row items-center gap-1"
                onClick={downloadBenchmarkCsvTemplate}
                title="Download official published benchmarks CSV"
              >
                <IconDownload className="w-3 h-3" />
                <span>Benchmarks CSV</span>
              </button>

              <button
                type="button"
                className="btn btn-outline btn-xs flex-row items-center gap-1"
                onClick={downloadSampleCsvTemplate}
                title="Download incident demo template CSV"
              >
                <IconDownload className="w-3 h-3" />
                <span>Sample Incidents CSV</span>
              </button>
            </div>
          </div>

          {/* Drag & Drop Target */}
          <div
            className={`dropzone ${dragActive ? 'active' : ''} ${isParsing ? 'opacity-70 pointer-events-none' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            tabIndex={0}
            role="button"
            aria-label="Drag and drop or press Enter to upload transit operations CSV"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFileProcess(e.target.files[0])}
            />
            <IconUpload className="w-8 h-8 text-slate-400 mb-2" />
            <p className="font-semibold text-sm text-slate-700">
              {isParsing ? 'Parsing and validating CSV in memory...' : (
                <>Drag and drop your CSV here, or <span className="text-indigo underline cursor-pointer">browse file</span></>
              )}
            </p>
            <p className="text-xs text-slate-500 mt-1">Works 100% offline in browser memory. Max 5MB.</p>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="alert-error-box flex-row items-start gap-2">
              <IconAlertTriangle className="w-4 h-4 text-rose flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-xs text-rose-800">CSV Validation Error:</span>
                <p className="text-xs text-rose-700 mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Parsed Success Summary */}
          {parsedResult && parsedResult.success && (
            <div className="parsed-summary-box">
              <div className="flex-row items-center gap-2 text-emerald-800 mb-2">
                <IconCheckCircle className="w-4 h-4 text-emerald" />
                <span className="font-bold text-xs">File Validated Successfully: {fileName}</span>
              </div>

              {/* Partial Import Explanation if rows were skipped */}
              {parsedResult.summary.errorsCount > 0 && (
                <div className="mb-3 p-2.5 rounded bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                  <div className="flex-row items-center justify-between">
                    <span className="font-semibold">
                      ⚠️ Notice: {parsedResult.summary.rowCount} rows accepted, {parsedResult.summary.errorsCount} rows skipped due to invalid data format.
                    </span>
                    <button
                      type="button"
                      className="text-amber-800 underline font-semibold cursor-pointer"
                      onClick={() => setShowErrorsList(!showErrorsList)}
                    >
                      {showErrorsList ? 'Hide Skipped Rows' : `Inspect ${parsedResult.summary.errorsCount} Skipped Rows`}
                    </button>
                  </div>
                  {showErrorsList && (
                    <ul className="list-disc pl-4 mt-2 space-y-0.5 text-amber-800 font-mono text-[11px] max-h-28 overflow-y-auto">
                      {parsedResult.summary.errors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="summary-pills-row">
                <div className="summary-pill">
                  <span className="label">Accepted Rows:</span> <strong>{parsedResult.summary.rowCount}</strong>
                </div>
                <div className="summary-pill">
                  <span className="label">Total Ridership:</span> <strong>{parsedResult.summary.totalRidership.toLocaleString()}</strong>
                </div>
                <div className="summary-pill">
                  <span className="label">Metro:</span> <strong>{parsedResult.summary.metroRidership.toLocaleString()}</strong>
                </div>
                <div className="summary-pill">
                  <span className="label">BRTS:</span> <strong>{parsedResult.summary.brtsRidership.toLocaleString()}</strong>
                </div>
                <div className="summary-pill">
                  <span className="label">AMTS:</span> <strong>{parsedResult.summary.amtsRidership.toLocaleString()}</strong>
                </div>
              </div>

              {/* Table preview (first 4 rows) */}
              <div className="preview-table-wrap">
                <table className="mini-table">
                  <thead>
                    <tr>
                      <th>Mode</th>
                      <th>Station / Corridor</th>
                      <th>Ridership</th>
                      <th>Incident</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedResult.rows.slice(0, 4).map((r, i) => (
                      <tr key={i}>
                        <td>{r.mode}</td>
                        <td>{r.station}</td>
                        <td>{r.ridership.toLocaleString()}</td>
                        <td>{r.incidentType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!parsedResult || !parsedResult.success}
            onClick={handleApply}
          >
            Apply Dataset to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
