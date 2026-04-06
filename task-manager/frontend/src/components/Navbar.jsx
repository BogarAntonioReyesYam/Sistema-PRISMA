import { useState, useEffect } from "react";

const navLinks = [
  { label: "Inicio", href: "#" },
  { label: "Empleados", href: "#" },
  { label: "Reportes", href: "#" },
  { label: "Campañas", href: "#" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!e.target.closest(".navbar")) setOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [open]);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800&family=DM+Sans:wght@400;500&display=swap');

        * { box-sizing: border-box; }

        :root {
          --bg: #0f0f0f;
          --accent: #e8ff47;
          --text: #ff5c5c;
          --muted: #999;
        }

        .navbar {
          position: sticky;
          top: 0;
          z-index: 100;
          font-family: 'DM Sans', sans-serif;
          background: rgba(15, 15, 15, 0.95);
          backdrop-filter: blur(14px);
          border-bottom: 1px solid rgba(255,255,255,0.08);
          transition: border-color 0.3s, box-shadow 0.3s;
        }

        .navbar-inner {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 1.5rem;
          height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .navbar-logo {
          font-family: 'Syne', sans-serif;
          font-weight: 800;
          font-size: 1.25rem;
          color: var(--text);
          text-decoration: none;
          letter-spacing: -0.03em;
        }

        .navbar-logo em {
          color: var(--accent);
          font-style: normal;
        }

        .navbar-links {
          display: flex;
          align-items: center;
          gap: 0.2rem;
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .navbar-links a {
          color: var(--muted);
          text-decoration: none;
          font-size: 0.9rem;
          font-weight: 500;
          padding: 0.45rem 1rem;
          border-radius: 8px;
          transition: color 0.2s, background 0.2s;
        }

        .navbar-links a:hover {
          color: var(--text);
          background: rgba(255,255,255,0.07);
        }

        .hamburger {
          display: none;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 5px;
          width: 42px;
          height: 42px;
          background: none;
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 10px;
          cursor: pointer;
          padding: 0;
          transition: border-color 0.2s;
        }

        .hamburger:hover {
          border-color: rgba(255,255,255,0.3);
        }

        .bar {
          width: 18px;
          height: 2px;
          background: var(--text);
          border-radius: 2px;
          transition: transform 0.3s ease, opacity 0.2s ease;
          transform-origin: center;
        }

        .hamburger.open .bar:nth-child(1) { transform: translateY(7px) rotate(45deg); }
        .hamburger.open .bar:nth-child(2) { opacity: 0; transform: scaleX(0); }
        .hamburger.open .bar:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

        .mobile-menu {
          display: none;
          flex-direction: column;
          padding: 0.75rem 1.5rem 1.25rem;
          gap: 0.25rem;
          border-top: 1px solid rgba(255,255,255,0.06);
          animation: slideDown 0.2s ease forwards;
        }

        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .mobile-menu a {
          color: var(--muted);
          text-decoration: none;
          font-size: 0.95rem;
          font-weight: 500;
          padding: 0.65rem 0.75rem;
          border-radius: 8px;
          transition: color 0.2s, background 0.2s;
        }

        .mobile-menu a:hover {
          color: var(--text);
          background: rgba(255,255,255,0.07);
        }

        @media (max-width: 640px) {
          .navbar-links { display: none; }
          .hamburger { display: flex; }
          .mobile-menu { display: flex; }
        }
      `}</style>

      <nav className="navbar">
        <div className="navbar-inner">
          <a href="#" className="navbar-logo">
            <img src="/Logo.png" alt="Prisma" style={{ height: '60px', width: 'auto' }} />
          </a>

          <ul className="navbar-links">
            {navLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>

          <button
            className={`hamburger ${open ? "open" : ""}`}
            onClick={() => setOpen((v) => !v)}
            aria-label="Menú"
          >
            <span className="bar" />
            <span className="bar" />
            <span className="bar" />
          </button>
        </div>

        {open && (
          <div className="mobile-menu">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
          </div>
        )}
      </nav>
    </>
  );
}