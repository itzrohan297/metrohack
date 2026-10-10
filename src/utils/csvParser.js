// CSV Parsing and Validation Utility for Transit Operations Data

export function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && i + 1 < line.length && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

export function parseTransitCSV(csvText) {
  if (!csvText || typeof csvText !== 'string' || !csvText.trim()) {
    return { success: false, error: 'Uploaded file is empty.' };
  }

  // Strip Byte Order Mark (BOM) if present
  let cleanText = csvText.charCodeAt(0) === 0xFEFF ? csvText.slice(1) : csvText;
  cleanText = cleanText.trim();

  // Safeguard against unusually large files (> 5MB)
  if (cleanText.length > 5 * 1024 * 1024) {
    return { success: false, error: 'File exceeds 5MB limit. Please upload a daily operations CSV under 5MB.' };
  }

  const lines = cleanText.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) {
    return { success: false, error: 'CSV must contain at least a header row and one data row.' };
  }

  const header = parseCSVLine(lines[0]).map(h => h.toLowerCase());
  
  // Find column indices with alias support
  const modeIdx = header.indexOf('mode');
  const stationIdx = header.indexOf('station_or_corridor') !== -1 
    ? header.indexOf('station_or_corridor') 
    : header.indexOf('station');
  const ridershipIdx = header.indexOf('ridership') !== -1 
    ? header.indexOf('ridership') 
    : header.indexOf('passengers');
  const onTimeIdx = header.indexOf('on_time_pct') !== -1
    ? header.indexOf('on_time_pct')
    : header.indexOf('ridership_delta_pct');
  const incidentIdx = header.indexOf('incident_type');
  const severityIdx = header.indexOf('severity');
  const notesIdx = header.indexOf('notes');
  const dateIdx = header.indexOf('date');

  if (modeIdx === -1) {
    return { success: false, error: 'Missing required column: "mode". Expected columns: date, mode, station_or_corridor (or station), ridership (or passengers), on_time_pct, incident_type, severity, notes.' };
  }
  if (stationIdx === -1) {
    return { success: false, error: 'Missing required column: "station_or_corridor" (or "station").' };
  }
  if (ridershipIdx === -1) {
    return { success: false, error: 'Missing required column: "ridership" (or "passengers").' };
  }

  const rows = [];
  const errors = [];
  let totalRidership = 0;
  let metroCount = 0;
  let brtsCount = 0;
  let amtsCount = 0;

  for (let i = 1; i < lines.length; i++) {
    const rawLine = lines[i];
    const cleanCells = parseCSVLine(rawLine);

    const minRequiredCols = Math.max(modeIdx, stationIdx, ridershipIdx) + 1;
    if (cleanCells.length < minRequiredCols) {
      errors.push(`Row ${i + 1}: Insufficient columns.`);
      continue;
    }

    const mode = cleanCells[modeIdx] || 'Metro';
    const station = cleanCells[stationIdx] || `Station ${i}`;
    const ridershipVal = parseFloat(cleanCells[ridershipIdx]);

    if (isNaN(ridershipVal) || ridershipVal < 0) {
      errors.push(`Row ${i + 1}: Invalid ridership value "${cleanCells[ridershipIdx]}". Must be a non-negative number.`);
      continue;
    }

    const onTimeVal = onTimeIdx !== -1 && !isNaN(parseFloat(cleanCells[onTimeIdx]))
      ? parseFloat(cleanCells[onTimeIdx])
      : 90.0;

    const incidentType = incidentIdx !== -1 ? (cleanCells[incidentIdx] || 'None') : 'None';
    const severity = severityIdx !== -1 ? (cleanCells[severityIdx] || 'LOW') : 'LOW';
    const notes = notesIdx !== -1 ? (cleanCells[notesIdx] || '') : '';
    const dateVal = dateIdx !== -1 ? cleanCells[dateIdx] : 'Uploaded';

    totalRidership += ridershipVal;
    if (mode.toLowerCase().includes('metro')) metroCount += ridershipVal;
    else if (mode.toLowerCase().includes('brts')) brtsCount += ridershipVal;
    else amtsCount += ridershipVal;

    rows.push({
      id: `CSV-${i}`,
      date: dateVal,
      mode,
      station,
      ridership: ridershipVal,
      onTimePct: onTimeVal,
      incidentType,
      severity: severity.toUpperCase(),
      notes,
    });
  }

  if (rows.length === 0) {
    return {
      success: false,
      error: errors.length > 0 ? errors.join('; ') : 'No valid data rows found in CSV.',
    };
  }

  return {
    success: true,
    rows,
    summary: {
      totalRidership,
      metroRidership: metroCount,
      brtsRidership: brtsCount,
      amtsRidership: amtsCount,
      rowCount: rows.length,
      acceptedCount: rows.length,
      errorsCount: errors.length,
      rejectedCount: errors.length,
      errors,
    },
  };
}

export const SAMPLE_CSV_TEMPLATE = `date,mode,station_or_corridor,ridership,on_time_pct,incident_type,severity,notes
2026-10-10,Metro,Kalupur Interchange,48920,98.4,AFC Gate Outage,CRITICAL,Gates 3-5 down optical transceiver fault
2026-10-10,BRTS,Ranip - Akhbarnagar,16125,84.1,Waterlogging Diversion,CRITICAL,Underpass submerged 1.4ft bus rerouting
2026-10-10,AMTS,Vastral Feeder 401,12300,79.6,Feeder Bunching,MODERATE,Missing 10min connection window
2026-10-10,Metro,Old High Court,42100,99.2,Transfer Volume Spike,ADVISORY,Surge from wet surface bus avoidance
2026-10-10,BRTS,Geeta Mandir,34800,87.0,Congestion,MODERATE,Surface traffic backing into terminal
2026-10-10,AMTS,Lal Darwaja,28500,82.4,None,LOW,Nominal operating loop`;

export function downloadSampleCsvTemplate() {
  const blob = new Blob([SAMPLE_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'metrohack_transit_template.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export const BENCHMARK_CSV_CONTENT = `date,mode,station_or_corridor,ridership,on_time_pct,incident_type,severity,notes
2026-05-15,Metro,North-South Line (APMC-Motera),78500,99.1,None,LOW,GMRC official daily aggregate split
2026-05-15,Metro,East-West Line (Thaltej-Vastral),74500,98.9,None,LOW,GMRC official daily aggregate split
2026-05-15,BRTS,RTO - Maninagar Corridor,82500,94.2,None,LOW,AJL Janmarg published daily average
2026-05-15,BRTS,Iskcon - Naroda Corridor,82500,93.8,None,LOW,AJL Janmarg published daily average
2026-05-15,AMTS,City Core & Feeder Network,400000,89.5,None,LOW,AMTS published daily ridership benchmark`;

export function downloadBenchmarkCsvTemplate() {
  const blob = new Blob([BENCHMARK_CSV_CONTENT], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', 'ahmedabad_published_benchmarks.csv');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
