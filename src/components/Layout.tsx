import { useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Menu,
  X,
  MapPin,
  Instagram,
  Youtube,
  Facebook,
  ArrowRight,
} from "lucide-react";
import { profile, settings, safeExternalUrl } from "../config";
export function Brand({ light = false }: { light?: boolean }) {
  return (
    <a
      className={`brand ${light ? "light" : ""}`}
      href="/"
      aria-label="Sam Wolves home"
    >
      <span className="brand-mark">SW</span>
      <span className="brand-name">
        Sam Wolves<small>CALGARY REAL ESTATE</small>
      </span>
    </a>
  );
}
export function SocialLinks() {
  return (
    <div className="social-links">
      {[
        [settings.instagram, "Instagram", Instagram],
        [settings.youtube, "YouTube", Youtube],
        [settings.facebook, "Facebook", Facebook],
      ].map(([url, label, Icon]) => {
        const C = Icon as typeof Instagram,
          href = safeExternalUrl(url as string);
        return href ? (
          <a
            key={label as string}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label as string}
          >
            <C size={19} />
          </a>
        ) : (
          <button
            key={label as string}
            className="social-unavailable"
            disabled
            aria-label={`${label} link unavailable`}
            title={`${label} link unavailable`}
          >
            <C size={19} />
          </button>
        );
      })}
    </div>
  );
}
export function Header({ path = "/" }: { path?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav aria-label="Main navigation" className={open ? "open" : ""}>
          {[
            ["Buy", "/buy"],
            ["Sell", "/sell"],
            ["Invest", "/invest"],
            ["Resources", "/resources"],
            ["Meet Sam", "/about"],
          ].map(([label, url]) => (
            <a key={url} href={url} className={path === url ? "active" : ""}>
              {label}
            </a>
          ))}
        </nav>
        <a className="header-cta" href="/contact">
          Let’s connect <ArrowUpRight size={16} />
        </a>
        <button
          className="mobile-menu icon-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Brand light />
          <p>
            Local perspective. Personal guidance.
            <br />A better way to make your next move.
          </p>
          <SocialLinks />
        </div>
        <div>
          <span className="eyebrow">YOUR NEXT CHAPTER</span>
          <a href="/buy">Buy a home</a>
          <a href="/sell">Sell your home</a>
          <a href="/invest">Invest in Calgary</a>
          <a href="/short-term-rentals">Short-term rentals</a>
        </div>
        <div>
          <span className="eyebrow">LET’S TALK</span>
          <a href={`tel:${profile.phone}`}>{profile.displayPhone}</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href="/card">
            Digital business card <ArrowUpRight size={14} />
          </a>
          <a href="/workspace">
            KDABRA Lite <ArrowUpRight size={14} />
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} Sam Wolves. All rights reserved.
        </span>
        <span>
          <MapPin size={13} /> Calgary, Alberta
        </span>
        <span>Real estate. More personal.</span>
      </div>
    </footer>
  );
}
export function Layout({
  children,
  path,
}: {
  children: ReactNode;
  path: string;
}) {
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header path={path} />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
export function ConnectBanner() {
  return (
    <section className="connect-banner grain">
      <div>
        <span className="eyebrow">GOOD THINGS START WITH A CONVERSATION</span>
        <h2>
          Let’s talk about
          <br />
          <em>your next move.</em>
        </h2>
      </div>
      <a className="button porcelain" href="/contact">
        Connect with Sam <ArrowRight size={18} />
      </a>
    </section>
  );
}
