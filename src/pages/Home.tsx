import { useEffect, useRef, useState } from "react";
import { Play, Pause, MapPin } from "lucide-react";
import { ConnectBanner } from "../components/Layout";
import { settings, safeExternalUrl } from "../config";
import { Dialog } from "../components/Dialog";
import { Exchange } from "../components/Exchange";
import type { LeadPayload } from "../lib/contracts";

export const stories = [
  {
    image: "/media/thumb-1.webp",
    category: "NEIGHBOURHOODS",
    title: "Getting to know Calgary.",
    text: "Explore Calgary neighbourhoods and talk with Sam about the areas that fit your search.",
  },
  {
    image: "/media/thumb-2.webp",
    category: "PROPERTY & LIFESTYLE",
    title: "The city beyond the property.",
    text: "Local places, daily routines, and the things to consider alongside a property’s floor plan.",
  },
  {
    image: "/media/thumb-3.webp",
    category: "AROUND CALGARY",
    title: "A closer look at local life.",
    text: "A collection of Sam’s supplied Calgary stories. Ask Sam for the full video or a local recommendation.",
  },
];

export function Stories() {
  const [story, setStory] = useState<number | null>(null);
  const youtube = safeExternalUrl(settings.youtube);
  return (
    <>
      <div className="stories-grid">
        {stories.map((item, i) => (
          <button
            className="story"
            key={item.title}
            onClick={() => setStory(i)}
          >
            <div className="story-image photo-frame">
              <img loading="lazy" src={item.image} alt={item.title} />
              <span className="play-circle">
                <Play size={16} fill="currentColor" />
              </span>
            </div>
            <span className="eyebrow">{item.category}</span>
            <h3>{item.title}</h3>
            <span className="story-action">View story</span>
          </button>
        ))}
      </div>
      {story !== null && (
        <Dialog title={stories[story].title} onClose={() => setStory(null)}>
          <img
            className="story-preview"
            src={stories[story].image}
            alt={stories[story].title}
          />
          <p>{stories[story].text}</p>
          {youtube ? (
            <a
              className="button steel"
              target="_blank"
              rel="noopener noreferrer"
              href={youtube}
            >
              Watch on Sam’s channel
            </a>
          ) : (
            <>
              <p className="notice">The full video isn’t linked yet.</p>
              <a className="text-link" href="/connect">
                Ask Sam about Calgary
              </a>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}

const services: {
  n: string;
  id: string;
  title: string;
  text: string;
  details: string[];
  cta: string;
  intent: LeadPayload["intent"];
}[] = [
  {
    n: "01",
    id: "buy",
    title: "Buy.",
    text: "Start with the way you want to live. Narrow the search by neighbourhood, property type and budget.",
    details: [
      "Neighbourhood & property search",
      "Viewings & offer preparation",
      "Conditions & closing coordination",
    ],
    cta: "Discuss buying",
    intent: "buy",
  },
  {
    n: "02",
    id: "sell",
    title: "Sell.",
    text: "Build a plan around your property and your timing, from preparation and pricing through to offers.",
    details: [
      "Pricing & preparation",
      "Property presentation & marketing",
      "Offers & next steps",
    ],
    cta: "Discuss selling",
    intent: "sell",
  },
  {
    n: "03",
    id: "invest",
    title: "Invest.",
    text: "Consider the property as a whole: purchase costs, location, rental assumptions and your ownership plans.",
    details: [
      "Property & location fit",
      "Costs & ownership considerations",
      "Long-term & short-stay questions",
    ],
    cta: "Discuss investing",
    intent: "invest",
  },
];

export function Home() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [enquiry, setEnquiry] = useState<LeadPayload["intent"] | null>(null);
  useEffect(() => {
    const media = video.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(preference.matches);
      if (!media) return;
      if (preference.matches) {
        media.pause();
        setPaused(true);
      } else void media.play().catch(() => setPaused(true));
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);
  return (
    <>
      <section className="hero" aria-labelledby="website-headline">
        <video
          ref={video}
          className="hero-video"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/media/hero-poster.jpg"
          aria-hidden="true"
          onPause={() => setPaused(true)}
          onPlay={() => setPaused(false)}
        >
          <source src="/media/hero.mp4" type="video/mp4" />
        </video>
        <div className="hero-shade" />
        <div className="hero-content">
          <div className="hero-location">
            <span className="eyebrow">CALGARY, ALBERTA</span>
            <span className="fine-line" />
          </div>
          <h1 id="website-headline">
            <span>Calgary</span>
            <span>real estate.</span>
          </h1>
          <p>
            Buying, selling and investing.
            <br />
            Work directly with Sam Wolves.
          </p>
          <div className="hero-actions">
            <a className="button porcelain" href="#services">
              Explore real estate services
            </a>
            <a className="hero-text-link" href="#sam">
              Meet Sam
            </a>
          </div>
        </div>
        <div className="hero-bottom">
          <a href="#services">BUY / SELL / INVEST</a>
          <span>
            <MapPin size={13} /> SAM WOLVES · REALTOR®
          </span>
          {!reducedMotion && (
            <button
              onClick={() => {
                if (paused)
                  void video.current?.play().catch(() => setPaused(true));
                else video.current?.pause();
              }}
              aria-label={
                paused ? "Play background video" : "Pause background video"
              }
            >
              {paused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          )}
        </div>
        <div className="hero-caption" aria-hidden="true">
          51° N / 114° W
        </div>
      </section>

      <section
        id="services"
        className="chapter section-wrap"
        aria-labelledby="services-heading"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow section-index">
              01 / REAL ESTATE SERVICES
            </span>
            <h2 id="services-heading">
              A plan for
              <br />
              your property.
            </h2>
          </div>
          <p>
            Decide what matters. Understand the options.
            <br className="desktop-only" /> Move forward with a clear next step.
          </p>
        </div>
        <div className="pathways">
          {services.map((service) => (
            <article id={service.id} className="pathway" key={service.id}>
              <div className="pathway-top">
                <span>{service.n}</span>
                <span>CALGARY REAL ESTATE</span>
              </div>
              <h3>{service.title}</h3>
              <p>{service.text}</p>
              <ul>
                {service.details.map((detail) => (
                  <li key={detail}>{detail}</li>
                ))}
              </ul>
              <button
                className="pathway-link"
                onClick={() => setEnquiry(service.intent)}
              >
                {service.cta}
              </button>
            </article>
          ))}
        </div>
      </section>

      <section
        id="sam"
        className="meet-section grain"
        aria-labelledby="sam-heading"
      >
        <div className="meet-portrait">
          <img
            src="/media/sam-card-portrait.webp"
            alt="Sam Wolves, original supplied photograph"
            loading="lazy"
          />
          <span className="portrait-caption">SAM WOLVES / CALGARY</span>
        </div>
        <div className="meet-copy">
          <span className="eyebrow section-index">02 / YOUR REALTOR®</span>
          <h2 id="sam-heading">
            Meet
            <br />
            Sam Wolves.
          </h2>
          <p>
            Buying or selling starts with a conversation about your property,
            your priorities and your timing.
          </p>
          <p>
            Work directly with Sam to explore Calgary neighbourhoods, prepare
            for a sale, or consider your next property investment.
          </p>
          <a className="button outline-light" href="#contact">
            Start a conversation
          </a>
          <span className="realtor-line">
            SAM WOLVES <span>REALTOR® · CALGARY, ALBERTA</span>
          </span>
        </div>
      </section>

      <section
        id="resources"
        className="local-section section-wrap"
        aria-labelledby="resources-heading"
      >
        <div className="section-heading">
          <div>
            <span className="eyebrow section-index">03 / CALGARY NOTES</span>
            <h2 id="resources-heading">
              Get to know
              <br />
              the city.
            </h2>
          </div>
          <p>
            Neighbourhoods, property and everyday life.
            <br className="desktop-only" /> A few perspectives from around
            Calgary.
          </p>
        </div>
        <Stories />
        <div className="market-conversation">
          <span>Questions about your neighbourhood or the market?</span>
          <button className="text-link" onClick={() => setEnquiry("general")}>
            Ask Sam
          </button>
        </div>
      </section>

      <section
        id="rentals"
        className="rental-strip section-wrap"
        aria-labelledby="rental-heading"
      >
        <span className="eyebrow section-index">
          04 / PROPERTY OPPORTUNITIES
        </span>
        <div>
          <h2 id="rental-heading">Short-term rentals.</h2>
          <p>
            Explore location, property fit, operating costs and the local
            requirements to review before buying.
          </p>
        </div>
        <button
          className="text-link"
          onClick={() => setEnquiry("short_term_rental")}
        >
          Discuss a rental property
        </button>
      </section>
      <ConnectBanner />
      {enquiry && (
        <Dialog
          title={
            enquiry === "buy"
              ? "Discuss buying in Calgary"
              : enquiry === "sell"
                ? "Plan a property sale"
                : enquiry === "invest"
                  ? "Discuss a property investment"
                  : enquiry === "short_term_rental"
                    ? "Discuss a short-term rental"
                    : "Ask Sam about Calgary"
          }
          onClose={() => setEnquiry(null)}
        >
          <Exchange intent={enquiry} source="website" />
        </Dialog>
      )}
    </>
  );
}
