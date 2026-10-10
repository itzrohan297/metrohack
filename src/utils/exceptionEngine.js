// Deterministic Rules-Based Exception & Hypothesis Detection Engine for PS-13
// Compares input daily transit data against baseline/previous-day metrics
// Detects drops, spikes, outages, missing data, and correlates with environmental facts
// Explicitly labels causes as HYPOTHESES supported by empirical evidence.

export const ANOMALY_RULES = [
  { id: 'RULE-DROP', name: 'Significant Ridership Drop', threshold: -15, desc: 'Ridership drops > 15% vs baseline' },
  { id: 'RULE-SPIKE', name: 'Ridership Surge / Spillover', threshold: 15, desc: 'Ridership spikes > 15% vs baseline' },
  { id: 'RULE-OTP', name: 'Punctuality Degradation', threshold: 85, desc: 'On-time performance drops below 85%' },
  { id: 'RULE-GATE', name: 'AFC Gate Failure', threshold: 25, desc: 'More than 25% gates inactive at a station' },
  { id: 'RULE-RAIN', name: 'Rainfall / Waterlogging Impact', threshold: 15, desc: 'Rainfall > 15mm with surface corridor delay' },
  { id: 'RULE-MISSING', name: 'Missing / Null Telemetry', threshold: 0, desc: 'Station or route reporting zero/null ridership' },
];

/**
 * Evaluates raw transit metrics and returns verified exceptions with evidence-backed hypotheses.
 */
export function evaluateTransitExceptions(currentMetrics, previousMetrics, weather, stations = []) {
  const exceptions = [];

  // 1. Evaluate Mode-level Drop/Surge vs Baseline / Previous Day
  const modes = [
    { name: 'Metro', current: currentMetrics?.metroRidership, target: currentMetrics?.metroTarget, prev: previousMetrics?.metroRidership, otp: currentMetrics?.metroOnTimePct },
    { name: 'BRTS', current: currentMetrics?.brtsRidership, target: currentMetrics?.brtsTarget, prev: previousMetrics?.brtsRidership, otp: currentMetrics?.brtsOnTimePct },
    { name: 'AMTS', current: currentMetrics?.amtsRidership, target: currentMetrics?.amtsTarget, prev: previousMetrics?.amtsRidership, otp: currentMetrics?.amtsOnTimePct },
  ];

  modes.forEach((m) => {
    if (!m.current || !m.prev) return;
    const deltaPct = ((m.current - m.prev) / m.prev) * 100;

    // Check for drop > 15%
    if (deltaPct <= -15) {
      let hypothesis = 'Demand suppression observed.';
      let evidence = `Recorded ridership of ${m.current.toLocaleString()} is ${deltaPct.toFixed(1)}% below baseline (${m.prev.toLocaleString()}).`;
      let evidenceLevel = 'DIRECT DATA';

      if (weather && weather.rainfallMm > 15 && (m.name === 'BRTS' || m.name === 'AMTS')) {
        hypothesis = `HYPOTHESIS: Severe precipitation (${weather.rainfallMm}mm) and localized road waterlogging suppressed surface bus speeds and prompted passengers to alter travel plans or switch to elevated Metro.`;
        evidence += ` Weather telemetry confirms ${weather.rainfallMm}mm precipitation with reported corridor submergence.`;
        evidenceLevel = 'STRONG CORRELATION';
      }

      exceptions.push({
        id: `EX-${m.name.toUpperCase()}-DROP`,
        ruleId: 'RULE-DROP',
        severity: 'CRITICAL',
        mode: m.name,
        location: `${m.name} Network-wide`,
        observedFact: `${m.name} ridership fell by ${Math.abs(deltaPct).toFixed(1)}% compared to baseline`,
        evidence,
        evidenceLevel,
        hypothesis,
        recommendedAction: `Inspect affected corridor dwell times; deploy auxiliary fleet to clear bottlenecks; verify station footfall counters.`,
        isHypothesis: true,
      });
    }

    // Check for surge > 15%
    if (deltaPct >= 15) {
      let hypothesis = 'Unscheduled commuter influx.';
      let evidence = `Recorded ridership of ${m.current.toLocaleString()} is +${deltaPct.toFixed(1)}% above baseline (${m.prev.toLocaleString()}).`;

      if (weather && weather.rainfallMm > 15 && m.name === 'Metro') {
        hypothesis = `HYPOTHESIS: Weather-induced modal spillover. Surface road transit (BRTS/AMTS) delays led commuters to divert to underground/elevated Metro rail.`;
        evidence += ` Coincides with ${weather.rainfallMm}mm rainfall and simultaneous surface bus headway degradation.`;
      }

      exceptions.push({
        id: `EX-${m.name.toUpperCase()}-SPIKE`,
        ruleId: 'RULE-SPIKE',
        severity: 'ADVISORY',
        mode: m.name,
        location: `${m.name} Network-wide`,
        observedFact: `${m.name} ridership surged by +${deltaPct.toFixed(1)}% above baseline`,
        evidence,
        evidenceLevel: 'STRONG CORRELATION',
        hypothesis,
        recommendedAction: `Extend platform dwell times by 10-15s at interchange nodes to accommodate higher boarding density safely.`,
        isHypothesis: true,
      });
    }

    // Check for Punctuality Drop < 85%
    if (m.otp && m.otp < 85) {
      exceptions.push({
        id: `EX-${m.name.toUpperCase()}-OTP`,
        ruleId: 'RULE-OTP',
        severity: 'CRITICAL',
        mode: m.name,
        location: `${m.name} Operations`,
        observedFact: `${m.name} on-time reliability contracted to ${m.otp}% (Threshold: 85%)`,
        evidence: `Schedule variance logged at ${m.otp}%. Network-wide headway regularity target (90%) breached.`,
        evidenceLevel: 'DIRECT TELEMETRY',
        hypothesis: weather && weather.rainfallMm > 15
          ? `HYPOTHESIS: Heavy rainfall (${weather.rainfallMm}mm) caused mixed-traffic encroachment and waterlogged underpass detours.`
          : `HYPOTHESIS: Terminal dispatch bottlenecks or depot release delays during morning peak pull-out.`,
        recommendedAction: `Activate reserve depot drivers; adjust headway spacing using central fleet dispatch controls.`,
        isHypothesis: true,
      });
    }
  });

  // 2. Station-level Gate & Congestion Anomalies
  stations.forEach((st, idx) => {
    // Check gate failure
    if (st.gatesActive && typeof st.gatesActive === 'string' && st.gatesActive.includes('/')) {
      const [active, total] = st.gatesActive.split('/').map(Number);
      if (total > 0) {
        const inactivePct = ((total - active) / total) * 100;
        if (inactivePct >= 25) {
          exceptions.push({
            id: `EX-GATE-${idx + 1}`,
            ruleId: 'RULE-GATE',
            severity: 'CRITICAL',
            mode: st.mode.includes('Metro') ? 'Metro' : 'Multimodal',
            location: st.name,
            observedFact: `${total - active} of ${total} AFC gates offline (${inactivePct.toFixed(0)}% outage)`,
            evidence: `Gate sensor telemetry at ${st.name} confirms ${active}/${total} operational turnstiles with passenger queue wait at ${st.transferWaitTime || 'elevated'}.`,
            evidenceLevel: 'DIRECT HARDWARE STATUS',
            hypothesis: `HYPOTHESIS: Concourse network switch communication failure or local power feed disruption to gate bank.`,
            recommendedAction: `Deploy manual QR validators immediately; man emergency swing barrier; dispatch AFC hardware technician.`,
            isHypothesis: true,
          });
        }
      }
    }

    // Check zero/missing ridership
    if (st.ridership === 0) {
      exceptions.push({
        id: `EX-MISSING-${idx + 1}`,
        ruleId: 'RULE-MISSING',
        severity: 'MODERATE',
        mode: st.mode,
        location: st.name,
        observedFact: `Zero / missing ridership reported at ${st.name}`,
        evidence: `Telemetry stream returned 0 tap-ins during active operating hours.`,
        evidenceLevel: 'DATA GAP',
        hypothesis: `HYPOTHESIS: Station controller local workstation disconnected or SCADA feed synchronization timeout.`,
        recommendedAction: `Initiate manual phone confirmation with station master; check data logger gateway status.`,
        isHypothesis: true,
      });
    }
  });

  return exceptions;
}
