import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createSamVCard, parseVCard } from "../src/lib/contact";
test("actual supplied JPEG photo is embedded intact in Sam’s portable vCard", () => {
  const photo = readFileSync("public/media/sam-vcard.jpg").toString("base64");
  const card = createSamVCard({ website: "https://example.com" }, photo);
  const unfolded = card.replace(/\r\n /g, "");
  assert.ok(unfolded.includes(`PHOTO;ENCODING=b;TYPE=JPEG:${photo}\r\n`));
  assert.ok(unfolded.includes("URL:https://example.com"));
  assert.equal(parseVCard(card).phone, "+15878895723");
  assert.equal(parseVCard(card).name, "Sam Wolves");
  assert.equal(parseVCard(card).email, "Samuelwall99@outlook.com");
});
