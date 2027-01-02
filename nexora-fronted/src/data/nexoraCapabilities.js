export const platformMetrics = [
  { label: 'Uptime, trailing 12 months', value: '99.99%', hint: 'Across three availability zones' },
  { label: 'Median inference latency', value: '38 ms', hint: 'Regional edge routing' },
  { label: 'Agents in production', value: '12.4K', hint: 'Across 230+ enterprises' },
];

export const nexoraCapabilities = [
  {
    id: 'quantum-compute',
    glyph: '◇',
    title: 'Quantum-Grade Compute',
    description:
      'Hybrid scheduling routes each workload to classical accelerators or quantum-inspired solvers, choosing the fastest reliable path per job.',
    chips: ['Hybrid scheduler', 'Annealing solvers', 'Auto-fallback'],
    metric: { label: 'Speedup on optimization', value: '14.2×' },
    specs: [
      { label: 'Queue wait (p50)', value: 42, unit: 'ms', jitter: 0.12 },
      { label: 'Annealing solve time', value: 1.8, unit: 's', decimals: 1, jitter: 0.05 },
      { label: 'Fallback success rate', value: 99.7, unit: '%', decimals: 1, jitter: 0.001 },
      { label: 'Supported solver families', value: 6 },
    ],
  },
  {
    id: 'multi-agent',
    glyph: '⬡',
    title: 'Multi-Agent Automation',
    description:
      'Specialist agents divide work, share policy-scoped memory, and escalate to humans only when confidence drops below your threshold.',
    chips: ['Agent mesh', 'Shared memory', 'Policy guardrails'],
    metric: { label: 'Tasks resolved unattended', value: '92%' },
    specs: [
      { label: 'Active agent sessions', value: 12412, jitter: 0.02 },
      { label: 'Handoffs per minute', value: 3840, jitter: 0.03 },
      { label: 'Human escalations (1h)', value: 61, jitter: 0.15 },
      { label: 'Policy checks per task', value: 14 },
    ],
  },
  {
    id: 'decentralized-analytics',
    glyph: '◎',
    title: 'Decentralized Analytics',
    description:
      'Query data where it lives. Federated pipelines compute insights across regions without moving raw records.',
    chips: ['Federated queries', 'Edge aggregation', 'Privacy budgets'],
    metric: { label: 'Raw data moved across regions', value: '0 GB' },
    specs: [
      { label: 'Federated regions', value: 12 },
      { label: 'Cross-region query time', value: 212, unit: 'ms', jitter: 0.08 },
      { label: 'Privacy budget remaining', value: 78, unit: '%' },
      { label: 'Raw records transferred', value: 0 },
    ],
  },
];