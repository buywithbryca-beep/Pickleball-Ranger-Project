import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { App } from "../src/App";
import { validateConnectionPayload } from "../src/lib/contracts";
import { extractCardIntroduction } from "../src/lib/contact";

const card = () => renderToStaticMarkup(createElement(App, { path: "/card" }));
test("approved digital card media remains byte-identical and the final state is bundled", () => {
  const hash = createHash("sha256").update(readFileSync("public/media/digital-card-animated.mp4")).digest("hex");
  assert.equal(hash, "65da4551ec72df75ba3ac825cb86f6fd879d2a91f33374dd483413eeb2e26e3e");
  const html = card();
  assert.ok(html.includes("/media/digital-card-final.jpg"));
  assert.ok(html.includes("/media/digital-card-animated.mp4"));
  assert.ok(!html.includes("mobile-card-photo"));
  assert.ok(!html.includes("mobile-card-identity"));
  assert.ok(!/<(?:nav|header|footer)\b/.test(html));
});
test("exact four approved footer meanings remain functional without substituted icons", () => {
  const html = card();
  for (const label of ["Listings", "Book a Showing", "Message Me", "Scan My Card", "Save Contact", "My website"]) {
    assert.ok(html.includes(`aria-label="${label}"`), label);
  }
  assert.ok(html.includes('href="sms:+15878895723"'));
  assert.ok(!html.includes('aria-label="KDABRA"'));
  assert.ok(!html.includes('aria-label="Instagram"'));
  assert.ok(!html.includes("mobile-card-apps"));
});
test("approved card retains 9:16 safe-area layout and minimalist exact entry placeholder", () => {
  const css = readFileSync("src/pages/mobile-card.css", "utf8");
  assert.ok(css.includes("aspect-ratio: 9 / 16"));
  assert.ok(css.includes("object-fit: contain"));
  assert.ok(css.includes("safe-area-inset-bottom"));
  assert.ok(!css.includes("mask-image"));
  const html = card();
  assert.ok(html.includes('placeholder="Enter your name and phone number"'));
  assert.ok(html.includes('aria-label="Review contact details"'));
  assert.ok(!html.includes("Enter your name and phone number..."));
});
test("approved card precaches only final static artwork and retains scoped standalone manifest", () => {
  const worker = readFileSync("public/card-sw.js", "utf8");
  assert.ok(worker.includes("/media/digital-card-final.jpg"));
  assert.ok(!worker.includes("/media/digital-card-animated.mp4"));
  assert.ok(!worker.includes('"/connect"'));
  assert.ok(!worker.includes('"/intelligence"'));
  const manifest = JSON.parse(readFileSync("public/card.webmanifest", "utf8"));
  assert.equal(manifest.start_url, "/card");
  assert.equal(manifest.scope, "/card");
  assert.equal(manifest.display, "standalone");
});
test("optional recipient introduction survives validation only with explicit consent", () => {
  const payload = {
    contact: { name: "Michael", phone: "+14035550123" },
    message: "Michael 403 555 0123 — interested in a condo",
    requestSms: true,
    consent: { contactStorage: true, sms: true, capturedAt: "2026-12-07T21:00:00.000Z" },
    source: "digital_card", idempotencyKey: "card-test-12345678",
  };
  assert.equal(validateConnectionPayload(payload).message, payload.message);
  assert.throws(() => validateConnectionPayload({ ...payload, message: "x".repeat(10_001) }));
  assert.throws(() => validateConnectionPayload({ ...payload, consent: { ...payload.consent, sms: false } }));
  assert.throws(() => validateConnectionPayload({ ...payload, consent: { ...payload.consent, contactStorage: false } }));
});

test("card introduction keeps trailing notes out of the name and preserves optional email", () => {
  assert.deepEqual(extractCardIntroduction("Michael +1 403 555 0123 — interested in a condo"), { name: "Michael", phone: "+14035550123" });
  assert.deepEqual(extractCardIntroduction("My name is Michael, my phone is 403 555 0123; mike@example.com; condo"), { name: "Michael", phone: "+14035550123", email: "mike@example.com" });
  assert.equal(extractCardIntroduction("Michael 12345"), null);
  assert.equal(extractCardIntroduction("Michael 403 555 0123 or 587 555 0142"), null);
});

test("approved animation uses its original pace and is not cut off after two seconds", () => {
  const source = readFileSync("src/pages/MobileCard.tsx", "utf8");
  assert.ok(source.includes("video.playbackRate = 1;"));
  assert.ok(source.includes("const ANIMATION_WATCHDOG_MS = 30000;"));
  assert.ok(source.includes("setTimeout(stop, ANIMATION_WATCHDOG_MS)"));
  assert.ok(!source.includes("video.playbackRate = 5"));
  assert.ok(!source.includes("setTimeout(stop, 2500)"));
});

test("SW animation repeats exactly once, then holds the final frame without an infinite loop", () => {
  const source = readFileSync("src/pages/MobileCard.tsx", "utf8");
  assert.ok(source.includes("const ANIMATION_PLAYS = 2;"));
  assert.ok(source.includes("onEnded={completeAnimationPlay}"));
  assert.ok(source.includes("completedPlays.current >= ANIMATION_PLAYS"));
  assert.ok(source.includes("if (!video || finished.current) return;"));
  assert.ok(source.includes("video.currentTime = 0;"));
  const video = card().match(/<video[^>]*>/)?.[0] || "";
  assert.ok(!/\bloop\b/.test(video));
});

test("typewriter repeats for twenty seconds, then stays static and does not restart its budget on focus changes", () => {
  const source = readFileSync("src/pages/MobileCard.tsx", "utf8");
  assert.ok(source.includes("const TYPEWRITER_DURATION_MS = 20000;"));
  assert.ok(source.includes("typewriterStartedAt.current ??= Date.now();"));
  assert.ok(source.includes("if (raw || expanded || preference.matches)"));
  assert.ok(source.includes("if (remaining <= 0)"));
  assert.ok(source.includes("setTimeout(finish, remaining)"));
  assert.ok(source.includes("deleting ? 35 : 65"));
  assert.ok(source.includes("clearTimeout(deadline)"));
});

test("resting typewriter is smaller and wraps without shrinking editable input text", () => {
  const css = readFileSync("src/pages/mobile-card.css", "utf8");
  assert.match(css, /\.approved-card-entry textarea::placeholder \{[^}]*font-size: 10px;/s);
  assert.match(css, /\.approved-card-entry textarea \{[^}]*font-size: 16px;[^}]*white-space: pre-wrap;/s);
  assert.match(css, /\.approved-card-entry\.expanded textarea::placeholder \{[^}]*font-size: 12px;/s);
});
