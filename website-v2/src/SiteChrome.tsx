import { useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@elabs-ai/components-ui";
import { BrandLogo } from "@elabs-ai/components-icons";
import { links } from "./content";
import "./narrative-rebuild.css";
import "./site-header.css";
import { BASE } from "./base";

export function Header({ page = "home" }: { page?: "home" | "examples" | "start" }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const home = page === "home" ? "" : BASE;
  const nav = [
    { label: "How it works", href: `${home}#how-it-works` },
    { label: "Examples", href: links.examples, current: page === "examples" },
    { label: "Get started", href: links.getStarted, current: page === "start" },
  ];

  return <header className="site-header" onKeyDown={event => { if (menuOpen && event.key === "Escape") { setMenuOpen(false); menuToggle.current?.focus(); } }}>
    <div className="site-nav page-width">
      <a className="site-brand focus-ring" href={page === "home" ? "#top" : BASE} aria-label="Atlas home">
        <BrandLogo variant="mark" height={32} aria-hidden="true" title="Atlas" /><span className="site-brand-rule" aria-hidden="true" /><span className="site-brand-word">Atlas</span>
      </a>
      <nav aria-label="Primary navigation" className="desktop-nav">
        {nav.map(item => <a key={item.label} className="focus-ring" href={item.href} aria-current={item.current ? "page" : undefined}>{item.label}</a>)}
      </nav>
      <div className="site-nav-actions">
        <a href={links.github} className="site-github focus-ring" data-track="cta_github" data-track-label="header"><span className="site-github-label">GitHub</span></a>
        <a href={links.invite} className="site-invite focus-ring" data-track="cta_invite" data-track-label="header">Request an invite</a>
        <a href={links.app} className="site-signin focus-ring" data-track="cta_signin" data-track-label="header">Workspace sign-in <small>Invitation only</small></a>
      </div>
      <Button variant="ghost" size="icon" className="mobile-menu-toggle" ref={menuToggle} aria-expanded={menuOpen} aria-controls="mobile-nav" aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</Button>
    </div>
    {menuOpen && <nav id="mobile-nav" aria-label="Mobile navigation" className="mobile-nav page-width">
      {nav.map(item => <a key={item.label} href={item.href} aria-current={item.current ? "page" : undefined} onClick={() => setMenuOpen(false)}>{item.label}</a>)}
      <a href={links.github} onClick={() => setMenuOpen(false)}>GitHub</a>
      <a href={links.invite} onClick={() => setMenuOpen(false)}>Request an invite</a>
      <a href={links.app} className="site-signin" onClick={() => setMenuOpen(false)}>Workspace sign-in</a>
    </nav>}
  </header>;
}

export function Footer({ page = "home" }: { page?: "home" | "examples" | "start" }) {
  return <footer className="site-footer">
    <div className="page-width site-footer-main">
      <a href={page === "home" ? "#top" : BASE} className="brand-link focus-ring"><BrandLogo variant="mark" height={28} aria-hidden="true" title="Atlas" /><span>Atlas <small>by Elabs AI</small></span></a>
      <nav aria-label="Footer navigation" className="footer-links">
        <a href={links.examples}>Examples</a>
        <a href={links.getStarted}>Get started</a>
        <a href={links.github}>Source</a>
        <a href={`${links.github}/blob/main/LICENSE`}>Apache 2.0</a>
        <a href={links.releases}>Release notes</a>
        <a href={links.watch}>Watch on GitHub</a>
        <a href={links.security}>Security reports</a>
        <a href={links.invite} data-track="cta_invite" data-track-label="footer">Request an invite</a>
      </nav>
      <a href={links.app} className="site-signin focus-ring" data-track="cta_signin" data-track-label="footer">Workspace sign-in</a>
    </div>
    <div className="page-width site-footer-trust">
      <p><b>Legal entity.</b> <span className="placeholder">Placeholder: no legal entity is named in this repository or in the Atlas repository.</span></p>
      <p><b>Privacy notice.</b> <span className="placeholder">Placeholder: no privacy notice URL is documented.</span></p>
      <p><b>Security contact.</b> Report a vulnerability privately through <a href={links.security}>GitHub private vulnerability reporting</a>. No email address is published for security reports.</p>
      <p><b>Hosted demo.</b> Invitation-only Google sign-in through Better Auth, on Vercel Container Runtime with Neon PostgreSQL, at atlas.elabs-ai.com. <span className="placeholder">Placeholder: hosted operator and hosting region are not documented.</span></p>
    </div>
  </footer>;
}
