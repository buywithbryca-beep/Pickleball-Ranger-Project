import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Menu, Pause, Play, RotateCcw } from "lucide-react";

// Pixel coordinates are from the supplied 1280×720 artwork. Percentages keep
// real controls aligned with its existing artwork without altering the video.
const place = (
  x: number,
  y: number,
  width: number,
  height: number,
): CSSProperties => ({
  left: `${(x / 1280) * 100}%`,
  top: `${(y / 720) * 100}%`,
  width: `${(width / 1280) * 100}%`,
  height: `${(height / 720) * 100}%`,
});
const navigation = [
  { label: "Home", href: "#top", x: 550, width: 55 },
  { label: "Listings", href: "#listings", x: 625, width: 75 },
  { label: "Buying", href: "#buy", x: 714, width: 69 },
  { label: "Selling", href: "#sell", x: 799, width: 69 },
  { label: "About", href: "/about", x: 883, width: 58 },
];

export function SuppliedHero({ onConsult }: { onConsult: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const menu = useRef<HTMLDetailsElement>(null);
  const [paused, setPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) {
        video.current?.pause();
        setPaused(true);
      } else {
        if (video.current) {
          video.current.defaultMuted = true;
          video.current.muted = true;
        }
        void video.current?.play().catch(() => setPaused(true));
      }
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  const toggleVideo = () => {
    const media = video.current;
    if (!media) return;
    if (ended) {
      media.currentTime = 0;
      setEnded(false);
    }
    if (paused || ended) void media.play().catch(() => setPaused(true));
    else media.pause();
  };
  const closeMenu = () => {
    if (menu.current) menu.current.open = false;
  };
  const consult = () => {
    // Keep a visible focus-restoration target when a menu item opens a dialog.
    if (menu.current?.open) menu.current.querySelector("summary")?.focus();
    closeMenu();
    onConsult();
  };

  return (
    <section className="supplied-hero" aria-labelledby="reference-headline">
      <h1 id="reference-headline" className="hero-accessible-copy">
        Buy, Sell or Invest with Confidence
      </h1>
      <p className="hero-accessible-copy">
        Sam Wolves. Calgary real estate. Local expertise, market insight, and a
        client-first approach to real estate in Calgary.
      </p>
      <div className="supplied-hero-frame">
        <img
          className="supplied-hero-poster"
          src="/media/sam-wolves-hero-poster.jpg"
          alt=""
          aria-hidden="true"
          width={1280}
          height={720}
          fetchPriority="high"
        />
        <video
          ref={video}
          className={`supplied-hero-video${failed ? " unavailable" : ""}`}
          autoPlay
          muted
          playsInline
          preload="metadata"
          poster="/media/sam-wolves-hero-poster.jpg"
          aria-hidden="true"
          onPause={() => setPaused(true)}
          onPlay={() => {
            if (video.current) video.current.muted = true;
            setPaused(false);
            setEnded(false);
          }}
          onEnded={() => {
            setEnded(true);
            setPaused(true);
          }}
          onError={() => setFailed(true)}
        >
          <source src="/media/sam-wolves-hero.mp4" type="video/mp4" />
        </video>
        <nav className="supplied-hero-hotspots" aria-label="Main navigation">
          <a
            className="hero-hotspot"
            href="/"
            aria-label="Sam Wolves home"
            style={place(22, 16, 295, 77)}
          />
          {navigation.map(({ label, href, x, width }) => (
            <a
              key={label}
              className="hero-hotspot"
              href={href}
              aria-label={label}
              style={place(x, 28, width, 43)}
            />
          ))}
          <button
            className="hero-hotspot"
            aria-label="Contact"
            onClick={onConsult}
            style={place(960, 28, 76, 43)}
          />
          <button
            className="hero-hotspot"
            aria-label="Book a Consultation"
            onClick={onConsult}
            style={place(1060, 24, 193, 49)}
          />
          <a
            className="hero-hotspot"
            href="#listings"
            aria-label="View Listings"
            style={place(640, 430, 215, 65)}
          />
          <button
            className="hero-hotspot"
            aria-label="Book a Consultation"
            onClick={onConsult}
            style={place(870, 430, 278, 65)}
          />
        </nav>
        {!reducedMotion && !failed && (
          <button
            className="hero-playback"
            onClick={toggleVideo}
            aria-label={
              ended
                ? "Replay hero video"
                : paused
                  ? "Play hero video"
                  : "Pause hero video"
            }
          >
            {ended ? (
              <RotateCcw size={17} />
            ) : paused ? (
              <Play size={17} />
            ) : (
              <Pause size={17} />
            )}
          </button>
        )}
      </div>
      <div className="supplied-hero-mobile-actions">
        <details className="hero-mobile-menu" ref={menu}>
          <summary>
            <Menu size={19} /> Menu
          </summary>
          <nav aria-label="Mobile navigation">
            {navigation.map(({ label, href }) => (
              <a key={label} href={href} onClick={closeMenu}>
                {label}
              </a>
            ))}
            <button onClick={consult}>Contact Sam</button>
          </nav>
        </details>
        <a className="hero-mobile-primary" href="#listings">
          Explore Properties
        </a>
        <button className="hero-mobile-consult" onClick={consult}>
          Book a Consultation
        </button>
      </div>
    </section>
  );
}
