import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import GlowButton from '../ui/GlowButton.jsx';
import { useWorkspace } from '../../context/WorkspaceContext.jsx';

const LINKS = [
  { href: '#capabilities', label: 'Products' },
  { href: '#architecture', label: 'Architecture' },
  { href: '#playground', label: 'Playground' },
];

export default function TopNavBar() {
  const { openModal } = useWorkspace();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const launch = () => {
    setMenuOpen(false);
    openModal();
  };

  return (
    <header className={`nav ${scrolled ? 'nav--scrolled' : ''}`}>
      <div className="nav__inner">
        <a href="#" className="brand" aria-label="Nexora home">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">Nexora</span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {LINKS.map((link) => (
            <a key={link.href} href={link.href} className="nav__link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="nav__actions">
          <GlowButton className="btn-sm" onClick={launch}>
            Launch App
          </GlowButton>
          <button
            type="button"
            className="nav__toggle"
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="mobile-nav"
            className="glass nav__mobile"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
          >
            {LINKS.map((link) => (
              <a key={link.href} href={link.href} className="nav__mobile-link" onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}