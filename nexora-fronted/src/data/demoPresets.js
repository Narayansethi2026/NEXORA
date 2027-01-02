export const CUSTOM_PRESET_ID = 'custom';
export const STEP_DURATION_MS = 650;

export const demoPresets = [
  {
    id: 'market-risk',
    label: 'Market risk sweep',
    prompt:
      'Scan overnight exposure across the EU bond desk and flag positions that breach the 2.5% volatility band.',
    steps: [
      { label: 'Ingest', detail: 'Pulled 4.2M ticks from three market feeds' },
      { label: 'Plan', detail: 'Decomposed the mission into four sub-agents' },
      { label: 'Simulate', detail: 'Ran 10,000 Monte Carlo paths' },
      { label: 'Verify', detail: 'Checked results against policy limits' },
    ],
    telemetry: { latencyMs: 412, tokens: 18342, agents: 4, confidence: 0.94 },
    output: [
      'Breaches found: 3 of 128 positions exceed the volatility band.',
      'EU-GOV-2031: realized volatility 3.1% (limit 2.5%)',
      'EU-CORP-0457: realized volatility 2.9% (limit 2.5%)',
      'EM-SOV-1190: realized volatility 2.7% (limit 2.5%)',
      'Recommendation: hedge 40% of notional with three-month swaptions.',
    ],
  },
  {
    id: 'supply-chain',
    label: 'Supply chain reroute',
    prompt:
      'A port closure hit the Rotterdam corridor. Re-plan the next 30 days of inbound shipments and minimize cost overruns.',
    steps: [
      { label: 'Ingest', detail: 'Synced 1,840 open shipments and carrier schedules' },
      { label: 'Plan', detail: 'Generated 2,300 candidate routes' },
      { label: 'Optimize', detail: 'Solved routing on the compute fabric' },
      { label: 'Approve', detail: 'Queued 14 changes for human sign-off' },
    ],
    telemetry: { latencyMs: 286, tokens: 12960, agents: 3, confidence: 0.89 },
    output: [
      'Rerouted 212 shipments through Antwerp and Hamburg.',
      'Projected cost overrun reduced from $1.9M to $0.6M.',
      'Average delay increase: 1.4 days across affected lanes.',
      '14 high-impact changes are awaiting approval in the governance queue.',
    ],
  },
  {
    id: 'anomaly-triage',
    label: 'Anomaly triage',
    prompt:
      'Triage the spike in checkout errors from the last hour, identify the root service, and draft a rollback plan.',
    steps: [
      { label: 'Ingest', detail: 'Correlated logs, traces and deploy events' },
      { label: 'Diagnose', detail: 'Ranked 41 candidate services by signal' },
      { label: 'Validate', detail: 'Replayed failing requests in a sandbox' },
      { label: 'Plan', detail: 'Drafted a staged rollback with canary gates' },
    ],
    telemetry: { latencyMs: 198, tokens: 7421, agents: 2, confidence: 0.97 },
    output: [
      'Root cause: payment-gateway v4.12 retry storm after token refresh failures.',
      'Impact: 6.8% of checkouts failed between 14:02 and 14:41 UTC.',
      'Rollback plan: pin gateway to v4.11, flush retry queue, re-enable canary at 5%.',
      'Confidence is high: three independent signals point to the same service.',
    ],
  },
];

export function buildCustomRun(prompt) {
  const text = prompt.trim();
  const seed = Array.from(text).reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 7);
  const agents = 2 + (seed % 4);
  const confidence = 0.82 + ((seed >> 3) % 15) / 100;
  const excerpt = text.length > 80 ? `${text.slice(0, 80)}…` : text;

  return {
    label: 'Custom mission',
    steps: [
      { label: 'Ingest', detail: `Parsed a ${text.length}-character mission brief` },
      { label: 'Plan', detail: `Decomposed the mission into ${agents} sub-agents` },
      { label: 'Simulate', detail: 'Ran 2,500 scenario paths in an isolated sandbox' },
      { label: 'Verify', detail: 'Checked the plan against default policy limits' },
    ],
    telemetry: {
      latencyMs: 180 + (seed % 320),
      tokens: 4000 + (seed % 20000),
      agents,
      confidence: Number(confidence.toFixed(2)),
    },
    output: [
      `Mission accepted: "${excerpt}"`,
      `Assigned ${agents} specialist agents with scoped memory.`,
      'Simulated execution only. No live systems were touched.',
      `Confidence ${Math.round(confidence * 100)}%. Review the plan before any production run.`,
    ],
  };
}