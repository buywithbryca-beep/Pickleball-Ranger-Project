import { useState, type ReactNode } from "react";
import { Menu, X, MapPin, Instagram, Youtube, Facebook } from "lucide-react";
import { profile, settings, safeExternalUrl } from "../config";
import { Dialog } from "./Dialog";
import { Exchange } from "./Exchange";
import { WebsiteEnquiry } from "./WebsiteEnquiry";

export type WebsiteDirection = "swiss" | "minimal" | "editorial" | "executive";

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
  const home = path === "/";
  const [consultation, setConsultation] = useState(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Brand />
        <nav aria-label="Main navigation" className={open ? "open" : ""}>
          {[
            ["Buy", "buy"],
            ["Sell", "sell"],
            ["Invest", "invest"],
            ["Resources", "resources"],
            ["Meet Sam", "/about"],
          ].map(([label, id]) => (
            <a
              key={id}
              href={id.startsWith("/") ? id : `${home ? "" : "/"}#${id}`}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <button className="header-cta" onClick={() => setConsultation(true)}>
          Contact Sam
        </button>
        <button
          className="mobile-menu icon-button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close navigation" : "Open navigation"}
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {consultation && (
        <WebsiteEnquiry onClose={() => setConsultation(false)} />
      )}
    </header>
  );
}
export function Footer({ path = "/" }: { path?: string }) {
  const sectionPrefix = path === "/" ? "" : "/";
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Brand light />
          <p>Buying, selling and investing in Calgary.</p>
          <SocialLinks />
        </div>
        <div>
          <span className="eyebrow">REAL ESTATE</span>
          <a href={`${sectionPrefix}#buy`}>Buying</a>
          <a href={`${sectionPrefix}#sell`}>Selling</a>
          <a href={`${sectionPrefix}#invest`}>Investing</a>
          <a href="/short-term-rentals">Short-term rentals</a>
        </div>
        <div>
          <span className="eyebrow">CONTACT</span>
          <a href={`tel:${profile.phone}`}>{profile.displayPhone}</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <a href="/connect">Save Sam’s contact</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Sam Wolves</span>
        <span>
          <MapPin size={13} /> Calgary, Alberta
        </span>
        <span>REALTOR®</span>
      </div>
    </footer>
  );
}
export function Layout({
  children,
  path,
  direction = "swiss",
}: {
  children: ReactNode;
  path: string;
  direction?: WebsiteDirection;
}) {
  return (
    <div
      className={`architectural-site direction-${direction}`}
      data-website-direction={direction}
    >
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Header path={path} />
      <main id="main">{children}</main>
      <Footer path={path} />
    </div>
  );
}
export function ConnectBanner() {
  const [open, setOpen] = useState(false);
  return (
    <section id="contact" className="connect-banner grain">
      <div>
        <span className="eyebrow section-index">05 / CONTACT</span>
        <h2>
          Let’s discuss
          <br />
          your property.
        </h2>
        <div className="contact-direct">
          <a href={`tel:${profile.phone}`}>{profile.displayPhone}</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
      </div>
      <div className="contact-action">
        <button className="button porcelain" onClick={() => setOpen(true)}>
          Send an enquiry
        </button>
        <a className="text-link" href="/connect">
          Save Sam’s contact
        </a>
      </div>
      {open && (
        <Dialog title="Contact Sam Wolves" onClose={() => setOpen(false)}>
          <Exchange intent="general" source="website" />
        </Dialog>
      )}
    </section>
  );
}
