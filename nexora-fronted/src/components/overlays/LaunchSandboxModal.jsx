import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';
import GlowButton from '../ui/GlowButton.jsx';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EASE = [0.22, 1, 0.36, 1];
const EMPTY_FORM = { email: '', workspace: '' };

const maskKey = (key) => `${key.slice(0, 12)}${'•'.repeat(20)}${key.slice(-4)}`;

export default function LaunchSandboxModal() {
  const { isModalOpen, closeModal, sandbox, createSandbox, rotateApiKey, clearSandbox } = useWorkspace();
  const reduce = useReducedMotion();
  const titleId = useId();
  const emailRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [revealed, setRevealed] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleClose = useCallback(() => {
    setForm(EMPTY_FORM);
    setErrors({});
    setRevealed(false);
    setCopied(false);
    closeModal();
  }, [closeModal]);

  useEffect(() => {
    if (!isModalOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.documentElement.classList.add('modal-open');
    const timer = window.setTimeout(() => emailRef.current?.focus(), 150);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.documentElement.classList.remove('modal-open');
      window.clearTimeout(timer);
    };
  }, [isModalOpen, handleClose]);

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const email = form.email.trim().toLowerCase();
    const workspace = form.workspace.trim();
    const next = {
      email: EMAIL_PATTERN.test(email) ? '' : 'Enter a valid work email, such as name@company.com.',
      workspace: workspace.length >= 2 && workspace.length <= 40 ? '' : 'Workspace name must be 2 to 40 characters.',
    };

    setErrors(next);
    if (next.email || next.workspace) {
      if (next.email) emailRef.current?.focus();
      return;
    }

    createSandbox({ email, workspace });
    setForm(EMPTY_FORM);
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(sandbox.apiKey);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const rotateKey = () => {
    rotateApiKey();
    setCopied(false);
  };

  return (
    <AnimatePresence>
      {isModalOpen && (
        <motion.div
          className="modal-overlay"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleClose();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="glass modal"
            initial={reduce ? false : { opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <button type="button" className="modal__close" aria-label="Close" onClick={handleClose}>
              ×
            </button>

            {sandbox ? (
              <div className="modal__confirm">
                <span className="modal__check" aria-hidden="true">
                  ✓
                </span>
                <span className="eyebrow">Sandbox ready</span>
                <h2 id={titleId}>{sandbox.workspace}</h2>
                <p className="modal__lead">
                  Your sandbox API key was generated instantly for <strong>{sandbox.email}</strong>. It is stored only in
                  this browser.
                </p>

                <div className="modal__key">
                  <code>{revealed ? sandbox.apiKey : maskKey(sandbox.apiKey)}</code>
                  <div className="modal__key-actions">
                    <button type="button" className="text-btn" onClick={() => setRevealed((value) => !value)}>
                      {revealed ? 'Hide' : 'Reveal'}
                    </button>
                    <button type="button" className="text-btn" onClick={copyKey}>
                      {copied ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="modal__actions">
                  <GlowButton onClick={handleClose}>Done</GlowButton>
                  <button type="button" className="text-btn" onClick={rotateKey}>
                    Rotate key
                  </button>
                  <button type="button" className="text-btn text-btn--danger" onClick={clearSandbox}>
                    Reset sandbox
                  </button>
                </div>
              </div>
            ) : (
              <form className="modal__form" onSubmit={handleSubmit} noValidate>
                <span className="eyebrow">Launch sandbox</span>
                <h2 id={titleId}>Get your sandbox API key</h2>
                <p className="modal__lead">
                  Create a sandbox workspace and receive an API key instantly. No payment details are required.
                </p>

                <label className="field">
                  <span className="field__label">Work email</span>
                  <input
                    ref={emailRef}
                    type="email"
                    className={`field__input ${errors.email ? 'field__input--error' : ''}`}
                    placeholder="you@company.com"
                    autoComplete="email"
                    value={form.email}
                    onChange={updateField('email')}
                    aria-invalid={Boolean(errors.email)}
                  />
                  {errors.email && (
                    <span className="field__error" role="alert">
                      {errors.email}
                    </span>
                  )}
                </label>

                <label className="field">
                  <span className="field__label">Workspace name</span>
                  <input
                    type="text"
                    className={`field__input ${errors.workspace ? 'field__input--error' : ''}`}
                    placeholder="Acme Research"
                    value={form.workspace}
                    onChange={updateField('workspace')}
                    aria-invalid={Boolean(errors.workspace)}
                  />
                  {errors.workspace && (
                    <span className="field__error" role="alert">
                      {errors.workspace}
                    </span>
                  )}
                </label>

                <GlowButton type="submit" className="modal__submit">
                  Generate sandbox key
                </GlowButton>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}