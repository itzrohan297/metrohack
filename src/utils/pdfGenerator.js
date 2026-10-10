// Direct Client-Side PDF Generation Utility (Zero External Dependencies)
// Complies with PDF-1.4 specification and renders the One-Page Morning Operations Brief

function escapePdfText(text) {
  if (!text) return '';
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[\r\n]+/g, ' ');
}

export function buildMorningBriefPDFBytes({ date, weather, metrics, exceptions = [], recommendations = [] }) {
  const pageWidth = 595.28;  // A4 width in points
  const pageHeight = 841.89; // A4 height in points
  const leftMargin = 36;
  const contentWidth = pageWidth - leftMargin * 2; // 523.28

  const streams = [];

  // Helper drawing functions
  const drawRect = (x, y, w, h, fillR = null, fillG = null, fillB = null, strokeR = null, strokeG = null, strokeB = null) => {
    let cmd = 'q ';
    if (fillR !== null) {
      cmd += `${(fillR / 255).toFixed(3)} ${(fillG / 255).toFixed(3)} ${(fillB / 255).toFixed(3)} rg `;
    }
    if (strokeR !== null) {
      cmd += `${(strokeR / 255).toFixed(3)} ${(strokeG / 255).toFixed(3)} ${(strokeB / 255).toFixed(3)} RG 0.75 w `;
    }
    cmd += `${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re `;
    if (fillR !== null && strokeR !== null) cmd += 'B ';
    else if (fillR !== null) cmd += 'f ';
    else cmd += 'S ';
    cmd += 'Q\n';
    return cmd;
  };

  const drawLine = (x1, y1, x2, y2, r = 200, g = 200, b = 200, lineWidth = 0.5) => {
    return `q ${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} RG ${lineWidth} w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S Q\n`;
  };

  const drawText = (text, x, y, font = 'F1', size = 9, r = 30, g = 41, b = 59) => {
    const escaped = escapePdfText(text);
    return `BT /${font} ${size} Tf ${(r / 255).toFixed(3)} ${(g / 255).toFixed(3)} ${(b / 255).toFixed(3)} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm (${escaped}) Tj ET\n`;
  };

  let pageOps = '';

  // 1. Top Decorative Brand Bar (Indigo/Cyan accent)
  pageOps += drawRect(leftMargin, 810, contentWidth, 4, 37, 99, 235);

  // 2. Header Area
  pageOps += drawText('AHMEDABAD MULTIMODAL TRANSIT OPERATIONS COMMAND (UMOC)', leftMargin, 796, 'F2', 7.5, 37, 99, 235);
  pageOps += drawText('The Two-Minute Morning Brief', leftMargin, 778, 'F2', 15, 15, 23, 42);
  pageOps += drawText('Integrated Operations: GMRC Metro (Phase 1) | Janmarg BRTS | AMTS Feeder Network', leftMargin, 764, 'F1', 7.5, 100, 116, 139);

  // Header Meta Box (Right aligned box)
  const metaBoxX = 390;
  const metaBoxY = 758;
  const metaBoxW = 169;
  const metaBoxH = 50;
  pageOps += drawRect(metaBoxX, metaBoxY, metaBoxW, metaBoxH, 248, 250, 252, 226, 232, 240);
  pageOps += drawText(`Date: ${date || '2026-10-10'} | Shift: Morning`, metaBoxX + 6, metaBoxY + 36, 'F2', 7, 30, 41, 59);
  pageOps += drawText('Coverage: 3/3 Systems (99.4%)', metaBoxX + 6, metaBoxY + 24, 'F1', 7, 71, 85, 105);
  pageOps += drawText('Status: DEMO / SYNTHETIC DATASET', metaBoxX + 6, metaBoxY + 12, 'F2', 6.5, 180, 83, 9);

  // Weather & Telemetry Strip
  const weatherStr = weather ? `${weather.condition} (${weather.temp}) | Rainfall: ${weather.rainfallMm} mm` : 'Dry / Clear (31 C)';
  pageOps += drawRect(leftMargin, 742, contentWidth, 14, 241, 245, 249, 203, 213, 225);
  pageOps += drawText(`Data Coverage: Metro: 32 Stns (100%) | BRTS: 160 Stns (100%) | AMTS: 142 Routes (98.6%)  |  Weather: ${weatherStr}`, leftMargin + 6, 746, 'F1', 6.8, 51, 65, 85);

  let curY = 730;

  // SECTION 1: Executive 120-Second Flash
  pageOps += drawText('1. Executive 120-Second Flash', leftMargin, curY, 'F2', 9, 15, 23, 42);
  curY -= 6;
  const totalPax = metrics?.totalRidership || 0;
  const targetPax = metrics?.totalTarget || 1;
  const targetPct = ((totalPax / targetPax) * 100).toFixed(1);
  const baselineDelta = metrics?.totalLastWeek
    ? (((totalPax - metrics.totalLastWeek) / metrics.totalLastWeek) * 100).toFixed(1)
    : '0.0';

  const flashBoxH = 34;
  pageOps += drawRect(leftMargin, curY - flashBoxH, contentWidth, flashBoxH, 238, 242, 255, 199, 210, 254);
  const flashLine1 = `Total network demand reached ${totalPax.toLocaleString()} passengers (${targetPct}% of benchmark, ${Number(baselineDelta) >= 0 ? '+' : ''}${baselineDelta}% vs baseline).`;
  const flashLine2 = weather?.rainfallMm > 15
    ? `Rainfall (${weather.rainfallMm}mm) caused surface waterlogging; +15.3% modal transfer surge toward elevated/underground GMRC Metro.`
    : `Nominal operating cycle with ${metrics?.overallOnTimePct || 94.6}% network punctuality and steady multimodal transfer synchronization.`;
  const flashLine3 = `Janmarg BRTS punctuality: ${metrics?.brtsOnTimePct || 84.1}% (Ranip underpass submerged) | Metro punctuality: ${metrics?.metroOnTimePct || 99.1}%.`;
  
  pageOps += drawText(flashLine1, leftMargin + 8, curY - 11, 'F2', 7.5, 30, 41, 59);
  pageOps += drawText(flashLine2, leftMargin + 8, curY - 21, 'F1', 7.2, 51, 65, 85);
  pageOps += drawText(flashLine3, leftMargin + 8, curY - 30, 'F1', 7.2, 51, 65, 85);
  curY -= (flashBoxH + 12);

  // SECTION 2: Multimodal Network Vital Signs Table
  pageOps += drawText('2. Multimodal Network Vital Signs & Baseline Variance', leftMargin, curY, 'F2', 9, 15, 23, 42);
  curY -= 8;

  // Table header
  const tableY = curY;
  const rowHeight = 15;
  pageOps += drawRect(leftMargin, tableY - rowHeight, contentWidth, rowHeight, 226, 232, 240);
  pageOps += drawText('Transit System', leftMargin + 6, tableY - 11, 'F2', 7.2, 30, 41, 59);
  pageOps += drawText('Scope', leftMargin + 110, tableY - 11, 'F2', 7.2, 30, 41, 59);
  pageOps += drawText('Ridership (Pax)', leftMargin + 250, tableY - 11, 'F2', 7.2, 30, 41, 59);
  pageOps += drawText('Target Variance', leftMargin + 340, tableY - 11, 'F2', 7.2, 30, 41, 59);
  pageOps += drawText('Punctuality (OTP)', leftMargin + 420, tableY - 11, 'F2', 7.2, 30, 41, 59);
  pageOps += drawText('Corridor Health', leftMargin + 480, tableY - 11, 'F2', 7.2, 30, 41, 59);

  const tableRows = [
    {
      mode: 'GMRC Metro',
      scope: 'Phase 1 (N-S & E-W Lines)',
      pax: `${(metrics?.metroRidership || 0).toLocaleString()}`,
      variance: `+${((((metrics?.metroRidership || 0) - (metrics?.metroTarget || 1)) / (metrics?.metroTarget || 1)) * 100).toFixed(1)}% vs Target`,
      otp: `${metrics?.metroOnTimePct || 99.1}%`,
      status: 'Punctual & Surging'
    },
    {
      mode: 'Janmarg BRTS',
      scope: '13 Dedicated Corridors',
      pax: `${(metrics?.brtsRidership || 0).toLocaleString()}`,
      variance: `${((((metrics?.brtsRidership || 0) - (metrics?.brtsTarget || 1)) / (metrics?.brtsTarget || 1)) * 100).toFixed(1)}% vs Target`,
      otp: `${metrics?.brtsOnTimePct || 84.1}%`,
      status: metrics?.brtsOnTimePct < 85 ? 'Underpass Submerged' : 'Normal Cycle'
    },
    {
      mode: 'AMTS Feeder',
      scope: '142 Routes & Loops',
      pax: `${(metrics?.amtsRidership || 0).toLocaleString()}`,
      variance: `${((((metrics?.amtsRidership || 0) - (metrics?.amtsTarget || 1)) / (metrics?.amtsTarget || 1)) * 100).toFixed(1)}% vs Target`,
      otp: `${metrics?.amtsOnTimePct || 81.3}%`,
      status: metrics?.amtsOnTimePct < 85 ? 'Feeder Delay Gaps' : 'Normal Operation'
    }
  ];

  let rY = tableY - rowHeight;
  tableRows.forEach((r, idx) => {
    rY -= rowHeight;
    const bgR = idx % 2 === 0 ? 255 : 248;
    const bgG = idx % 2 === 0 ? 255 : 250;
    const bgB = idx % 2 === 0 ? 255 : 252;
    pageOps += drawRect(leftMargin, rY, contentWidth, rowHeight, bgR, bgG, bgB, 226, 232, 240);
    pageOps += drawText(r.mode, leftMargin + 6, rY + 4, 'F2', 7, 15, 23, 42);
    pageOps += drawText(r.scope, leftMargin + 110, rY + 4, 'F1', 6.8, 71, 85, 105);
    pageOps += drawText(r.pax, leftMargin + 250, rY + 4, 'F2', 7, 30, 41, 59);
    pageOps += drawText(r.variance, leftMargin + 340, rY + 4, 'F1', 6.8, 22, 101, 52);
    pageOps += drawText(r.otp, leftMargin + 420, rY + 4, 'F2', 7, 30, 41, 59);
    pageOps += drawText(r.status, leftMargin + 480, rY + 4, 'F1', 6.8, 71, 85, 105);
  });

  curY = rY - 12;

  // SECTION 3: Significant Exceptions & Evidence-Backed Hypotheses
  pageOps += drawText('3. Significant Exceptions & Evidence-Backed Hypotheses', leftMargin, curY, 'F2', 9, 15, 23, 42);
  curY -= 6;

  const exList = exceptions.slice(0, 4);
  exList.forEach((ex) => {
    const itemH = 34;
    pageOps += drawRect(leftMargin, curY - itemH, contentWidth, itemH, 254, 252, 248, 254, 240, 138);

    const sevTag = `[${ex.severity || 'MODERATE'}] ${ex.mode}: ${ex.location} (Logged: ${ex.timeDetected || '07:15'})`;
    pageOps += drawText(sevTag, leftMargin + 8, curY - 9, 'F2', 7.2, 161, 98, 7);
    pageOps += drawText(`Evidence: ${ex.evidence || 'N/A'}`, leftMargin + 8, curY - 17, 'F1', 6.8, 51, 65, 85);
    pageOps += drawText(`Hypothesis: ${ex.rootCause || 'Under investigation'}`, leftMargin + 8, curY - 25, 'F2', 6.8, 30, 41, 59);
    pageOps += drawText(`Directive: ${ex.operationalAction || 'Monitor corridor'}`, leftMargin + 8, curY - 32, 'F1', 6.5, 71, 85, 105);

    curY -= (itemH + 4);
  });

  curY -= 4;

  // SECTION 4: Priority Operations Directives
  pageOps += drawText('4. Priority Operations Directives (06:00 - 14:00 Shift)', leftMargin, curY, 'F2', 9, 15, 23, 42);
  curY -= 6;

  const recList = recommendations.slice(0, 3);
  recList.forEach((rec) => {
    const recH = 14;
    pageOps += drawRect(leftMargin, curY - recH, contentWidth, recH, 248, 250, 252, 226, 232, 240);
    const recLine = `[${rec.priority || 'P1'}] ${rec.action} (Owner: ${rec.owner || 'Operations'})`;
    pageOps += drawText(recLine, leftMargin + 8, curY - 10, 'F1', 6.8, 30, 41, 59);
    curY -= (recH + 3);
  });

  curY -= 4;

  // SECTION 5: Limitations & Data-Quality Notes
  pageOps += drawRect(leftMargin, curY - 26, contentWidth, 26, 255, 251, 235, 253, 230, 138);
  pageOps += drawText('Limitations & Data-Quality Notes:', leftMargin + 8, curY - 8, 'F2', 6.8, 146, 64, 14);
  const lim1 = '1. Synthetic Demonstration Data: Modeled for operations verification; does not claim live municipal API integration.';
  const lim2 = '2. Hypothesis Caution: Root causes are probabilistic inferences from correlated telemetry, not verified physical audits.';
  pageOps += drawText(lim1, leftMargin + 8, curY - 16, 'F1', 6.2, 120, 53, 15);
  pageOps += drawText(lim2, leftMargin + 8, curY - 23, 'F1', 6.2, 120, 53, 15);
  curY -= 32;

  // Footer sign-off
  pageOps += drawLine(leftMargin, curY, leftMargin + contentWidth, curY, 203, 213, 225, 0.75);
  curY -= 9;
  pageOps += drawText('Unified Multimodal Operations Center (UMOC)  |  Shift Lead: Duty Operations Controller  |  Rule Engine v1.0', leftMargin, curY, 'F1', 6.5, 100, 116, 139);

  streams.push(pageOps);

  // Assemble PDF document objects
  const objects = [];
  objects.push('<< /Type /Catalog /Pages 2 0 R >>'); // Obj 1
  objects.push('<< /Type /Pages /Kids [3 0 R] /Count 1 >>'); // Obj 2
  objects.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>`); // Obj 3
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); // Obj 4: Helvetica
  objects.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'); // Obj 5: Helvetica-Bold
  
  const contentStream = streams.join('');
  objects.push(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream`); // Obj 6

  // Assemble PDF with xref table
  let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets = [];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }

  const xrefOffset = pdf.length;
  pdf += 'xref\n';
  pdf += `0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 0; i < objects.length; i++) {
    const offStr = String(offsets[i]).padStart(10, '0');
    pdf += `${offStr} 00000 n \n`;
  }

  const creationDate = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
  pdf += 'trailer\n';
  pdf += `<< /Size ${objects.length + 1} /Root 1 0 R /Info << /Title (Ahmedabad Transit Operations Morning Brief) /Subject (Two-Minute Morning Operations Brief) /Creator (UMOC Operations System) /CreationDate (D:${creationDate}) >> >>\n`;
  pdf += 'startxref\n';
  pdf += `${xrefOffset}\n`;
  pdf += '%%EOF\n';

  // Convert string to Uint8Array binary format
  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) {
    bytes[i] = pdf.charCodeAt(i) & 0xff;
  }
  return bytes;
}

export function downloadMorningBriefPDF(briefData) {
  try {
    const bytes = buildMorningBriefPDFBytes(briefData);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const safeDate = (briefData.date || '2026-10-10').replace(/[^0-9-]/g, '_');
    link.href = url;
    link.download = `Morning_Brief_Ahmedabad_Transit_${safeDate}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return { success: true, filename: link.download };
  } catch (err) {
    console.error('PDF generation error:', err);
    return { success: false, error: err.message };
  }
}
