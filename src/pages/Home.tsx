import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Play,
  Pause,
  MapPin,
  Compass,
  KeyRound,
  TrendingUp,
} from "lucide-react";
import { ConnectBanner } from "../components/Layout";
import { settings, safeExternalUrl } from "../config";
import { Dialog } from "../components/Dialog";
export const stories = [
  {
    image: "/media/thumb-1.webp",
    category: "NEIGHBOURHOODS",
    title: "The Calgary you haven’t met yet.",
    text: "A closer look at the places that make this city feel like home.",
  },
  {
    image: "/media/thumb-2.webp",
    category: "LIFE & REAL ESTATE",
    title: "Build a life. Not just a portfolio.",
    text: "Making room for your goals, in real estate and beyond.",
  },
  {
    image: "/media/thumb-3.webp",
    category: "THE LOCAL EDIT",
    title: "Good food. Great company. Calgary.",
    text: "Exploring the city, one local favourite at a time.",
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
            <h3>
              {item.title} <ArrowUpRight size={18} />
            </h3>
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
              Watch on Sam’s channel <ArrowUpRight size={18} />
            </a>
          ) : (
            <>
              <p className="notice">The full video isn’t available here yet.</p>
              <a className="text-link" href="/contact">
                Ask Sam about Calgary <ArrowRight size={16} />
              </a>
            </>
          )}
        </Dialog>
      )}
    </>
  );
}
export function Home() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  return (
    <>
      <section className="hero">
        <video
          ref={video}
          className="hero-video"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          poster="/media/hero-poster.jpg"
        >
          <source src="/media/hero.mp4" type="video/mp4" />
        </video>
        <div className="hero-shade" />
        <div className="hero-content">
          <span className="eyebrow">
            <span className="fine-line" /> CALGARY, ALBERTA
          </span>
          <h1>
            Real estate.
            <br />
            <em>More personal.</em>
          </h1>
          <p>
            A city full of possibility. A home that feels like you.
            <br />
            Let’s find your next chapter, together.
          </p>
          <div className="hero-actions">
            <a className="button porcelain" href="/buy">
              Find your next home <ArrowUpRight size={18} />
            </a>
            <a className="hero-text-link" href="/about">
              Meet Sam <ArrowRight size={16} />
            </a>
          </div>
        </div>
        <div className="hero-bottom">
          <a href="#next-chapter">
            A NEW PERSPECTIVE <ArrowDown size={16} />
          </a>
          <span>
            <MapPin size={15} /> Rooted in Calgary. Focused on you.
          </span>
          <button
            onClick={() => {
              if (paused) void video.current?.play();
              else video.current?.pause();
              setPaused(!paused);
            }}
            aria-label={
              paused ? "Play background video" : "Pause background video"
            }
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
        <div className="hero-caption">YOUR CITY. YOUR STORY.</div>
      </section>
      <section id="next-chapter" className="chapter section-wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">WHERE DO YOU WANT TO GO?</span>
            <h2>
              Your next chapter
              <br />
              <em>starts here.</em>
            </h2>
          </div>
          <p>
            Whether you’re putting down roots, making a move,
            <br className="desktop-only" /> or seeing the bigger picture, I’m
            here to help.
          </p>
        </div>
        <div className="pathways">
          {[
            {
              n: "01",
              title: "Buy a home",
              desc: "Find your place in a city of possibilities.",
              link: "/buy",
              Icon: KeyRound,
            },
            {
              n: "02",
              title: "Sell your home",
              desc: "Make your next move with intention.",
              link: "/sell",
              Icon: Compass,
            },
            {
              n: "03",
              title: "Invest with clarity",
              desc: "See the potential. Understand the possibilities.",
              link: "/invest",
              Icon: TrendingUp,
            },
          ].map(({ n, title, desc, link, Icon }) => (
            <a href={link} className="pathway" key={n}>
              <div className="pathway-top">
                <span>{n}</span>
                <Icon size={24} strokeWidth={1.1} />
              </div>
              <h3>{title}</h3>
              <p>{desc}</p>
              <span className="pathway-link">
                EXPLORE <ArrowUpRight size={18} />
              </span>
            </a>
          ))}
        </div>
      </section>
      <section className="meet-section grain">
        <div className="meet-portrait">
          <img
            src="/media/sam-portrait.webp"
            alt="Sam Wolves, photographed in a black suit"
            loading="lazy"
          />
          <span className="portrait-caption">SAM WOLVES · REALTOR</span>
        </div>
        <div className="meet-copy">
          <span className="eyebrow">A REAL PERSON. A PERSONAL APPROACH.</span>
          <h2>
            More than an agent.
            <br />
            <em>Your Calgary connection.</em>
          </h2>
          <p>
            Real estate is personal. It’s where life happens, where goals take
            shape, and where the next chapter begins.
          </p>
          <p>
            I’m Sam. I believe in real conversations, clear direction, and
            getting to know what matters to you—before we talk about what’s on
            the market.
          </p>
          <a className="button outline-light" href="/about">
            Get to know Sam <ArrowUpRight size={18} />
          </a>
          <div className="meet-signature">Sam Wolves</div>
        </div>
      </section>
      <section className="local-section section-wrap">
        <div className="section-heading">
          <div>
            <span className="eyebrow">BEYOND THE LISTINGS</span>
            <h2>
              A little more local.
              <br />
              <em>A lot more Calgary.</em>
            </h2>
          </div>
          <a className="text-link" href="/resources">
            Explore the local edit <ArrowUpRight size={18} />
          </a>
        </div>
        <Stories />
      </section>
      <section className="rental-strip section-wrap">
        <span className="eyebrow">A DIFFERENT KIND OF OPPORTUNITY</span>
        <h3>
          Thinking short-term rentals?
          <br />
          <em>Let’s look at the bigger picture.</em>
        </h3>
        <a className="text-link" href="/short-term-rentals">
          Explore the possibilities <ArrowUpRight size={18} />
        </a>
      </section>
      <ConnectBanner />
    </>
  );
}
