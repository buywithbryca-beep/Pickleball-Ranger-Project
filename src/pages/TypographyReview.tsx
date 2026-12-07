import { useEffect, useState } from "react";
import { Layout, type WebsiteDirection } from "../components/Layout";
import { Home } from "./Home";

export const typographyDirections: {
  key: WebsiteDirection;
  n: string;
  name: string;
  font: string;
  note: string;
}[] = [
  {
    key: "swiss",
    n: "01",
    name: "Swiss Modernist",
    font: "Inter Tight",
    note: "Bold. Compact. Confident.",
  },
  {
    key: "minimal",
    n: "02",
    name: "Architectural Minimalism",
    font: "Manrope Light",
    note: "Light. Spacious. Understated.",
  },
  {
    key: "editorial",
    n: "03",
    name: "Contemporary Editorial",
    font: "Space Grotesk",
    note: "Distinctive. Direct. Modern.",
  },
  {
    key: "executive",
    n: "04",
    name: "Modern Executive",
    font: "Sora",
    note: "Structured. Clean. Professional.",
  },
];

export function TypographyReview() {
  const [direction, setDirection] = useState<WebsiteDirection>("swiss");
  useEffect(() => {
    const read = () => {
      const selected = new URLSearchParams(window.location.search).get(
        "direction",
      );
      const match = typographyDirections.find(
        (item) => item.n === selected || item.key === selected,
      );
      setDirection(match?.key || "swiss");
    };
    read();
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);
  function choose(key: WebsiteDirection, number: string) {
    setDirection(key);
    const url = new URL(window.location.href);
    url.searchParams.set("direction", number);
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
  }
  const current = typographyDirections.find((item) => item.key === direction)!;
  return (
    <>
      <aside
        className="typography-review"
        aria-label="Website typography directions"
      >
        <div className="typography-review-intro">
          <div>
            <span>DESIGN REVIEW / SAM WOLVES</span>
            <h1>
              Four directions.
              <br />
              One Calgary.
            </h1>
          </div>
          <p>
            The same film, content and Midnight Steel palette.
            <br />
            Select a direction to change the live website below.
          </p>
          <a href="/">View public website</a>
        </div>
        <div
          className="typography-options"
          role="group"
          aria-label="Select a typography direction"
        >
          {typographyDirections.map((item) => (
            <button
              key={item.key}
              className={`typography-option direction-${item.key}`}
              aria-pressed={direction === item.key}
              onClick={() => choose(item.key, item.n)}
            >
              <span className="typography-option-top">
                <span>{item.n}</span>
                <span>{item.font}</span>
              </span>
              <strong>{item.name}</strong>
              <span className="typography-option-note">{item.note}</span>
              <span className="typography-option-state">
                {direction === item.key
                  ? "Viewing this direction"
                  : "Preview direction"}
              </span>
            </button>
          ))}
        </div>
        <p className="typography-review-status" aria-live="polite">
          {current.n} / {current.name} — {current.font}. Review controls are not
          part of the public website.
        </p>
      </aside>
      <Layout path="/" direction={direction}>
        <Home />
      </Layout>
    </>
  );
}
