import { useWorkspace } from '../../context/WorkspaceContext.jsx';

const COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'Products', href: '#capabilities' },
      { label: 'Architecture', href: '#architecture' },
      { label: 'Playground', href: '#playground' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Contact', href: 'mailto:hello@nexora.example' },
      { label: 'Security', href: 'mailto:security@nexora.example' },
    ],
  },
];

export default function SiteFooter() {
  const { openModal } = useWorkspace();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__brand">
          <span className="brand">
            <span className="brand__mark" aria-hidden="true" />
            <span className="brand__name">Nexora</span>
          </span>
          <p>Autonomous intelligence infrastructure for teams that run in production.</p>
        </div>

        {COLUMNS.map((column) => (
          <div key={column.title} className="footer__col">
            <h4>{column.title}</h4>
            <ul>
              {column.links.map((link) => (
                <li key={link.label}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="footer__col">
          <h4>Developers</h4>
          <ul>
            <li>
              <button type="button" className="text-btn" onClick={openModal}>
                Get sandbox API key
              </button>
            </li>
          </ul>
        </div>
      </div>
      <p className="footer__legal">© {new Date().getFullYear()} Nexora Labs. All rights reserved.</p>
    </footer>
  );
}