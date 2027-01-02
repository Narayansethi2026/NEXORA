import { motion, useReducedMotion } from 'framer-motion';
import GlowButton from '../ui/GlowButton.jsx';
import OrbitalCoreCanvas from './OrbitalCoreCanvas.jsx';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';

const EASE = [0.22, 1, 0.36, 1];

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const rise = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

export default function HeroShowcase() {
  const { openModal } = useWorkspace();
  const reduce = useReducedMotion();

  return (
    <section className="hero">
      <div className="hero__backdrop" aria-hidden="true">
        <div className="hero__grid" />
        <motion.span
          className="hero__orb hero__orb--violet"
          animate={reduce ? undefined : { x: [0, 60, -30, 0], y: [0, -40, 30, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.span
          className="hero__orb hero__orb--cyan"
          animate={reduce ? undefined : { x: [0, -50, 20, 0], y: [0, 30, -25, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
      </div>

      <motion.div className="hero__inner" variants={stagger} initial={reduce ? false : 'hidden'} animate="show">
        <div className="hero__content">
          <motion.span variants={rise} className="hero__badge">
            <span className="pulse-dot" aria-hidden="true" />
            NEXORA V3.0 NOW LIVE
          </motion.span>

          <motion.h1 variants={rise} className="hero__title">
            Autonomous intelligence that <span className="gradient-text">runs your infrastructure.</span>
          </motion.h1>

          <motion.p variants={rise} className="hero__lead">
            Nexora orchestrates specialist agents, quantum-grade compute, and federated analytics behind one control
            plane. Ship autonomous workflows that stay auditable, reversible, and within policy.
          </motion.p>

          <motion.div variants={rise} className="hero__actions">
            <GlowButton onClick={openModal}>Launch App</GlowButton>
            <GlowButton variant="ghost" href="#architecture">
              Explore architecture
            </GlowButton>
          </motion.div>
        </div>

        <motion.div variants={rise} className="hero__visual" aria-hidden="true">
          <div className="glass hero__canvas">
            <OrbitalCoreCanvas />
          </div>
          <span className="glass float-chip float-chip--a">Agents online · 12,412</span>
          <span className="glass float-chip float-chip--b">Latency · 38 ms</span>
        </motion.div>
      </motion.div>
    </section>
  );
}