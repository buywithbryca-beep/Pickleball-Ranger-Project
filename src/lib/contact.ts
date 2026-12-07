import {
  findPhoneNumbersInText,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js/max";

export interface ContactDraft {
  name: string;
  /** A validated E.164 number, e.g. +15875550142. */
  phone: string;
  email?: string;
}

export class ContactParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContactParseError";
  }
}

/** Returns E.164, or null for missing/invalid numbers. No network calls. */
export function normalizePhone(
  value: string,
  defaultCountry: CountryCode = "CA",
): string | null {
  if (typeof value !== "string" || value.length > 120) return null;
  try {
    const phone = parsePhoneNumberFromString(
      value.trim().replace(/^tel:/i, ""),
      { defaultCountry, extract: false },
    );
    // Extensions cannot be represented faithfully in ContactDraft.phone.
    return phone?.isValid() && !phone.ext ? phone.number : null;
  } catch {
    return null;
  }
}

export function isValidEmail(value: string): boolean {
  return (
    typeof value === "string" &&
    value.length <= 254 &&
    /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value)
  );
}

/** Best-effort extraction for an editable review; never submits or persists PII. */
export function extractContact(
  text: string,
  defaultCountry: CountryCode = "CA",
): ContactDraft | null {
  if (typeof text !== "string" || text.length > 20_000) return null;
  const matches = findPhoneNumbersInText(text, { defaultCountry });
  if (matches.length !== 1) return null; // Ambiguous contacts must be entered manually.
  const match = matches[0];
  const phone = normalizePhone(
    text.slice(match.startsAt, match.endsAt),
    defaultCountry,
  );
  if (!phone) return null;
  const email = text.match(/[^\s<>;,]+@[^\s<>;,]+\.[^\s<>;,]+/)?.[0];
  let remainder = `${text.slice(0, match.startsAt)} ${text.slice(match.endsAt)}`;
  if (email) remainder = remainder.replace(email, " ");
  const introduced = remainder.match(
    /(?:my name is|i am|i'm|name\s*:)\s+(.+?)(?=\s+(?:and\s+)?(?:my\s+)?(?:phone|number|mobile|cell|email)\b|[,;\n]|$)/i,
  );
  let name = introduced?.[1] ?? remainder;
  name = name
    .replace(
      /\b(?:and\s+)?(?:my\s+)?(?:phone(?: number)?|number|mobile|cell|email)\s*(?:is|:)?\s*/gi,
      " ",
    )
    .replace(/^[\s,:;–—-]+|[\s,:;–—.!-]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!name || name.length > 200 || !/[\p{L}]/u.test(name)) return null;
  return { name, phone, ...(email && isValidEmail(email) ? { email } : {}) };
}

/** Card introductions may contain notes after the number; keep those in message, not name. */
export function extractCardIntroduction(text: string): ContactDraft | null {
  if (typeof text !== "string" || text.length > 20_000) return null;
  const matches = findPhoneNumbersInText(text, { defaultCountry: "CA" });
  if (matches.length !== 1) return null;
  const complete = extractContact(text);
  const leading = extractContact(text.slice(0, matches[0].endsAt));
  if (!leading) return complete; // Phone-first introductions remain editable best effort.
  return { ...leading, ...(complete?.email ? { email: complete.email } : {}) };
}

function unescapeVCard(value: string): string {
  return value.replace(/\\([nN,;\\])/g, (_, escaped: string) =>
    /n/i.test(escaped) ? "\n" : escaped,
  );
}

function splitEscaped(value: string, delimiter: string): string[] {
  const parts: string[] = [];
  let current = "";
  let escaped = false;
  for (const char of value) {
    if (!escaped && char === delimiter) {
      parts.push(current);
      current = "";
      continue;
    }
    current += char;
    if (char === "\\" && !escaped) escaped = true;
    else escaped = false;
  }
  parts.push(current);
  return parts;
}

function propertySeparator(line: string): number {
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === '"') quoted = !quoted;
    if (line[i] === ":" && !quoted) return i;
  }
  return -1;
}

/**
 * Import one vCard 3.0/4.0. Unfolds continuation lines, understands grouped
 * properties, FN/N, preferred TEL/EMAIL and tel: URIs. PHOTO is not retained.
 * Throws ContactParseError for malformed/ambiguous cards or invalid contacts.
 */
export function parseVCard(
  text: string,
  defaultCountry: CountryCode = "CA",
): ContactDraft {
  if (typeof text !== "string" || text.length > 12_000_000)
    throw new ContactParseError("The vCard is missing or too large.");
  const lines = text
    .replace(/^\uFEFF/, "")
    .replace(/\r\n|\r/g, "\n")
    .replace(/\n[ \t]/g, "")
    .split("\n")
    .filter((line) => line.trim());
  if (
    lines[0]?.trim().toUpperCase() !== "BEGIN:VCARD" ||
    lines.at(-1)?.trim().toUpperCase() !== "END:VCARD"
  ) {
    throw new ContactParseError(
      "A vCard must contain BEGIN:VCARD and END:VCARD.",
    );
  }
  if (
    lines.filter((line) => /^BEGIN:VCARD$/i.test(line.trim())).length !== 1 ||
    lines.filter((line) => /^END:VCARD$/i.test(line.trim())).length !== 1
  ) {
    throw new ContactParseError("Import one vCard at a time.");
  }
  let version = "";
  let formattedName = "";
  let structuredName = "";
  const phones: { value: string; rank: number }[] = [];
  const emails: { value: string; rank: number }[] = [];
  for (const line of lines.slice(1, -1)) {
    const separator = propertySeparator(line);
    if (separator < 1)
      throw new ContactParseError("The vCard contains a malformed property.");
    const descriptor = line.slice(0, separator);
    const [rawKey, ...parameters] = descriptor.split(";");
    const key = rawKey.split(".").at(-1)?.toUpperCase();
    const value = line.slice(separator + 1);
    const parametersText = parameters.join(";");
    const preference = parametersText.match(/(?:^|;)PREF=(\d+)/i);
    const rank = preference
      ? Number(preference[1])
      : /(?:^|[;,=])PREF(?:[;,]|$)/i.test(parametersText)
        ? 1
        : 100;
    if (key === "VERSION") version = value.trim();
    if (key === "FN" && !formattedName)
      formattedName = unescapeVCard(value).trim();
    if (key === "N" && !structuredName) {
      const [
        family = "",
        given = "",
        additional = "",
        prefix = "",
        suffix = "",
      ] = splitEscaped(value, ";").map(unescapeVCard);
      structuredName = [prefix, given, additional, family, suffix]
        .filter(Boolean)
        .join(" ")
        .trim();
    }
    if (key === "TEL") {
      let decoded = value;
      try {
        decoded = decodeURIComponent(value);
      } catch {
        /* Invalid URI will fail phone validation. */
      }
      const phone = normalizePhone(unescapeVCard(decoded), defaultCountry);
      if (phone) phones.push({ value: phone, rank });
    }
    if (key === "EMAIL") {
      const email = unescapeVCard(value.replace(/^mailto:/i, "")).trim();
      if (isValidEmail(email)) emails.push({ value: email, rank });
    }
  }
  if (version !== "3.0" && version !== "4.0")
    throw new ContactParseError("Only vCard 3.0 and 4.0 are supported.");
  const name = formattedName || structuredName;
  const phone = phones.sort((a, b) => a.rank - b.rank)[0]?.value;
  const email = emails.sort((a, b) => a.rank - b.rank)[0]?.value;
  if (!name || name.length > 200 || !phone)
    throw new ContactParseError(
      "The vCard needs a name and a valid phone number.",
    );
  return { name, phone, ...(email ? { email } : {}) };
}

export interface VCardProfile {
  name?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  email?: string;
  website?: string;
  url?: string;
  organization?: string;
  title?: string;
}

export const SAM_PROFILE: Readonly<VCardProfile> = Object.freeze({
  name: "Sam Wolves",
  firstName: "Sam",
  lastName: "Wolves",
  phone: "+15878895723",
  email: "Samuelwall99@outlook.com",
});

function escapeVCard(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/** RFC folding: every physical line is at most 75 UTF-8 octets, including continuation whitespace. */
export function foldVCardLine(line: string): string {
  const encoder = new TextEncoder();
  let current = "";
  let bytes = 0;
  const physical: string[] = [];
  for (const char of line) {
    const size = encoder.encode(char).length;
    if (bytes + size > 75) {
      physical.push(current);
      current = " ";
      bytes = 1;
    }
    current += char;
    bytes += size;
  }
  physical.push(current);
  return physical.join("\r\n");
}

/** Create a vCard 3.0 string. photoBase64 is raw JPEG base64 or a data:image/jpeg;base64 URL. */
export function createVCard(
  profile: VCardProfile,
  photoBase64?: string,
): string {
  const name =
    profile.fullName?.trim() ||
    profile.name?.trim() ||
    [profile.firstName, profile.lastName].filter(Boolean).join(" ").trim();
  const phone = normalizePhone(profile.phone ?? "");
  if (!name || name.length > 200 || !phone)
    throw new ContactParseError(
      "Export requires a name and valid phone number.",
    );
  if (profile.email && !isValidEmail(profile.email))
    throw new ContactParseError("Export requires a valid email address.");
  const lines = ["BEGIN:VCARD", "VERSION:3.0", `FN:${escapeVCard(name)}`];
  if (profile.firstName || profile.lastName)
    lines.push(
      `N:${escapeVCard(profile.lastName ?? "")};${escapeVCard(profile.firstName ?? "")};;;`,
    );
  else lines.push(`N:;${escapeVCard(name)};;;`);
  lines.push(`TEL;TYPE=CELL:${phone}`);
  if (profile.email)
    lines.push(`EMAIL;TYPE=INTERNET:${escapeVCard(profile.email)}`);
  if (profile.organization)
    lines.push(`ORG:${escapeVCard(profile.organization)}`);
  if (profile.title) lines.push(`TITLE:${escapeVCard(profile.title)}`);
  const website = profile.website || profile.url;
  if (website) {
    let url: URL;
    try {
      url = new URL(website);
    } catch {
      throw new ContactParseError(
        "The website must be an absolute HTTP(S) URL.",
      );
    }
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      /[\r\n]/.test(website)
    )
      throw new ContactParseError(
        "The website must be an absolute HTTP(S) URL.",
      );
    lines.push(`URL:${escapeVCard(website)}`);
  }
  if (photoBase64) {
    if (
      /^data:/i.test(photoBase64) &&
      !/^data:image\/jpe?g;base64,/i.test(photoBase64)
    )
      throw new ContactParseError("The vCard photo must be JPEG.");
    const base64 = photoBase64
      .replace(/^data:image\/jpe?g;base64,/i, "")
      .replace(/\s/g, "");
    if (
      base64.length > 10_000_000 ||
      !/^\/9j\/[A-Za-z0-9+/]*={0,2}$/.test(base64) ||
      base64.length % 4 !== 0
    )
      throw new ContactParseError("The vCard photo must be valid JPEG base64.");
    lines.push(`PHOTO;ENCODING=b;TYPE=JPEG:${base64}`);
  }
  lines.push("END:VCARD");
  return `${lines.map(foldVCardLine).join("\r\n")}\r\n`;
}

/** Sam defaults are merged with an optional profile; pass an approved public website explicitly. */
export function createSamVCard(
  profile: VCardProfile = {},
  photoBase64?: string,
): string {
  return createVCard({ ...SAM_PROFILE, ...profile }, photoBase64);
}

export function vCardFilename(name = "Sam Wolves"): string {
  const safe = name
    .normalize("NFKC")
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, "")
    .replace(/\s+/g, "-")
    .replace(/^[.\s-]+|[.\s-]+$/g, "")
    .slice(0, 100);
  const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(safe);
  return `${safe && !reserved ? safe : "contact"}.vcf`;
}

/** Preserve the supplied example verbatim and append the approved public contact URL. */
export function buildIntroductoryMessage(
  exactExample: string,
  publicContactUrl: string,
): string {
  if (!exactExample.trim())
    throw new ContactParseError(
      "Supply the exact approved introductory example.",
    );
  let url: URL;
  try {
    url = new URL(publicContactUrl);
  } catch {
    throw new ContactParseError("Supply an absolute public contact URL.");
  }
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    /[\r\n]/.test(publicContactUrl)
  )
    throw new ContactParseError("Supply an absolute public contact URL.");
  return exactExample.includes(publicContactUrl)
    ? exactExample
    : `${exactExample}\n\n${publicContactUrl}`;
}
