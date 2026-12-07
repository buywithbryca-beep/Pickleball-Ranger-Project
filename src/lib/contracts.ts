import { isValidEmail, normalizePhone, type ContactDraft } from "./contact";
export type { ContactDraft } from "./contact";

export const CONNECTION_STORAGE_STATES = [
  "not_connected",
  "queued",
  "stored",
  "failed",
] as const;
export const SMS_STATES = [
  "not_connected",
  "not_requested",
  "queued",
  "sent",
  "delivered",
  "failed",
] as const;
export type ConnectionStorageState = (typeof CONNECTION_STORAGE_STATES)[number];
export type SmsState = (typeof SMS_STATES)[number];
export const CONNECTION_SOURCES = [
  "digital_card",
  "contact_page",
  "website",
  "workspace",
  "landing_page",
  "business_card",
  "vcard_import",
  "manual",
] as const;
export type ConnectionSource = (typeof CONNECTION_SOURCES)[number];

export interface Attribution {
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmTerm?: string;
  utmContent?: string;
  referrer?: string;
  landingPage?: string;
  campaignId?: string;
}

export interface ConnectionConsent {
  /** Must be explicitly true before sending contact PII to the future server. */
  contactStorage: boolean;
  /** Explicit opt-in, separate from permission to store the contact. */
  sms: boolean;
  capturedAt: string;
  disclosure?: string;
  privacyPolicyVersion?: string;
}

export interface ConnectionPayload {
  contact: ContactDraft;
  /** Optional recipient-provided introduction/notes, confirmed before submission. */
  message?: string;
  requestSms: boolean;
  consent: ConnectionConsent;
  source: ConnectionSource;
  attribution?: Attribution;
  /** Caller-generated UUID or stable key, reused when retrying the same submission. */
  idempotencyKey: string;
}

/** Storage and SMS are intentionally independent: stored does not mean sent. */
export interface ConnectionResult {
  id?: string;
  storageStatus: ConnectionStorageState;
  smsStatus: SmsState;
  message?: string;
  updatedAt?: string;
}

export const CONTACT_STATES = ["new", "active", "archived"] as const;
export type ContactState = (typeof CONTACT_STATES)[number];
export interface ContactRecord extends ContactDraft {
  id: string;
  createdAt: string;
  updatedAt?: string;
  status?: ContactState;
  source?: ConnectionSource;
  attribution?: Attribution;
  notes?: string;
}

export const FOLLOWUP_STATES = [
  "draft",
  "scheduled",
  "completed",
  "cancelled",
] as const;
export type FollowupState = (typeof FOLLOWUP_STATES)[number];
export interface FollowupDraft {
  contactId: string;
  title: string;
  dueAt: string;
  notes?: string;
  channel?: "call" | "sms" | "email" | "meeting" | "other";
  status?: FollowupState;
}
export interface FollowupRecord extends FollowupDraft {
  id: string;
  createdAt: string;
  updatedAt?: string;
}

export const WALKTHROUGH_STATES = [
  "draft",
  "scheduled",
  "in_progress",
  "completed",
  "cancelled",
] as const;
export type WalkthroughState = (typeof WALKTHROUGH_STATES)[number];
export interface WalkthroughDraft {
  title: string;
  propertyAddress: string;
  contactId?: string;
  scheduledAt?: string;
  notes?: string;
  status?: WalkthroughState;
}
export interface WalkthroughRecord extends WalkthroughDraft {
  id: string;
  createdAt: string;
  updatedAt?: string;
}

/** Public website lead boundary; no CRM engine is included. */
export interface LeadPayload extends ConnectionPayload {
  intent: "buy" | "sell" | "invest" | "short_term_rental" | "general";
  message?: string;
}
export interface LeadResult {
  id: string;
  status: "queued" | "stored" | "failed";
}
export interface SessionRecord {
  user: { id: string; email?: string; name?: string };
  permissions: string[];
}
export interface CardExtractionPayload {
  /** Image Blob/File; never a base64 image in localStorage. */
  image: Blob;
}
export interface CardExtractionResult {
  contact: ContactDraft;
  confidence?: number;
  warnings?: string[];
}
export interface Page<T> {
  items: T[];
  nextCursor?: string | null;
}
export interface ListOptions {
  limit?: number;
  cursor?: string;
}

export class ContractValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContractValidationError";
  }
}

export function objectValue(
  value: unknown,
  label = "Payload",
): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new ContractValidationError(`${label} must be an object.`);
  return value as Record<string, unknown>;
}
export function stringValue(
  value: unknown,
  label: string,
  max = 500,
  allowEmpty = false,
): string {
  if (
    typeof value !== "string" ||
    (!allowEmpty && !value.trim()) ||
    value.length > max ||
    /\u0000/.test(value)
  )
    throw new ContractValidationError(
      `${label} must be a ${allowEmpty ? "" : "non-empty "}string of at most ${max} characters.`,
    );
  return value;
}
export function enumValue<const T extends readonly string[]>(
  value: unknown,
  allowed: T,
  label: string,
): T[number] {
  if (typeof value !== "string" || !allowed.includes(value))
    throw new ContractValidationError(
      `${label} is not a supported status or value.`,
    );
  return value as T[number];
}
export function dateValue(value: unknown, label: string): string {
  const result = stringValue(value, label, 64);
  const match = result.match(
    /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d):(\d\d)(?:\.\d+)?(?:Z|[+-]\d\d:\d\d)$/,
  );
  if (!match || !Number.isFinite(Date.parse(result)))
    throw new ContractValidationError(
      `${label} must be an ISO timestamp with a timezone.`,
    );
  const [, year, month, day, hour, minute, second] = match.map(Number);
  const calendar = new Date(0);
  calendar.setUTCFullYear(year, month, 0);
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > calendar.getUTCDate() ||
    hour > 23 ||
    minute > 59 ||
    second > 59
  )
    throw new ContractValidationError(
      `${label} must be a valid calendar timestamp.`,
    );
  return result;
}
function optionalString(
  data: Record<string, unknown>,
  key: string,
  max = 500,
): void {
  if (data[key] !== undefined) stringValue(data[key], key, max, true);
}
function optionalDate(data: Record<string, unknown>, key: string): void {
  if (data[key] !== undefined) dateValue(data[key], key);
}
function booleanValue(value: unknown, label: string): boolean {
  if (typeof value !== "boolean")
    throw new ContractValidationError(`${label} must be a boolean.`);
  return value;
}

/** Returns a normalized copy, not the caller's object. */
export function validateContactDraft(value: unknown): ContactDraft {
  const data = objectValue(value, "Contact");
  const name = stringValue(data.name, "Contact name", 200).trim();
  const phone = normalizePhone(stringValue(data.phone, "Contact phone", 120));
  if (!phone)
    throw new ContractValidationError(
      "Contact phone must be a valid phone number.",
    );
  let email: string | undefined;
  if (data.email !== undefined) {
    email = stringValue(data.email, "Contact email", 254).trim();
    if (!isValidEmail(email))
      throw new ContractValidationError("Contact email must be valid.");
  }
  return { name, phone, ...(email ? { email } : {}) };
}
export function validateAttribution(value: unknown): Attribution {
  const data = objectValue(value, "Attribution");
  const result: Attribution = {};
  for (const key of [
    "utmSource",
    "utmMedium",
    "utmCampaign",
    "utmTerm",
    "utmContent",
    "referrer",
    "landingPage",
    "campaignId",
  ] as const) {
    if (data[key] !== undefined)
      result[key] = stringValue(data[key], `Attribution ${key}`, 2_000, true);
  }
  return result;
}
export function validateConnectionPayload(value: unknown): ConnectionPayload {
  const data = objectValue(value, "Connection");
  const consent = objectValue(data.consent, "Consent");
  optionalString(data, "message", 10_000);
  const requestSms = booleanValue(data.requestSms, "requestSms");
  const contactStorage = booleanValue(
    consent.contactStorage,
    "Contact storage consent",
  );
  const sms = booleanValue(consent.sms, "SMS consent");
  if (!contactStorage)
    throw new ContractValidationError(
      "Explicit contact storage consent is required.",
    );
  if (requestSms && !sms)
    throw new ContractValidationError(
      "Explicit SMS consent is required when requesting SMS.",
    );
  const capturedAt = dateValue(consent.capturedAt, "Consent capturedAt");
  optionalString(consent, "disclosure", 2_000);
  optionalString(consent, "privacyPolicyVersion", 100);
  const idempotencyKey = stringValue(
    data.idempotencyKey,
    "Idempotency key",
    200,
  );
  if (!/^[A-Za-z0-9._:-]{8,200}$/.test(idempotencyKey))
    throw new ContractValidationError(
      "Idempotency key must have 8–200 safe ASCII characters.",
    );
  return {
    contact: validateContactDraft(data.contact),
    ...(data.message !== undefined ? { message: data.message as string } : {}),
    requestSms,
    consent: {
      contactStorage,
      sms,
      capturedAt,
      ...(consent.disclosure !== undefined
        ? { disclosure: consent.disclosure as string }
        : {}),
      ...(consent.privacyPolicyVersion !== undefined
        ? { privacyPolicyVersion: consent.privacyPolicyVersion as string }
        : {}),
    },
    source: enumValue(data.source, CONNECTION_SOURCES, "Connection source"),
    idempotencyKey,
    ...(data.attribution !== undefined
      ? { attribution: validateAttribution(data.attribution) }
      : {}),
  };
}
export function validateConnectionResult(value: unknown): ConnectionResult {
  const data = objectValue(value, "Connection result");
  optionalString(data, "id", 200);
  optionalString(data, "message", 2_000);
  optionalDate(data, "updatedAt");
  const storageStatus = enumValue(
    data.storageStatus,
    CONNECTION_STORAGE_STATES,
    "Connection storage status",
  );
  const smsStatus = enumValue(data.smsStatus, SMS_STATES, "SMS status");
  if (
    (storageStatus === "stored" ||
      storageStatus === "queued" ||
      ["queued", "sent", "delivered"].includes(smsStatus)) &&
    !data.id
  )
    throw new ContractValidationError(
      "Connected results require a server-issued connection id.",
    );
  return {
    ...(data.id ? { id: data.id as string } : {}),
    storageStatus,
    smsStatus,
    ...(data.message !== undefined ? { message: data.message as string } : {}),
    ...(data.updatedAt ? { updatedAt: data.updatedAt as string } : {}),
  };
}
export function validateContactRecord(value: unknown): ContactRecord {
  const data = objectValue(value, "Contact record");
  const contact = validateContactDraft(data);
  const id = stringValue(data.id, "Contact id", 200);
  const createdAt = dateValue(data.createdAt, "Contact createdAt");
  optionalDate(data, "updatedAt");
  optionalString(data, "notes", 10_000);
  if (data.status !== undefined)
    enumValue(data.status, CONTACT_STATES, "Contact status");
  if (data.source !== undefined)
    enumValue(data.source, CONNECTION_SOURCES, "Contact source");
  return {
    ...contact,
    id,
    createdAt,
    ...(data.updatedAt !== undefined
      ? { updatedAt: data.updatedAt as string }
      : {}),
    ...(data.notes !== undefined ? { notes: data.notes as string } : {}),
    ...(data.status !== undefined
      ? { status: data.status as ContactState }
      : {}),
    ...(data.source !== undefined
      ? { source: data.source as ConnectionSource }
      : {}),
    ...(data.attribution !== undefined
      ? { attribution: validateAttribution(data.attribution) }
      : {}),
  };
}
export function validateFollowupDraft(value: unknown): FollowupDraft {
  const data = objectValue(value, "Follow-up");
  const contactId = stringValue(data.contactId, "Follow-up contactId", 200);
  const title = stringValue(data.title, "Follow-up title", 300);
  const dueAt = dateValue(data.dueAt, "Follow-up dueAt");
  optionalString(data, "notes", 10_000);
  if (data.channel !== undefined)
    enumValue(
      data.channel,
      ["call", "sms", "email", "meeting", "other"] as const,
      "Follow-up channel",
    );
  if (data.status !== undefined)
    enumValue(data.status, FOLLOWUP_STATES, "Follow-up status");
  return {
    contactId,
    title,
    dueAt,
    ...(data.notes !== undefined ? { notes: data.notes as string } : {}),
    ...(data.channel !== undefined
      ? { channel: data.channel as FollowupDraft["channel"] }
      : {}),
    ...(data.status !== undefined
      ? { status: data.status as FollowupState }
      : {}),
  };
}
export function validateFollowupRecord(value: unknown): FollowupRecord {
  const data = objectValue(value, "Follow-up record");
  optionalDate(data, "updatedAt");
  return {
    ...validateFollowupDraft(data),
    id: stringValue(data.id, "Follow-up id", 200),
    createdAt: dateValue(data.createdAt, "Follow-up createdAt"),
    ...(data.updatedAt !== undefined
      ? { updatedAt: data.updatedAt as string }
      : {}),
  };
}
export function validateWalkthroughDraft(value: unknown): WalkthroughDraft {
  const data = objectValue(value, "Walkthrough");
  const title = stringValue(data.title, "Walkthrough title", 300);
  const propertyAddress = stringValue(
    data.propertyAddress,
    "Property address",
    1_000,
  );
  optionalString(data, "contactId", 200);
  optionalString(data, "notes", 20_000);
  optionalDate(data, "scheduledAt");
  if (data.status !== undefined)
    enumValue(data.status, WALKTHROUGH_STATES, "Walkthrough status");
  return {
    title,
    propertyAddress,
    ...(data.contactId !== undefined
      ? { contactId: data.contactId as string }
      : {}),
    ...(data.notes !== undefined ? { notes: data.notes as string } : {}),
    ...(data.scheduledAt !== undefined
      ? { scheduledAt: data.scheduledAt as string }
      : {}),
    ...(data.status !== undefined
      ? { status: data.status as WalkthroughState }
      : {}),
  };
}
export function validateWalkthroughRecord(value: unknown): WalkthroughRecord {
  const data = objectValue(value, "Walkthrough record");
  optionalDate(data, "updatedAt");
  return {
    ...validateWalkthroughDraft(data),
    id: stringValue(data.id, "Walkthrough id", 200),
    createdAt: dateValue(data.createdAt, "Walkthrough createdAt"),
    ...(data.updatedAt !== undefined
      ? { updatedAt: data.updatedAt as string }
      : {}),
  };
}
export function validateLeadPayload(value: unknown): LeadPayload {
  const data = objectValue(value, "Lead");
  optionalString(data, "message", 10_000);
  return {
    ...validateConnectionPayload(data),
    intent: enumValue(
      data.intent,
      ["buy", "sell", "invest", "short_term_rental", "general"] as const,
      "Lead intent",
    ),
    ...(data.message !== undefined ? { message: data.message as string } : {}),
  };
}
export function validateLeadResult(value: unknown): LeadResult {
  const data = objectValue(value, "Lead result");
  return {
    id: stringValue(data.id, "Lead id", 200),
    status: enumValue(
      data.status,
      ["queued", "stored", "failed"] as const,
      "Lead status",
    ),
  };
}
export function validateSessionRecord(value: unknown): SessionRecord {
  const data = objectValue(value, "Session");
  const user = objectValue(data.user, "Session user");
  const id = stringValue(user.id, "Session user id", 200);
  optionalString(user, "name", 200);
  if (
    user.email !== undefined &&
    !isValidEmail(stringValue(user.email, "Session email", 254))
  )
    throw new ContractValidationError("Session email must be valid.");
  if (!Array.isArray(data.permissions) || data.permissions.length > 100)
    throw new ContractValidationError("Session permissions must be an array.");
  return {
    user: {
      id,
      ...(user.email !== undefined ? { email: user.email as string } : {}),
      ...(user.name !== undefined ? { name: user.name as string } : {}),
    },
    permissions: data.permissions.map((value) =>
      stringValue(value, "Permission", 200),
    ),
  };
}
export function validateCardExtractionResult(
  value: unknown,
): CardExtractionResult {
  const data = objectValue(value, "Card extraction");
  if (
    data.confidence !== undefined &&
    (typeof data.confidence !== "number" ||
      !Number.isFinite(data.confidence) ||
      data.confidence < 0 ||
      data.confidence > 1)
  )
    throw new ContractValidationError(
      "Extraction confidence must be between zero and one.",
    );
  if (
    data.warnings !== undefined &&
    (!Array.isArray(data.warnings) || data.warnings.length > 100)
  )
    throw new ContractValidationError("Extraction warnings must be an array.");
  return {
    contact: validateContactDraft(data.contact),
    ...(data.confidence !== undefined
      ? { confidence: data.confidence as number }
      : {}),
    ...(Array.isArray(data.warnings)
      ? {
          warnings: data.warnings.map((value) =>
            stringValue(value, "Extraction warning", 1_000),
          ),
        }
      : {}),
  };
}
export function validatePage<T>(
  value: unknown,
  validateItem: (value: unknown) => T,
): Page<T> {
  const data = objectValue(value, "Page");
  if (!Array.isArray(data.items) || data.items.length > 100)
    throw new ContractValidationError(
      "Page items must be an array of at most 100 records.",
    );
  if (data.nextCursor !== undefined && data.nextCursor !== null)
    stringValue(data.nextCursor, "Next cursor", 2_000);
  return {
    items: data.items.map(validateItem),
    ...(data.nextCursor !== undefined
      ? { nextCursor: data.nextCursor as string | null }
      : {}),
  };
}
