import { useState } from "react";
import { ArrowRight, ArrowUpRight, Check, MapPin } from "lucide-react";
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
            <em>{copy.title.split("\n")[1]}</em>
          </h1>
          <p>{copy.description}</p>
          <button className="button porcelain" onClick={() => setEnquiry(true)}>
            {copy.cta} <ArrowUpRight size={17} />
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
        <span className="eyebrow">PERSONAL GUIDANCE. A CLEARER PATH.</span>
        <h2>
          A thoughtful approach
          <br />
          <em>to what comes next.</em>
        </h2>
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
            <span className="eyebrow">LET’S START WITH YOU</span>
            <h3>What do you have in mind?</h3>
            <p>No pressure. Just a real conversation.</p>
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
              Let’s talk <ArrowRight size={16} />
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
        <span className="eyebrow">THE LOCAL PERSPECTIVE</span>
        <h1>
          Know the city.
          <br />
          <em>Make your own story.</em>
        </h1>
        <p>
          Neighbourhood notes, everyday discoveries, and a little guidance for
          whatever comes next.
        </p>
      </section>
      <section className="resources-content section-wrap">
        <Stories />
        <div className="resource-guides">
          <a href="/buy">
            <span className="eyebrow">THE BUYER’S PERSPECTIVE</span>
            <h3>
              Before you find the home,
              <br />
              find your priorities.
            </h3>
            <span className="text-link">
              Explore buying <ArrowUpRight size={17} />
            </span>
          </a>
          <a href="/sell">
            <span className="eyebrow">THE SELLER’S PERSPECTIVE</span>
            <h3>
              A considered move
              <br />
              starts with a clear plan.
            </h3>
            <span className="text-link">
              Explore selling <ArrowUpRight size={17} />
            </span>
          </a>
          <a href="/contact">
            <span className="eyebrow">THE MARKET CONVERSATION</span>
            <h3>
              Curious about your
              <br />
              corner of Calgary?
            </h3>
            <span className="text-link">
              Ask Sam about the market <ArrowUpRight size={17} />
            </span>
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
          <span className="eyebrow">MEET YOUR CALGARY CONNECTION</span>
          <h1>
            I’m Sam.
            <br />
            <em>Let’s make it personal.</em>
          </h1>
          <p>
            A home is part of your story. I believe finding the right one starts
            with getting to know the person behind the move.
          </p>
          <p>
            Real conversations. Local perspective. A clear next step. That’s how
            I approach real estate, and how I’d like to work with you.
          </p>
          <a className="button porcelain" href="/contact">
            Let’s connect <ArrowUpRight size={17} />
          </a>
          <span className="meet-signature">Sam Wolves</span>
        </div>
      </section>
      <section className="about-values section-wrap">
        <span className="eyebrow">WHAT MATTERS</span>
        <h2>
          Less pressure.
          <br />
          <em>More perspective.</em>
        </h2>
        <div className="pathways">
          {[
            [
              "Personal from the start",
              "Your priorities come before the property search.",
            ],
            [
              "Clear, honest conversations",
              "The right questions. Understandable answers.",
            ],
            [
              "A connection beyond the keys",
              "Someone you can reach, whenever the next chapter calls.",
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
