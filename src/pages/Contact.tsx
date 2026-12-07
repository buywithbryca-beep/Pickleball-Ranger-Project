import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  FileInput,
  Globe,
  Mail,
  MessageSquare,
  Phone,
  QrCode,
  ScanLine,
  Share2,
} from "lucide-react";
import { Dialog } from "../components/Dialog";
import { Exchange } from "../components/Exchange";
import {
  ImportDialog,
  QrDialog,
  SaveContact,
  ScannerDialog,
} from "../components/ContactTools";
import { Brand, SocialLinks } from "../components/Layout";
import { profile, settings, safeExternalUrl } from "../config";
type Tool = "qr" | "exchange" | "import" | "scan" | null;
export function Contact({ card = false }: { card?: boolean }) {
  const [tool, setTool] = useState<Tool>(null),
    [steel, setSteel] = useState(false),
    [intro, setIntro] = useState(false),
    [status, setStatus] = useState("");
  useEffect(() => {
    if (!card) return;
    try {
      if (sessionStorage.getItem("sam-monogram-shown")) return;
      sessionStorage.setItem("sam-monogram-shown", "1");
    } catch {
      /* Storage can be unavailable in private browsers; animation still works. */
    }
    setIntro(true);
    const timer = setTimeout(() => setIntro(false), 1000);
    return () => clearTimeout(timer);
  }, [card]);
  const kDabra = safeExternalUrl(settings.kDabraUrl) || "/workspace";
  return (
    <div className={`contact-page ${card ? "artwork-page" : ""}`}>
      <a className="skip-link" href="#contact-main">
        Skip to contact information
      </a>
      <div className="contact-topbar">
        <Brand />
        <a href="/" className="text-link">
          <ArrowLeft size={15} /> Real estate website
        </a>
      </div>
      {intro && (
        <div className="monogram-intro" aria-hidden="true">
          <span>SW</span>
        </div>
      )}
      <main
        id="contact-main"
        className={card ? "artwork-layout" : "recipient-layout"}
      >
        {card ? (
          <>
            <div className="card-side-copy">
              <span className="eyebrow">A CONNECTION WORTH KEEPING</span>
              <h1>
                Good to meet you.
                <br />
                <em>Let’s stay connected.</em>
              </h1>
              <p>
                My details, right here whenever you need them.
                <br />
                Save my contact or share yours in a moment.
              </p>
              <SaveContact onStatus={setStatus} />
              <div className="card-side-actions">
                <SaveContact
                  share
                  className="quiet-button"
                  onStatus={setStatus}
                />
                <button
                  className="quiet-button"
                  onClick={() => setTool("import")}
                >
                  <FileInput size={17} /> Import a contact
                </button>
              </div>
              <a className="text-link" href="/contact">
                Open public contact page <ArrowUpRight size={17} />
              </a>
              <p className="tool-status" aria-live="polite">
                {status}
              </p>
            </div>
            <div className="artwork-holder">
              <div className="artwork-card">
                <img
                  src={
                    steel
                      ? "/media/card-steel.png"
                      : "/media/card-porcelain.png"
                  }
                  alt="Original Sam Wolves Canva business card: Sam Wolves, Realtor, phone +1 (587) 889-5723, email Samuelwall99@outlook.com, and contact shortcuts"
                />
                <button
                  className="card-hotspot qr-hotspot"
                  aria-label="Expand QR code"
                  title="Show QR code"
                  onClick={() => setTool("qr")}
                />
                <a
                  className="card-hotspot phone-hotspot"
                  href={`tel:${profile.phone}`}
                  aria-label="Call Sam Wolves"
                />
                <a
                  className="card-hotspot email-hotspot"
                  href={`mailto:${profile.email}`}
                  aria-label="Email Sam Wolves"
                />
                <button
                  className="card-hotspot exchange-hotspot"
                  aria-label="Enter your name and phone number"
                  title="Exchange contact details"
                  onClick={() => setTool("exchange")}
                />
                <button
                  className="card-hotspot shortcut-hotspot shortcut-1"
                  aria-label="Save or share Sam’s contact"
                  title="Save or share contact"
                  onClick={() => {
                    document.getElementById("card-save-contact")?.click();
                  }}
                />
                <button
                  className="card-hotspot shortcut-hotspot shortcut-2"
                  aria-label="Scan or import a business card"
                  title="Scan a business card"
                  onClick={() => setTool("scan")}
                />
                <a
                  className="card-hotspot shortcut-hotspot shortcut-3"
                  href="/"
                  aria-label="Visit Sam’s real estate website"
                  title="Real estate website"
                />
                <a
                  className="card-hotspot shortcut-hotspot shortcut-4"
                  href={kDabra}
                  aria-label="Open KDABRA Lite workspace"
                  title="KDABRA Lite workspace"
                />
                {[
                  settings.instagram,
                  settings.youtube,
                  settings.facebook,
                  `https://wa.me/${profile.phone.replace("+", "")}`,
                ].map((url, i) =>
                  safeExternalUrl(url) ? (
                    <a
                      key={i}
                      className={`card-hotspot shortcut-hotspot shortcut-${i + 5}`}
                      href={safeExternalUrl(url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={
                        ["Instagram", "YouTube", "Facebook", "WhatsApp"][i]
                      }
                      title={
                        ["Instagram", "YouTube", "Facebook", "WhatsApp"][i]
                      }
                    />
                  ) : (
                    <button
                      key={i}
                      className={`card-hotspot shortcut-hotspot shortcut-${i + 5}`}
                      aria-label={`${["Instagram", "YouTube", "Facebook"][i]} link unavailable`}
                      title="Profile link not available yet"
                      onClick={() =>
                        setStatus(
                          "This profile link isn’t available yet. You can call, text, or email Sam directly.",
                        )
                      }
                    />
                  ),
                )}
              </div>
              <div className="card-toolbar">
                <button
                  className={!steel ? "active" : ""}
                  onClick={() => setSteel(false)}
                >
                  Porcelain
                </button>
                <button
                  className={steel ? "active" : ""}
                  onClick={() => setSteel(true)}
                >
                  Midnight Steel
                </button>
                <button aria-label="Show QR code" onClick={() => setTool("qr")}>
                  <QrCode size={17} />
                </button>
              </div>
              <div className="sr-only">
                <SaveContact
                  id="card-save-contact"
                  className="card-hidden-save"
                  onStatus={setStatus}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="recipient-portrait">
              <img
                src={profile.photo}
                alt="Sam Wolves in his supplied portrait photograph"
              />
              <div className="recipient-portrait-caption">
                <span>CALGARY, ALBERTA</span>
                <span>REAL ESTATE, PERSONALLY.</span>
              </div>
            </div>
            <div className="recipient-content">
              <span className="eyebrow">YOUR CALGARY CONNECTION</span>
              <h1>
                Sam Wolves<span>REALTOR</span>
              </h1>
              <p className="recipient-intro">
                Great to meet you.
                <br />
                Let’s keep the conversation going.
              </p>
              <SaveContact
                className="button steel full-width"
                onStatus={setStatus}
              />
              <p className="privacy-note">
                Save directly to your phone. No app or login needed.
              </p>
              <div className="recipient-actions">
                <button onClick={() => setTool("exchange")}>
                  <MessageSquare size={18} />
                  <span>Exchange details</span>
                  <ArrowUpRight size={15} />
                </button>
                <a href={`tel:${profile.phone}`}>
                  <Phone size={18} />
                  <span>Call Sam</span>
                  <ArrowUpRight size={15} />
                </a>
                <a href={`sms:${profile.phone}`}>
                  <MessageSquare size={18} />
                  <span>Text Sam</span>
                  <ArrowUpRight size={15} />
                </a>
                <a href={`mailto:${profile.email}`}>
                  <Mail size={18} />
                  <span>Email Sam</span>
                  <ArrowUpRight size={15} />
                </a>
                <a href="/">
                  <Globe size={18} />
                  <span>Real estate website</span>
                  <ArrowUpRight size={15} />
                </a>
              </div>
              <div className="recipient-footer">
                <SocialLinks />
                <button
                  className="icon-button"
                  aria-label="Show QR code"
                  onClick={() => setTool("qr")}
                >
                  <QrCode size={20} />
                </button>
                <SaveContact
                  share
                  className="icon-button share-only"
                  onStatus={setStatus}
                />
              </div>
              <p className="tool-status" role="status">
                {status}
              </p>
            </div>
          </>
        )}
      </main>
      <div className="contact-bottom">
        <span>© {new Date().getFullYear()} Sam Wolves</span>
        <a href={card ? "/contact" : "/card"}>
          {card ? "Public contact page" : "View digital business card"}{" "}
          <ArrowUpRight size={13} />
        </a>
      </div>
      {tool === "qr" && <QrDialog onClose={() => setTool(null)} />}
      {tool === "exchange" && (
        <Dialog title="Let’s exchange details." onClose={() => setTool(null)}>
          <Exchange source={card ? "digital_card" : "contact_page"} />
        </Dialog>
      )}
      {tool === "import" && <ImportDialog onClose={() => setTool(null)} />}
      {tool === "scan" && <ScannerDialog onClose={() => setTool(null)} />}
    </div>
  );
}
