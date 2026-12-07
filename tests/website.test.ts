import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "../src/App";
import { Layout } from "../src/components/Layout";
import { Home } from "../src/pages/Home";
import { typographyDirections } from "../src/pages/TypographyReview";
import { routes } from "../src/routes";

const renderRoute = (path: string) =>
  renderToStaticMarkup(createElement(App, { path }));
const headingMarkup = (html: string) =>
  [...html.matchAll(/<h[123][^>]*>.*?<\/h[123]>/gs)]
    .map((match) => match[0])
    .join("");

test("public homepage is one page with direct section navigation and no review toolbar", () => {
  const html = renderRoute("/");
  for (const id of [
    "services",
    "buy",
    "sell",
    "invest",
    "sam",
    "resources",
    "rentals",
    "contact",
  ])
    assert.ok(html.includes(`id="${id}"`), id);
  for (const href of [
    "#buy",
    "#sell",
    "#invest",
    "#resources",
    "#sam",
    "#contact",
  ])
    assert.ok(html.includes(`href="${href}"`), href);
  assert.equal((html.match(/<h1/g) || []).length, 1);
  assert.ok(!html.includes('class="typography-review"'));
  assert.ok(html.includes("/media/hero.mp4"));
  assert.ok(html.includes("/media/hero-poster.jpg"));
});

test("public website headings and links have no italic second lines, removed slogan or decorative arrows", () => {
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

test("four live design directions use exact families and distinct hierarchy variables", () => {
  assert.deepEqual(
    typographyDirections.map((item) => item.font),
    ["Inter Tight", "Manrope Light", "Space Grotesk", "Sora"],
  );
  const css = readFileSync("src/website.css", "utf8");
  for (const direction of typographyDirections) {
    const html = renderToStaticMarkup(
      createElement(Layout, {
        path: "/",
        direction: direction.key,
        children: createElement(Home),
      }),
    );
    assert.ok(html.includes(`data-website-direction="${direction.key}"`));
    assert.ok(css.includes(`.direction-${direction.key}`));
  }
  assert.ok(
    css.includes("--heading-weight:300") ||
      css.includes("--heading-weight: 300"),
  );
  assert.ok(
    css.includes(".hero h1>span:last-child") ||
      css.includes(".hero h1 > span:last-child"),
  );
});

test("design review has four accessible direction buttons and is a declared separate route", () => {
  const html = renderRoute("/design/typography");
  assert.equal((html.match(/aria-pressed="(?:true|false)"/g) || []).length, 4);
  assert.equal((html.match(/aria-pressed="true"/g) || []).length, 1);
  assert.ok(
    html.includes("Review controls are not part of the public website."),
  );
  assert.ok(routes.some((route) => route.path === "/design/typography"));
  const manifest = JSON.parse(readFileSync("public/manus-routes.json", "utf8"));
  assert.ok(
    manifest.routes.some(
      (route: { path: string }) => route.path === "/design/typography",
    ),
  );
});

test("font assets and licenses are local and no runtime font CDN is required", () => {
  for (const font of ["inter-tight", "manrope", "space-grotesk", "sora"]) {
    assert.ok(existsSync(`public/fonts/${font}-variable.ttf`));
    assert.match(
      readFileSync(`docs/fonts/OFL-${font}.txt`, "utf8"),
      /SIL OPEN FONT LICENSE/i,
    );
  }
  assert.ok(
    !readFileSync("src/website.css", "utf8").includes("fonts.googleapis.com"),
  );
});

test("card, recipient and intelligence do not inherit website typography or owner-tool links", () => {
  for (const path of ["/card", "/connect", "/intelligence"]) {
    const html = renderRoute(path);
    assert.ok(!html.includes("architectural-site"), path);
    assert.ok(!html.includes("typography-review"), path);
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
