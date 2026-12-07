import { useState } from "react";
import {
  Play,
  House,
  Tag,
  ChartNoAxesCombined,
  UsersRound,
} from "lucide-react";
import { settings, safeExternalUrl, profile } from "../config";
import { Dialog } from "../components/Dialog";
import { WebsiteEnquiry } from "../components/WebsiteEnquiry";
import { SocialLinks } from "../components/Layout";
import { SuppliedHero } from "../components/SuppliedHero";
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

const serviceLinks = [
  {
    id: "buy",
    title: "Buy a Home",
    text: "Find the right property for your lifestyle.",
    Icon: House,
    intent: "buy" as const,
  },
  {
    id: "sell",
    title: "Sell Your Home",
    text: "Prepare your property with a clear selling plan.",
    Icon: Tag,
    intent: "sell" as const,
  },
  {
    id: "market",
    title: "Market Insights",
    text: "Discuss Calgary neighbourhoods and market trends.",
    Icon: ChartNoAxesCombined,
    intent: "general" as const,
  },
  {
    id: "invest",
    title: "Invest in Real Estate",
    text: "Explore properties that fit your investment plans.",
    Icon: UsersRound,
    intent: "invest" as const,
  },
];
const propertySearches = [
  {
    image: "/media/property-detached.jpg",
    title: "Detached homes",
    alt: "Contemporary detached home exterior",
    message: "I would like to explore detached home listings in Calgary.",
  },
  {
    image: "/media/property-interior.jpg",
    title: "Townhomes & family living",
    alt: "Bright contemporary residential interior",
    message:
      "I would like to explore townhome and family home listings in Calgary.",
  },
  {
    image: "/media/property-city.jpg",
    title: "City condos",
    alt: "Apartment living and a city outlook",
    message: "I would like to explore condo listings in Calgary.",
  },
];

type Enquiry = {
  title: string;
  intent: LeadPayload["intent"];
  message?: string;
};

export function ReferenceWebsite() {
  return (
    <div className="reference-website">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="reference-masthead" id="top">
        <main id="main">
          <Home />
        </main>
      </div>
      <footer className="reference-footer">
        <span>© {new Date().getFullYear()} Sam Wolves · REALTOR®</span>
        <a href={`tel:${profile.phone}`}>{profile.displayPhone}</a>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <a href="/connect">Save Contact</a>
        <SocialLinks />
      </footer>
    </div>
  );
}

export function Home() {
  const [enquiry, setEnquiry] = useState<Enquiry | null>(null);
  const consult = () =>
    setEnquiry({ title: "Arrange a consultation", intent: "general" });
  return (
    <>
      <SuppliedHero onConsult={consult} />
      <section
        className="reference-services"
        id="services"
        aria-label="Real estate services"
      >
        {serviceLinks.map(({ id, title, text, Icon, intent }) => (
          <button
            key={id}
            id={id}
            className="reference-service"
            onClick={() =>
              setEnquiry({
                title:
                  title === "Market Insights"
                    ? "Ask about the Calgary market"
                    : title,
                intent,
              })
            }
          >
            <Icon size={47} strokeWidth={1.25} />
            <h2>{title}</h2>
            <p>{text}</p>
          </button>
        ))}
      </section>
      <section
        className="reference-listings"
        id="listings"
        aria-labelledby="listings-heading"
      >
        <div className="reference-listings-heading">
          <h2 id="listings-heading">
            <span className="reference-heading-caps">Explore</span>{" "}
            <span className="reference-heading-script">Properties</span>
          </h2>
          <p>
            Request a selection
            <br />
            tailored to your search.
          </p>
          <button
            onClick={() =>
              setEnquiry({ title: "Request property listings", intent: "buy" })
            }
          >
            Request Listings
          </button>
        </div>
        <div className="reference-property-grid">
          {propertySearches.map((property) => (
            <button
              className="reference-property"
              key={property.title}
              onClick={() =>
                setEnquiry({
                  title: `Explore ${property.title.toLowerCase()}`,
                  intent: "buy",
                  message: property.message,
                })
              }
            >
              <img src={property.image} alt={property.alt} loading="lazy" />
              <span>{property.title}</span>
            </button>
          ))}
        </div>
      </section>
      <section
        className="reference-notes"
        id="resources"
        aria-labelledby="notes-heading"
      >
        <div className="reference-notes-heading">
          <div>
            <span className="reference-eyebrow">AROUND CALGARY</span>
            <h2 id="notes-heading">
              <span className="reference-heading-caps">
                Get to know the city
              </span>{" "}
              <span className="reference-heading-script">with me</span>
            </h2>
          </div>
          <a href="/resources">Explore Calgary notes</a>
        </div>
        <Stories />
      </section>
      {enquiry && (
        <WebsiteEnquiry
          title={enquiry.title}
          intent={enquiry.intent}
          message={enquiry.message}
          onClose={() => setEnquiry(null)}
        />
      )}
    </>
  );
}
