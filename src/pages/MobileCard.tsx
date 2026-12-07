import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  ContactRound,
  Facebook,
  Globe2,
  Instagram,
  QrCode,
  ScanLine,
  Sparkles,
  Youtube,
  MessageCircle,
  Phone,
  Camera,
  FileUp,
} from "lucide-react";
import { profile, safeExternalUrl, settings } from "../config";
import { Dialog } from "../components/Dialog";
import { Exchange } from "../components/Exchange";
import {
  ImportDialog,
  QrDialog,
  SaveContact,
  ScannerDialog,
} from "../components/ContactTools";
import { extractContact, type ContactDraft } from "../lib/contact";
function WhatsAppIcon({
  size = 33,
  strokeWidth = 1.35,
}: {
  size?: number;
  strokeWidth?: number;
}) {
  return (
    <span className="mobile-card-whatsapp">
      <MessageCircle size={size} strokeWidth={strokeWidth} />
      <Phone size={17} strokeWidth={strokeWidth} />
    </span>
  );
}
type Tool = "qr" | "exchange" | "capture" | "scan" | "import" | "notice" | null;
export function MobileCard() {
  const [tool, setTool] = useState<Tool>(null);
  const [raw, setRaw] = useState("");
  const [initial, setInitial] = useState<ContactDraft>();
  const [placeholder, setPlaceholder] = useState(
    "Enter your name and phone number...",
  );
  const [status, setStatus] = useState("");
  const [intro, setIntro] = useState(false);
  useEffect(() => {
    document.body.classList.add("mobile-card-open");
    const oldTheme = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    )?.content;
    const theme = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    if (theme) theme.content = "#203441";
    let timer: ReturnType<typeof setTimeout> | undefined;
    let typing: ReturnType<typeof setTimeout> | undefined;
    try {
      if (!sessionStorage.getItem("sam-card-intro")) {
        setIntro(true);
        sessionStorage.setItem("sam-card-intro", "1");
        timer = setTimeout(() => setIntro(false), 1000);
      }
    } catch {
      setIntro(true);
      timer = setTimeout(() => setIntro(false), 1000);
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const text = "Enter your name and phone number...";
      let i = 0;
      setPlaceholder("");
      const type = () => {
        i++;
        setPlaceholder(text.slice(0, i));
        if (i < text.length) typing = setTimeout(type, 50);
      };
      typing = setTimeout(type, 1150);
    }
    if ("serviceWorker" in navigator && import.meta.env.PROD)
      void navigator.serviceWorker
        .register("/card-sw.js", { scope: "/card" })
        .catch(() => {});
    return () => {
      document.body.classList.remove("mobile-card-open");
      if (timer) clearTimeout(timer);
      if (typing) clearTimeout(typing);
      if (theme && oldTheme) theme.content = oldTheme;
    };
  }, []);
  function review(e: FormEvent) {
    e.preventDefault();
    setInitial(extractContact(raw) || undefined);
    setTool("exchange");
  }
  function showStatus(message: string) {
    setStatus(message);
    setTool("notice");
  }
  const website = safeExternalUrl(settings.siteUrl) || "/";
  const intelligence = safeExternalUrl(settings.kDabraUrl) || "/intelligence";
  const social = [
    {
      label: "Instagram",
      href: safeExternalUrl(settings.instagram),
      Icon: Instagram,
    },
    {
      label: "YouTube",
      href: safeExternalUrl(settings.youtube),
      Icon: Youtube,
    },
    {
      label: "Facebook",
      href: safeExternalUrl(settings.facebook),
      Icon: Facebook,
    },
    {
      label: "WhatsApp",
      href: `https://wa.me/${profile.phone.slice(1)}`,
      Icon: WhatsAppIcon,
    },
  ];
  return (
    <div className="mobile-card-stage">
      <main
        className="mobile-card"
        aria-label="Sam Wolves digital business card"
      >
        <img
          className="mobile-card-foundation"
          src="/media/card-foundation.png"
          alt=""
          aria-hidden="true"
        />
        <button
          className="mobile-card-qr"
          aria-label="Show my full-screen QR code"
          onClick={() => setTool("qr")}
        >
          <QrCode size={24} strokeWidth={1.7} />
        </button>
        <div className="mobile-card-photo">
          <img
            src="/media/sam-card-portrait.webp"
            alt="Sam Wolves, original supplied photograph"
          />
        </div>
        <div className="mobile-card-identity">
          <h1>
            Sam
            <br />
            Wolves
          </h1>
          <p>
            REALTOR<sup>®</sup>
          </p>
        </div>
        <div className="mobile-card-contact">
          <a href={`tel:${profile.phone}`}>{profile.displayPhone}</a>
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
        </div>
        <form className="mobile-card-entry" onSubmit={review}>
          <label className="sr-only" htmlFor="mobile-card-introduction">
            Enter your name and phone number
          </label>
          <input
            id="mobile-card-introduction"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            maxLength={1000}
            aria-label="Enter your name and phone number"
          />
          <button type="submit" aria-label="Expand and review contact details">
            <ArrowRight size={23} strokeWidth={1.4} />
          </button>
        </form>
        <div className="mobile-card-apps" aria-label="Application shortcuts">
          <SaveContact
            share
            iconOnly
            icon={<ContactRound size={34} strokeWidth={1.3} />}
            className="mobile-card-app"
            onStatus={showStatus}
          />
          <button
            className="mobile-card-app"
            aria-label="Scan or import their business card"
            onClick={() => setTool("capture")}
          >
            <ScanLine size={35} strokeWidth={1.3} />
          </button>
          <a className="mobile-card-app" href={website} aria-label="My website">
            <Globe2 size={35} strokeWidth={1.25} />
          </a>
          <a
            className="mobile-card-app"
            href={intelligence}
            aria-label="KDABRA"
          >
            <Sparkles size={36} strokeWidth={1.2} />
          </a>
          {social.map(({ label, href, Icon }) =>
            href ? (
              <a
                key={label}
                className="mobile-card-app"
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
              >
                <Icon size={33} strokeWidth={1.35} />
              </a>
            ) : (
              <button
                key={label}
                className="mobile-card-app"
                aria-label={label}
                onClick={() => showStatus(`${label} is not linked yet.`)}
              >
                <Icon size={33} strokeWidth={1.35} />
              </button>
            ),
          )}
        </div>
      </main>
      {intro && (
        <div className="mobile-card-intro" aria-hidden="true">
          <span>SW</span>
        </div>
      )}
      {tool === "qr" && <QrDialog onClose={() => setTool(null)} />}
      {tool === "exchange" && (
        <Dialog title="Exchange contact details" onClose={() => setTool(null)}>
          <Exchange initial={initial} initialText={raw} source="digital_card" />
        </Dialog>
      )}
      {tool === "capture" && (
        <Dialog title="Add a contact" onClose={() => setTool(null)}>
          <div className="card-capture-actions">
            <button className="button steel" onClick={() => setTool("scan")}>
              <Camera size={20} />
              Scan a business card
            </button>
            <button
              className="button outline"
              onClick={() => setTool("import")}
            >
              <FileUp size={20} />
              Import a vCard
            </button>
          </div>
        </Dialog>
      )}
      {tool === "scan" && <ScannerDialog onClose={() => setTool(null)} />}
      {tool === "import" && <ImportDialog onClose={() => setTool(null)} />}
      {tool === "notice" && (
        <Dialog title="Contact card" onClose={() => setTool(null)}>
          <p role="status">{status}</p>
        </Dialog>
      )}
    </div>
  );
}
