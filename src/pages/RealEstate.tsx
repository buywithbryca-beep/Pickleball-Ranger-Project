import { useState } from "react";
import { Check, MapPin } from "lucide-react";
import { serviceCopy } from "../routes";
import { ConnectBanner } from "../components/Layout";
import { Exchange } from "../components/Exchange";
import { Dialog } from "../components/Dialog";
import { Stories } from "./Home";
import { profile } from "../config";
import type { LeadPayload } from "../lib/contracts";
function getIntent(key: string): LeadPayload["intent"] {
  return key === "short-term-rentals"
    ? "short_term_rental"
    : key === "buy" || key === "sell" || key === "invest"
      ? key
      : "general";
}
export function ServicePage({
  service,
  landing = false,
}: {
  service: string;
  landing?: boolean;
}) {
  const copy = serviceCopy[service] || serviceCopy.buy;
  const [enquiry, setEnquiry] = useState(false),
    [message, setMessage] = useState("");
  return (
    <>
      <section
        className={`service-hero grain ${landing ? "landing-hero" : ""}`}
      >
        <div className="service-hero-copy">
          <span className="eyebrow">{copy.label}</span>
          <h1>
            {copy.title.split("\n")[0]}
            <br />
            <span>{copy.title.split("\n")[1]}</span>
          </h1>
          <p>{copy.description}</p>
          <button className="button porcelain" onClick={() => setEnquiry(true)}>
            {copy.cta}
          </button>
        </div>
        <div className="service-image photo-frame">
          <img
            src="/media/hero-poster.jpg"
            alt="Calgary skyline above the Bow River in the supplied hero footage"
          />
          <span>
            <MapPin size={14} /> Calgary, Alberta
          </span>
        </div>
      </section>
      <section className="service-process section-wrap">
        <span className="eyebrow">SERVICE STEPS</span>
        <h2>{copy.label}: what to expect</h2>
        <div className="process-list">
          {copy.steps.map((step, i) => (
            <div key={step}>
              <span>0{i + 1}</span>
              <h3>{step}</h3>
              <Check size={18} />
            </div>
          ))}
        </div>
        <div className="enquiry-panel">
          <div>
            <span className="eyebrow">ENQUIRY</span>
            <h3>Share your plans or questions</h3>
            <p>Include your goals, questions, or preferred timing.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setEnquiry(true);
            }}
          >
            <label className="sr-only" htmlFor="property-enquiry">
              Tell Sam about your next move
            </label>
            <textarea
              id="property-enquiry"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder={
                service === "buy"
                  ? "Your ideal home, neighbourhood, and timeline…"
                  : service === "sell"
                    ? "Your property and when you’re thinking of moving…"
                    : "Your goals, questions, and timeline…"
              }
              maxLength={5000}
            />
            <button className="button steel" type="submit">
              Let’s talk
            </button>
          </form>
        </div>
        <p className="privacy-note">
          Prefer a direct conversation?{" "}
          <a href={`tel:${profile.phone}`}>{profile.displayPhone}</a>
        </p>
      </section>
      {!landing && <ConnectBanner />}
      {enquiry && (
        <Dialog
          title="Tell Sam about your next move."
          onClose={() => setEnquiry(false)}
        >
          <Exchange
            intent={getIntent(service)}
            leadMessage={message}
            source={landing ? "landing_page" : "website"}
          />
        </Dialog>
      )}
    </>
  );
}
export function Resources() {
  return (
    <>
      <section className="page-intro section-wrap">
        <span className="eyebrow">CALGARY REAL ESTATE</span>
        <h1>
          Local stories and information
          <br />
          for your next move
        </h1>
        <p>
          Browse neighbourhood stories and information about buying, selling,
          and the Calgary market.
        </p>
      </section>
      <section className="resources-content section-wrap">
        <Stories />
        <div className="resource-guides">
          <a href="/buy">
            <span className="eyebrow">BUYING A HOME</span>
            <h3>
              Buyer services and
              <br />
              next steps
            </h3>
            <span className="text-link">Explore buying</span>
          </a>
          <a href="/sell">
            <span className="eyebrow">SELLING A HOME</span>
            <h3>
              Seller services and
              <br />
              next steps
            </h3>
            <span className="text-link">Explore selling</span>
          </a>
          <a href="/contact">
            <span className="eyebrow">CALGARY MARKET</span>
            <h3>
              Questions about
              <br />
              the local market
            </h3>
            <span className="text-link">Ask Sam about the market</span>
          </a>
        </div>
      </section>
      <ConnectBanner />
    </>
  );
}
export function About() {
  return (
    <>
      <section className="about-hero grain">
        <div className="about-portrait">
          <img
            src="/media/sam-portrait.webp"
            alt="Sam Wolves' original supplied portrait"
          />
        </div>
        <div>
          <span className="eyebrow">CALGARY REAL ESTATE</span>
          <h1>
            Sam Wolves
            <br />
            Buying and selling homes
          </h1>
          <p>
            I work with people buying, selling, or exploring real estate in
            Calgary.
          </p>
          <p>
            We can discuss your priorities, your questions, and the next steps
            for your move.
          </p>
          <a className="button porcelain" href="/contact">
            Contact Sam
          </a>
          <span className="meet-signature">Sam Wolves</span>
        </div>
      </section>
      <section className="about-values section-wrap">
        <span className="eyebrow">SERVICES</span>
        <h2>
          Buying and selling
          <br />
          support in Calgary
        </h2>
        <div className="pathways">
          {[
            [
              "Buying a home",
              "Discuss your priorities, search criteria, and timing.",
            ],
            [
              "Selling a home",
              "Discuss your property, questions, and plans for moving.",
            ],
            [
              "Calgary market questions",
              "Get in touch to discuss the local market and your goals.",
            ],
          ].map(([title, text]) => (
            <div className="pathway" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
      <ConnectBanner />
    </>
  );
}
