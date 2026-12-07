import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "../src/App";
import { routes } from "../src/routes";

const renderRoute = (path: string) =>
  renderToStaticMarkup(createElement(App, { path }));
const headingMarkup = (html: string) =>
  [...html.matchAll(/<h[123][^>]*>.*?<\/h[123]>/gs)]
    .map((match) => match[0])
    .join("");

test("homepage uses the complete supplied hero, four services, property row and retained Calgary notes", () => {
  const html = renderRoute("/");
  for (const id of [
    "top",
    "services",
    "buy",
    "sell",
    "market",
    "invest",
    "listings",
    "resources",
  ])
    assert.ok(html.includes(`id="${id}"`), id);
  assert.equal((html.match(/class="reference-service"/g) || []).length, 4);
  assert.equal((html.match(/class="reference-property"/g) || []).length, 3);
  assert.equal((html.match(/<h1/g) || []).length, 1);
  assert.ok(html.includes("supplied-hero"));
  assert.ok(html.includes("/media/sam-wolves-hero.mp4"));
  assert.ok(html.includes("/media/sam-wolves-hero-poster.jpg"));
  assert.ok(!html.includes("reference-portrait"));
  assert.ok(!html.includes("/media/sam-card-portrait.webp"));
  assert.ok(html.includes('class="reference-heading-caps">Explore'));
  assert.ok(html.includes('class="reference-heading-script">Properties'));
  assert.ok(html.includes("Buy, Sell or Invest"));
});

test("removed homepage sections 02, 04 and 05 are absent without broken section links", () => {
  const html = renderRoute("/");
  for (const removed of [
    'id="sam"',
    'id="rentals"',
    'id="contact"',
    "02 / YOUR REALTOR",
    "04 / PROPERTY OPPORTUNITIES",
    "05 / CONTACT",
    "meet-section",
    "rental-strip",
    "connect-banner",
  ])
    assert.ok(!html.includes(removed), removed);
  for (const href of ["#sam", "#rentals", "#contact"])
    assert.ok(!html.includes(`href="${href}"`), href);
  assert.ok(html.includes('href="/about"'));
  assert.ok(html.includes("Book a Consultation"));
  assert.ok(html.includes('href="/connect"'));
});

test("public website has no italic second headlines, rejected copy or decorative link arrows", () => {
  for (const path of [
    "/",
    "/buy",
    "/sell",
    "/invest",
    "/resources",
    "/about",
    "/short-term-rentals",
    "/landing/buy",
  ]) {
    const html = renderRoute(path);
    assert.ok(!html.includes("A REAL PERSON. A PERSONAL APPROACH."), path);
    assert.ok(!/<em\b/.test(headingMarkup(html)), path);
    assert.ok(!/lucide-arrow-(?:up-right|down|right)/.test(html), path);
  }
});

test("historical typography route resolves to current supplied design, without review controls or internal notes", () => {
  const html = renderRoute("/design/typography");
  assert.ok(html.includes("reference-website"));
  assert.ok(!html.includes("typography-options"));
  assert.ok(!html.includes("DESIGN REVIEW"));
  assert.ok(!html.includes("Review controls"));
  assert.ok(routes.some((route) => route.path === "/design/typography"));
  const homepage = renderRoute("/");
  assert.ok(
    !/demo|placeholder|integration|backend|not connected|illustrative/i.test(
      homepage,
    ),
  );
  assert.ok(!/\$[0-9]|MLS|FOR SALE|AVAILABLE NOW/i.test(homepage));
});

test("all reference font and representative property image assets are local", () => {
  for (const file of ["gfs-didot.otf", "lato-regular.ttf"])
    assert.ok(existsSync(`public/fonts/${file}`));
  for (const image of [
    "property-detached.jpg",
    "property-interior.jpg",
    "property-city.jpg",
  ])
    assert.ok(existsSync(`public/media/${image}`));
  const css = readFileSync("src/reference-website.css", "utf8");
  assert.ok(!css.includes("fonts.googleapis.com"));
  assert.ok(css.includes(".reference-website"));
  assert.ok(css.includes("repeat(4"));
});

test("card, recipient and intelligence remain isolated and private tools are absent from public navigation", () => {
  for (const path of ["/card", "/connect", "/intelligence"]) {
    const html = renderRoute(path);
    assert.ok(!html.includes("reference-website"), path);
    assert.ok(!html.includes("reference-header"), path);
  }
  const homepage = renderRoute("/");
  assert.ok(!homepage.includes('href="/card"'));
  assert.ok(!homepage.includes('href="/workspace"'));
  const recipient = renderRoute("/connect");
  assert.ok(!recipient.includes('href="/intelligence"'));
  assert.ok(!recipient.includes('href="/card"'));
  const card = renderRoute("/card");
  assert.ok(card.includes("Sam Wolves digital business card"));
  assert.ok(card.includes("Samuelwall99@outlook.com"));
  assert.ok(card.includes("+1 (587) 889-5723"));
});

test("supplied hero is uncropped with semantic desktop hotspots and readable mobile controls", () => {
  const html = renderRoute("/");
  const css = readFileSync("src/reference-website.css", "utf8");
  assert.ok(html.includes('aria-label="View Listings"'));
  assert.ok(html.includes('aria-label="Main navigation"'));
  assert.ok(html.includes('aria-label="Mobile navigation"'));
  assert.ok(html.includes("supplied-hero-mobile-actions"));
  assert.ok(!html.includes("reference-header"));
  assert.ok(!html.includes("sam-website-cutout.png"));
  assert.ok(css.includes("aspect-ratio: 16 / 9"));
  assert.ok(css.includes("object-fit: contain"));
  assert.ok(css.includes("prefers-reduced-motion"));
});

test("dark property search and Around Calgary use the requested reference-inspired script pairing", () => {
  const html = renderRoute("/");
  assert.ok(html.includes("Get to know the city"));
  assert.ok(html.includes('class="reference-heading-script">with me'));
  const css = readFileSync("src/reference-website.css", "utf8");
  assert.match(css, /\.reference-listings \{[^}]*background: #203441;/s);
  assert.ok(css.includes('font-family: "Reference Script"'));
  assert.ok(css.includes('font-family: "Reference Manrope"'));
  assert.ok(!css.includes("fonts.googleapis.com"));
  for (const asset of [
    "public/fonts/allison-regular.ttf",
    "public/fonts/manrope-variable.ttf",
    "docs/fonts/Allison-OFL.txt",
    "public/media/sam-wolves-hero.mp4",
    "public/media/sam-wolves-hero-poster.jpg",
  ])
    assert.ok(existsSync(asset), asset);
});

test("card Listings opens the landing-page top with a muted inline autoplay hero", () => {
  const card = renderRoute("/card");
  const listings = card.match(/<a[^>]*aria-label="Listings"[^>]*>/)?.[0] || "";
  assert.ok(listings.includes('href="/"'));
  assert.ok(!listings.includes("#listings"));
  const home = renderRoute("/");
  const hero = home.match(/<video[^>]*class="supplied-hero-video"[^>]*>/)?.[0] || "";
  assert.match(hero, /autoplay/i);
  assert.match(hero, /muted/i);
  assert.match(hero, /playsinline/i);
});
