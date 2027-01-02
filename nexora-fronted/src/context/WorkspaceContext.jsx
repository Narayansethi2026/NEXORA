import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const KEYS = { sandbox: 'nexora:sandbox', runs: 'nexora:playground-runs' };
const MAX_RUNS = 5;

const WorkspaceContext = createContext(null);

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* Storage unavailable; state stays in memory for this session. */
  }
}

function createApiKey() {
  const bytes = new Uint8Array(16);
  window.crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return `nxr_sbx_${hex}`;
}

export function WorkspaceProvider({ children }) {
  const [sandbox, setSandbox] = useState(() => readJSON(KEYS.sandbox, null));
  const [runs, setRuns] = useState(() => {
    const saved = readJSON(KEYS.runs, []);
    return Array.isArray(saved) ? saved.slice(0, MAX_RUNS) : [];
  });
  const [isModalOpen, setModalOpen] = useState(false);

  useEffect(() => writeJSON(KEYS.sandbox, sandbox), [sandbox]);
  useEffect(() => writeJSON(KEYS.runs, runs), [runs]);

  const createSandbox = useCallback(({ email, workspace }) => {
    setSandbox({ email, workspace, apiKey: createApiKey(), createdAt: new Date().toISOString() });
  }, []);

  const rotateApiKey = useCallback(() => {
    setSandbox((current) =>
      current ? { ...current, apiKey: createApiKey(), rotatedAt: new Date().toISOString() } : current,
    );
  }, []);

  const clearSandbox = useCallback(() => setSandbox(null), []);

  const saveRun = useCallback((run) => {
    setRuns((current) => [run, ...current].slice(0, MAX_RUNS));
  }, []);

  const clearRuns = useCallback(() => setRuns([]), []);

  const openModal = useCallback(() => setModalOpen(true), []);
  const closeModal = useCallback(() => setModalOpen(false), []);

  const value = useMemo(
    () => ({
      sandbox,
      createSandbox,
      rotateApiKey,
      clearSandbox,
      runs,
      saveRun,
      clearRuns,
      isModalOpen,
      openModal,
      closeModal,
    }),
    [
      sandbox,
      createSandbox,
      rotateApiKey,
      clearSandbox,
      runs,
      saveRun,
      clearRuns,
      isModalOpen,
      openModal,
      closeModal,
    ],
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) throw new Error('useWorkspace must be used within WorkspaceProvider');
  return context;
}