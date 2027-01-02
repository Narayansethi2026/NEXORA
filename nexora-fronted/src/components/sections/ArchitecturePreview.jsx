import { Fragment, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { architectureStages } from '../../data/architectureStages.js';

const EASE = [0.22, 1, 0.36, 1];
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
const MAX_LATENCY = Math.max(...architectureStages.map((stage) => stage.latencyMs)) * 1.15;
const MAX_THROUGHPUT = Math.max(...architectureStages.map((stage) => stage.throughput)) * 1.15;

function useLiveTick(active) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!active) return undefined;
    const id = window.setInterval(() => setTick((value) => value + 1), 1500);
    return () => window.clearInterval(id);
  }, [active]);

  return tick;
}

function Meter({ label, value, max, display }) {
  const percent = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className="meter">
      <div className="meter__head">
        <span>{label}</span>
        <strong>{display}</strong>
      </div>
      <div className="meter__track">
        <motion.span className="meter__fill" animate={{ width: `${percent}%` }} transition={{ duration: 0.6, ease: EASE }} />
      </div>
    </div>
  );
}

export default function ArchitecturePreview() {
  const [selectedId, setSelectedId] = useState(architectureStages[0].id);
  const reduce = useReducedMotion();
  const tick = useLiveTick(!reduce);

  const stages = architectureStages.map((stage, index) => {
    const wobble = tick ? Math.sin(tick * 0.8 + index * 1.3) * 0.06 : 0;
    return {
      ...stage,
      latency: stage.latencyMs * (1 + wobble),
      liveThroughput: stage.throughput * (1 - wobble),
    };
  });

  const selectedIndex = Math.max(0, architectureStages.findIndex((stage) => stage.id === selectedId));
  const selected = stages[selectedIndex];

  return (
    <section id="architecture" className="section">
      <div className="section__header">
        <span className="eyebrow">Architecture</span>
        <h2 className="section__title">
          A layered core built for <span className="gradient-text">trust at machine speed.</span>
        </h2>
        <p className="section__lead">Select any node to inspect its live latency and throughput.</p>
      </div>

      <div className="glass pipe-panel">
        <div className="pipe-scroll">
          <div className="pipe" role="group" aria-label="Architecture pipeline">
            {stages.map((stage, index) => {
              const active = stage.id === selectedId;
              return (
                <Fragment key={stage.id}>
                  <button
                    type="button"
                    className={`pipe__node ${active ? 'pipe__node--active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setSelectedId(stage.id)}
                  >
                    <span className="pipe__index">0{index + 1}</span>
                    <span className="pipe__name">{stage.name}</span>
                    <span className="pipe__latency">{stage.latency.toFixed(1)} ms</span>
                  </button>
                  {index < stages.length - 1 && (
                    <span className="pipe__link" aria-hidden="true">
                      {!reduce && (
                        <motion.span
                          className="pipe__packet"
                          animate={{ left: ['0%', '92%'] }}
                          transition={{ duration: 1.6, repeat: Infinity, ease: 'linear', delay: index * 0.35 }}
                        />
                      )}
                    </span>
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>

        <motion.div
          key={selected.id}
          className="arch-detail"
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: EASE }}
          aria-live="polite"
        >
          <div className="arch-detail__copy">
            <span className="eyebrow">Node 0{selectedIndex + 1}</span>
            <h3>{selected.name}</h3>
            <p>{selected.summary}</p>
          </div>

          <div className="arch-detail__meters">
            <Meter label="Latency" value={selected.latency} max={MAX_LATENCY} display={`${selected.latency.toFixed(1)} ms`} />
            <Meter
              label="Throughput"
              value={selected.liveThroughput}
              max={MAX_THROUGHPUT}
              display={`${compact.format(selected.liveThroughput)} ${selected.throughputUnit}`}
            />
          </div>

          <ul className="arch-detail__nodes" aria-label="Sub-nodes">
            {selected.nodes.map((node) => (
              <li key={node} className="chip">
                {node}
              </li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}