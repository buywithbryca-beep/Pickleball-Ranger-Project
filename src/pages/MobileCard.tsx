import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import { ArrowRight, FileUp } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import {
  profile,
  publicContactUrl,
  safeExternalUrl,
  settings,
} from "../config";
import { Dialog } from "../components/Dialog";
import { Exchange } from "../components/Exchange";
import { ImportDialog, SaveContact } from "../components/ContactTools";
import { extractCardIntroduction, type ContactDraft } from "../lib/contact";
import { prepareSamContactFile } from "../lib/vcard-sharing";

const PLACEHOLDER = "Enter your name and phone number";
const ANIMATION_PLAYS = 2;
const TYPEWRITER_DURATION_MS = 20000;
const ANIMATION_WATCHDOG_MS = 30000;
const rect = (
  x: number,
  y: number,
  width: number,
  height: number,
): CSSProperties => ({
  left: `${(x / 720) * 100}%`,
  top: `${(y / 1280) * 100}%`,
  width: `${(width / 720) * 100}%`,
  height: `${(height / 1280) * 100}%`,
});
type Tool =
  | "qr"
  | "exchange"
  | "files"
  | "import"
  | "showing"
  | "notice"
  | null;

function CardQr({ onClose }: { onClose: () => void }) {
  const [url, setUrl] = useState("");
  useEffect(() => setUrl(publicContactUrl()), []);
  return (
    <Dialog title="Sam Wolves contact QR code" full onClose={onClose}>
      <div className="approved-card-qr">
        {url && (
          <QRCodeSVG
            value={url}
            size={420}
            level="H"
            marginSize={4}
            bgColor="#ffffff"
            fgColor="#000000"
            title="Sam Wolves public contact page QR code"
          />
        )}
      </div>
    </Dialog>
  );
}

export function MobileCard() {
  const media = useRef<HTMLVideoElement>(null);
  const entry = useRef<HTMLTextAreaElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const finished = useRef(false);
  const completedPlays = useRef(0);
  const typewriterStartedAt = useRef<number | null>(null);
  const [intro, setIntro] = useState(false);
  const [tool, setTool] = useState<Tool>(null);
  const [raw, setRaw] = useState("");
  const [initial, setInitial] = useState<ContactDraft>();
  const [expanded, setExpanded] = useState(false);
  const [placeholder, setPlaceholder] = useState(PLACEHOLDER);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [viewport, setViewport] = useState<{ top: number; height: number }>();
  const closeTool = useCallback(() => setTool(null), []);
  const website = safeExternalUrl(settings.siteUrl) || "/";

  function silenceVideo() {
    const video = media.current;
    if (!video) return;
    if (!video.muted) video.muted = true;
    if (video.volume !== 0) video.volume = 0;
  }
  function endIntro() {
    finished.current = true;
    media.current?.pause();
    setIntro(false);
  }
  function completeAnimationPlay() {
    const video = media.current;
    if (!video || finished.current) return;
    completedPlays.current++;
    if (completedPlays.current >= ANIMATION_PLAYS) {
      endIntro();
      return;
    }
    video.currentTime = 0;
    silenceVideo();
    void video.play().catch(endIntro);
  }
  function openTool(next: Tool) {
    endIntro();
    entry.current?.blur();
    setExpanded(false);
    setTool(next);
  }
  function showStatus(message: string) {
    setStatus(message);
    openTool("notice");
  }

  useEffect(() => {
    document.body.classList.add("mobile-card-open");
    const theme = document.querySelector<HTMLMetaElement>(
      'meta[name="theme-color"]',
    );
    const oldTheme = theme?.content;
    if (theme) theme.content = "#203441";
    void prepareSamContactFile().catch(() => {});
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const video = media.current;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const stop = () => {
      finished.current = true;
      video?.pause();
      setIntro(false);
    };
    const changed = () => {
      if (preference.matches) stop();
    };
    if (preference.matches) stop();
    else if (video) {
      finished.current = false;
      completedPlays.current = 0;
      // Hydration alone does not reliably set the live muted property in WebKit.
      video.defaultMuted = true;
      video.muted = true;
      video.volume = 0;
      // Preserve the owner's original ten-second animation at its authored pace.
      video.playbackRate = 1;
      setIntro(true);
      void video.play().catch(stop);
      // Allow both complete normal-speed plays; keep a bounded failure fallback.
      timer = setTimeout(stop, ANIMATION_WATCHDOG_MS);
    }
    preference.addEventListener("change", changed);
    const updateViewport = () => {
      const visual = window.visualViewport;
      setViewport({
        top: visual?.offsetTop || 0,
        height: visual?.height || window.innerHeight,
      });
    };
    updateViewport();
    window.visualViewport?.addEventListener("resize", updateViewport);
    window.visualViewport?.addEventListener("scroll", updateViewport);
    if ("serviceWorker" in navigator && import.meta.env.PROD) {
      void navigator.serviceWorker
        .register("/card-sw.js", { scope: "/card" })
        .catch(() => {});
    }
    return () => {
      document.body.classList.remove("mobile-card-open");
      if (timer) clearTimeout(timer);
      video?.pause();
      preference.removeEventListener("change", changed);
      window.visualViewport?.removeEventListener("resize", updateViewport);
      window.visualViewport?.removeEventListener("scroll", updateViewport);
      if (theme && oldTheme) theme.content = oldTheme;
    };
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (raw || expanded || preference.matches) {
      setPlaceholder(PLACEHOLDER);
      return;
    }
    typewriterStartedAt.current ??= Date.now();
    const remaining = TYPEWRITER_DURATION_MS - (Date.now() - typewriterStartedAt.current);
    if (remaining <= 0) {
      setPlaceholder(PLACEHOLDER);
      return;
    }
    let index = 0;
    let deleting = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setPlaceholder("");
    const type = () => {
      index += deleting ? -1 : 1;
      setPlaceholder(PLACEHOLDER.slice(0, index));
      if (index === PLACEHOLDER.length) {
        deleting = true;
        timer = setTimeout(type, 1100);
      } else if (index === 0) {
        deleting = false;
        timer = setTimeout(type, 150);
      } else {
        timer = setTimeout(type, deleting ? 35 : 65);
      }
    };
    const finish = () => {
      clearTimeout(timer);
      setPlaceholder(PLACEHOLDER);
    };
    const deadline = setTimeout(finish, remaining);
    const changed = () => {
      if (preference.matches) finish();
    };
    preference.addEventListener("change", changed);
    timer = setTimeout(type, 150);
    return () => {
      clearTimeout(timer);
      clearTimeout(deadline);
      preference.removeEventListener("change", changed);
    };
  }, [raw, expanded]);

  function review(event: FormEvent) {
    event.preventDefault();
    endIntro();
    if (!raw.trim()) {
      setExpanded(true);
      entry.current?.focus();
      return;
    }
    const contact = extractCardIntroduction(raw);
    if (!contact) {
      setExpanded(true);
      setError("Enter one name and a valid phone number.");
      entry.current?.focus();
      return;
    }
    setInitial(contact);
    setError("");
    openTool("exchange");
  }
  const entryStyle: CSSProperties = expanded
    ? {
        top: `${Math.max(8, (viewport?.top || 0) + (viewport?.height || 600) - 144)}px`,
      }
    : rect(374, 1008, 310, 96);

  return (
    <div className="mobile-card-stage approved-card-stage">
      <main
        className="mobile-card approved-card"
        aria-label="Sam Wolves digital business card"
      >
        <h1 className="card-accessible">Sam Wolves — REALTOR®</h1>
        <p className="card-accessible">
          {profile.displayPhone} · {profile.email} · Calgary, AB
        </p>
        <img
          className="approved-card-art"
          src="/media/digital-card-final.jpg"
          alt=""
          aria-hidden="true"
          width={720}
          height={1280}
          fetchPriority="high"
        />
        <video
          ref={media}
          className={`approved-card-animation${intro ? " playing" : ""}`}
          muted
          playsInline
          preload="auto"
          poster="/media/digital-card-final.jpg"
          aria-hidden="true"
          onEnded={completeAnimationPlay}
          onError={endIntro}
          onLoadedMetadata={silenceVideo}
          onVolumeChange={silenceVideo}
          onPlay={() => {
            silenceVideo();
            if (finished.current) media.current?.pause();
          }}
        >
          <source src="/media/digital-card-animated.mp4" type="video/mp4" />
        </video>
        {intro && (
          <button
            className="approved-card-skip"
            aria-label="Skip opening animation"
            onClick={endIntro}
          >
            <span className="card-accessible">Skip opening animation</span>
          </button>
        )}
        <div className="approved-card-live-controls">
          <a
            className="card-hotspot"
            style={rect(375, 680, 312, 55)}
            href={`tel:${profile.phone}`}
            aria-label={`Call Sam ${profile.displayPhone}`}
            onClick={endIntro}
          />
          <a
            className="card-hotspot"
            style={rect(375, 735, 312, 55)}
            href={`mailto:${profile.email}`}
            aria-label={`Email Sam ${profile.email}`}
            onClick={endIntro}
          />
          <a
            className="card-hotspot"
            style={rect(375, 833, 312, 46)}
            href={website}
            aria-label="My website"
            onClick={endIntro}
          />
          <button
            className="card-hotspot"
            style={rect(374, 911, 264, 88)}
            aria-label="Save Contact"
            onClick={() => openTool("files")}
          />
          <div className="approved-card-footer" aria-label="Card shortcuts">
            <a
              className="card-hotspot"
              style={rect(0, 1144, 167, 112)}
              href={website}
              aria-label="Listings"
              onClick={endIntro}
            />
            <button
              className="card-hotspot"
              style={rect(167, 1144, 193, 112)}
              aria-label="Book a Showing"
              onClick={() => openTool("showing")}
            />
            <a
              className="card-hotspot"
              style={rect(360, 1144, 166, 112)}
              href={`sms:${profile.phone}`}
              aria-label="Message Me"
              onClick={endIntro}
            />
            <button
              className="card-hotspot"
              style={rect(526, 1144, 194, 112)}
              aria-label="Scan My Card"
              onClick={() => openTool("qr")}
            />
          </div>
        </div>
        <form
          ref={form}
          className={`approved-card-entry${expanded ? " expanded" : ""}`}
          style={entryStyle}
          onSubmit={review}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node))
              setExpanded(false);
          }}
        >
          <label className="card-accessible" htmlFor="mobile-card-introduction">
            {PLACEHOLDER}
          </label>
          <textarea
            id="mobile-card-introduction"
            ref={entry}
            value={raw}
            placeholder={placeholder}
            rows={expanded ? 3 : 1}
            maxLength={1000}
            autoComplete="off"
            enterKeyHint="send"
            aria-label={PLACEHOLDER}
            aria-expanded={expanded}
            onFocus={() => {
              endIntro();
              setExpanded(true);
            }}
            onChange={(event) => {
              setRaw(event.target.value);
              setError("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                entry.current?.blur();
                setExpanded(false);
              }
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                review(event);
              }
            }}
          />
          <button
            className="approved-card-send"
            type="submit"
            aria-label="Review contact details"
          >
            <ArrowRight size={20} strokeWidth={1.4} />
          </button>
          {expanded && (
            <button
              type="button"
              className="approved-card-import"
              onClick={() => openTool("import")}
            >
              <FileUp size={15} /> Import .vcf
            </button>
          )}
          {error && (
            <p className="approved-card-entry-error" role="alert">
              {error}
            </p>
          )}
        </form>
      </main>
      {tool === "qr" && <CardQr onClose={closeTool} />}
      {tool === "exchange" && (
        <Dialog title="Confirm your details" onClose={closeTool}>
          <Exchange
            initial={initial}
            initialText={raw}
            introduction={raw}
            compact
            source="digital_card"
          />
        </Dialog>
      )}
      {tool === "files" && (
        <Dialog title="Contact files" onClose={closeTool}>
          <SaveContact
            share
            label="Share Sam’s contact"
            onStatus={showStatus}
          />
          <SaveContact
            label="Download Sam’s contact"
            className="button outline"
            onStatus={showStatus}
          />
          <button className="quiet-button" onClick={() => setTool("import")}>
            <FileUp size={17} /> Import their .vcf
          </button>
        </Dialog>
      )}
      {tool === "import" && <ImportDialog onClose={closeTool} />}
      {tool === "showing" && (
        <Dialog title="Arrange a showing" onClose={closeTool}>
          <p>Call or text Sam to arrange a property showing.</p>
          <a className="button steel" href={`tel:${profile.phone}`}>
            Call Sam
          </a>
          <a className="button outline" href={`sms:${profile.phone}`}>
            Text Sam
          </a>
        </Dialog>
      )}
      {tool === "notice" && (
        <Dialog title="Contact file" onClose={closeTool}>
          <p role="status">{status}</p>
        </Dialog>
      )}
    </div>
  );
}
