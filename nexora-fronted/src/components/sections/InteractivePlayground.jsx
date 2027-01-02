import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { CUSTOM_PRESET_ID, STEP_DURATION_MS, buildCustomRun, demoPresets } from '../../data/demoPresets.js';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import GlowButton from '../ui/GlowButton.jsx';

const MAX_PROMPT = 400;
const findPresetByPrompt = (prompt) => demoPresets.find((preset) => preset.prompt === prompt);

export default function InteractivePlayground() {
  const reduce = useReducedMotion();
  const { runs, saveRun, clearRuns } = useWorkspace();
  const [latest] = runs;

  const [prompt, setPrompt] = useState(latest?.prompt ?? demoPresets[0].prompt);
  const [steps, setSteps] = useState(latest?.steps ?? demoPresets[0].steps);
  const [result, setResult] = useState(latest ?? null);
  const [status, setStatus] = useState(latest ? 'done' : 'idle');
  const [activeStep, setActiveStep] = useState(latest ? latest.steps.length : -1);
  const timers = useRef([]);

  const clearTimers = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };

  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const presetId = findPresetByPrompt(prompt)?.id ?? CUSTOM_PRESET_ID;

  const choosePreset = (preset) => {
    clearTimers();
    setPrompt(preset.prompt);
    setSteps(preset.steps);
    setResult(null);
    setStatus('idle');
    setActiveStep(-1);
  };

  const handlePromptChange = (event) => {
    setPrompt(event.target.value);
  };

  const startRun = () => {
    const text = prompt.trim();
    if (!text || status === 'running') return;
    clearTimers();

    const matched = findPresetByPrompt(text);
    const plan = matched
      ? { label: matched.label, steps: matched.steps, telemetry: matched.telemetry, output: matched.output }
      : buildCustomRun(text);
    const record = {
      id: String(Date.now()),
      prompt: text,
      createdAt: new Date().toISOString(),
      ...plan,
    };

    setSteps(plan.steps);
    setResult(null);
    setStatus('running');
    setActiveStep(0);

    const pace = reduce ? 0 : STEP_DURATION_MS;
    let elapsed = 0;
    plan.steps.forEach((_, index) => {
      elapsed += pace;
      timers.current.push(window.setTimeout(() => setActiveStep(index + 1), elapsed));
    });
    timers.current.push(
      window.setTimeout(() => {
        setStatus('done');
        setResult(record);
        saveRun(record);
      }, elapsed + (reduce ? 0 : 200)),
    );
  };

  const loadRun = (saved) => {
    clearTimers();
    setPrompt(saved.prompt);
    setSteps(saved.steps);
    setResult(saved);
    setStatus('done');
    setActiveStep(saved.steps.length);
  };

  const stepState = (index) => {
    if (activeStep > index) return 'done';
    if (activeStep === index && status === 'running') return 'running';
    return 'pending';
  };

  const progress = steps.length ? (Math.max(activeStep, 0) / steps.length) * 100 : 0;
  const showResult = status !== 'running' && result;
  const telemetry = showResult ? result.telemetry : null;
  const metrics = [
    ['Latency', telemetry ? `${telemetry.latencyMs} ms` : '—'],
    ['Tokens', telemetry ? telemetry.tokens.toLocaleString('en-US') : '—'],
    ['Agents', telemetry ? telemetry.agents : '—'],
    ['Confidence', telemetry ? `${Math.round(telemetry.confidence * 100)}%` : '—'],
  ];

  return (
    <section id="playground" className="section">
      <div className="section__header">
        <span className="eyebrow">Playground</span>
        <h2 className="section__title">
          Watch an <span className="gradient-text">agent mission</span> unfold.
        </h2>
        <p className="section__lead">
          Choose a scenario or write your own brief, then run a simulated execution. Results are saved locally.
        </p>
      </div>

      <div className="glass play">
        <div className="play__controls">
          <div className="play__presets" role="radiogroup" aria-label="Preset scenarios">
            {demoPresets.map((preset) => {
              const active = presetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`preset-chip ${active ? 'preset-chip--active' : ''}`}
                  onClick={() => choosePreset(preset)}
                  disabled={status === 'running'}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <label className="play__label" htmlFor="playground-prompt">
            Mission brief
          </label>
          <textarea
            id="playground-prompt"
            className="play__input"
            rows={4}
            maxLength={MAX_PROMPT}
            value={prompt}
            onChange={handlePromptChange}
            disabled={status === 'running'}
          />
          <span className="play__count">
            {prompt.length}/{MAX_PROMPT}
          </span>

          <div className="play__run">
            <GlowButton onClick={startRun} disabled={status === 'running' || !prompt.trim()}>
              {status === 'running' ? 'Executing…' : 'Run simulation'}
            </GlowButton>
            <span className="play__note">Simulated only. Nothing leaves your browser.</span>
          </div>
        </div>

        <div className="play__body">
          <div className="play__progress" aria-hidden="true">
            <motion.span animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }} />
          </div>

          <ol className="steps">
            {steps.map((step, index) => {
              const state = stepState(index);
              return (
                <li key={`${step.label}-${index}`} className={`step step--${state}`}>
                  <span className="step__dot" aria-hidden="true" />
                  <div>
                    <strong>{step.label}</strong>
                    <span>{step.detail}</span>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="telemetry" aria-label="Telemetry">
            {metrics.map(([label, value]) => (
              <div key={label} className="telemetry__item">
                <span className="telemetry__label">{label}</span>
                <span className="telemetry__value">{value}</span>
              </div>
            ))}
          </div>

          {showResult ? (
            <motion.div
              key={result.id}
              className="play__output"
              aria-live="polite"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
            >
              <span className="eyebrow">Mock report · {result.label}</span>
              {result.output.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </motion.div>
          ) : (
            <div className="play__output play__output--idle">
              <p>{status === 'running' ? 'Executing mission…' : 'Run the simulation to generate a mission report.'}</p>
            </div>
          )}

          {runs.length > 0 && (
            <div className="run-history">
              <div className="run-history__head">
                <span className="play__label">Saved runs</span>
                <button type="button" className="text-btn" onClick={clearRuns} disabled={status === 'running'}>
                  Clear history
                </button>
              </div>
              <ul className="run-list">
                {runs.map((saved) => (
                  <li key={saved.id}>
                    <button
                      type="button"
                      className="run-item"
                      onClick={() => loadRun(saved)}
                      disabled={status === 'running'}
                    >
                      <span>{saved.label}</span>
                      <span className="run-item__meta">
                        {saved.telemetry.latencyMs} ms ·{' '}
                        {new Date(saved.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}