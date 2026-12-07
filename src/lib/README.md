# Frontend utility contracts

These modules are frontend-only and do not persist PII. No backend, SMS provider, CRM/KDABRA engine, live API calls, or browser credentials are supplied.

## Contact exports (`./contact`)

Types: `ContactDraft`, `VCardProfile`.

Values/functions: `ContactParseError`, `SAM_PROFILE`, `normalizePhone`, `isValidEmail`, `extractContact`, `parseVCard`, `foldVCardLine`, `createVCard`, `createSamVCard`, `vCardFilename`, `buildIntroductoryMessage`.

```ts
import {
  extractContact, normalizePhone, parseVCard, createSamVCard,
  vCardFilename, buildIntroductoryMessage,
} from './lib/contact';

const draft = extractContact('My name is Michael and my number is 587 555 0142');
// { name: 'Michael', phone: '+15875550142' }, or null for invalid/ambiguous input.
const verified = normalizePhone('587 555 0142'); // E.164 string | null; CA default.
const imported = parseVCard(await file.text()); // ContactDraft; throws on invalid cards.

// Override only approved fields. Sam's supplied name/phone/email are defaults.
// JPEG input is raw base64 or data:image/jpeg;base64,...; website is optional.
const vcf = createSamVCard({ website: publicWebsiteUrl }, jpegPhotoBase64);
const blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
const filename = vCardFilename(); // Sam-Wolves.vcf

// The delegated brief did not contain the literal introductory example.
// Pass that approved example verbatim; no invented example or account URL is baked in.
const message = buildIntroductoryMessage(exactSuppliedExample, publicContactUrl);
// exactSuppliedExample + '\n\n' + publicContactUrl; avoids duplicate URL.
```

`createVCard(profile, photoBase64?)` exports arbitrary profiles; `createSamVCard(profile = {}, photoBase64?)` merges `SAM_PROFILE`. Both return vCard 3.0 strings with CRLF, a trailing CRLF, UTF-8 75-octet folding, escaped text, and optional `PHOTO;ENCODING=b;TYPE=JPEG`. They throw `ContactParseError` for invalid export fields. The import accepts one vCard 3.0/4.0, unfolds space/tab continuation lines, uses `FN` with `N` fallback, handles preferred/grouped `TEL`/`EMAIL`, and requires card boundaries, version, name, and a valid phone. Imported PHOTO is deliberately not retained.

## Contract exports (`./contracts`)

Types: `ContactDraft` (re-export), `ConnectionStorageState`, `SmsState`, `ConnectionSource`, `Attribution`, `ConnectionConsent`, `ConnectionPayload`, `ConnectionResult`, `ContactState`, `ContactRecord`, `FollowupState`, `FollowupDraft`, `FollowupRecord`, `WalkthroughState`, `WalkthroughDraft`, `WalkthroughRecord`, `LeadPayload`, `LeadResult`, `SessionRecord`, `CardExtractionPayload`, `CardExtractionResult`, `Page<T>`, `ListOptions`.

Constants: `CONNECTION_STORAGE_STATES`, `SMS_STATES`, `CONNECTION_SOURCES`, `CONTACT_STATES`, `FOLLOWUP_STATES`, `WALKTHROUGH_STATES`.

Runtime validation: `ContractValidationError`, `objectValue`, `stringValue`, `enumValue`, `dateValue`, `validateContactDraft`, `validateAttribution`, `validateConnectionPayload`, `validateConnectionResult`, `validateContactRecord`, `validateFollowupDraft`, `validateFollowupRecord`, `validateWalkthroughDraft`, `validateWalkthroughRecord`, `validateLeadPayload`, `validateLeadResult`, `validateSessionRecord`, `validateCardExtractionResult`, `validatePage`.

```ts
import type { ConnectionPayload } from './lib/contracts';
import { services, configureAuth } from './lib/services';

const payload: ConnectionPayload = {
  contact: { name: 'Michael', phone: '+15875550142' },
  requestSms: true,
  consent: {
    contactStorage: true, // Only after an explicit user action.
    sms: true,            // Separate explicit opt-in; never inferred from storage consent.
    capturedAt: new Date().toISOString(),
    disclosure: displayedConsentText,
  },
  source: 'digital_card',
  attribution: { utmSource: 'qr', landingPage: '/contact' },
  idempotencyKey: crypto.randomUUID(), // Retain for retries of this same request.
};

const result = await services.submitConnection(payload);
if (!result.ok) {
  // not_connected | auth_required | failed; never report a saved contact/sent SMS.
  // For disconnected connections, data contains separate disconnected storage/SMS states.
  showServiceError(result.error);
} else {
  showSeparateStates(result.data.storageStatus, result.data.smsStatus);
  // ok means transport + response validation succeeded, NOT that storage/SMS succeeded.
}

// Existing auth provider integration only. There is no service-key field.
configureAuth(async () => existingSession?.access_token ?? null);
const page = await services.listContacts({ limit: 25 });
configureAuth(); // Clear getter when disconnecting the provider.
```

Storage: `not_connected | queued | stored | failed`. SMS: `not_connected | not_requested | queued | sent | delivered | failed`. States are independently validated, and active server outcomes require a server-issued connection ID. A server can truthfully return `stored` plus `failed` for SMS. Do not infer delivered from sent, or stored from queued.

## Service exports (`./services`)

Types: `AccessTokenGetter`, `ServiceFailureStatus`, `ServiceResult<T>`, `ApiClientOptions`, `ApiClient`.

Values/functions: `createApiClient`, `apiClient`, `services` (alias of `apiClient`), `configureAuth`.

Client methods: `configureAuth`, `isConfigured`, `submitConnection`, `getConnectionStatus`, `submitLead`, `extractCard`, `getSession`, `listContacts`, `getContact`, `createContact`, `updateContact`, `listFollowups`, `getFollowup`, `createFollowup`, `updateFollowup`, `listWalkthroughs`, `getWalkthrough`, `createWalkthrough`, `updateWalkthrough`.

Default configuration reads `VITE_API_BASE_URL` and requires `VITE_ENABLE_API=true`. Empty base URL or disabled API returns explicit `not_connected` without invoking fetch. `isConfigured()` only describes configuration, not server availability. Custom clients support `createApiClient({ baseUrl, enabled?, fetch?, getAccessToken?, timeoutMs? })`; an explicitly injected base URL opts in unless `enabled: false`. Default timeout is 15 seconds. No automatic retries or background work occur.

| Method | Endpoint | Access |
| --- | --- | --- |
| `submitConnection(payload)` | `POST /connections` | Public future capture |
| `submitLead(payload)` | `POST /leads` | Public future capture |
| `getConnectionStatus(id)` | `GET /connections/:id/status` | Protected |
| `extractCard({ image: Blob })` | `POST /card-extraction` | Protected multipart |
| `getSession()` | `GET /session` | Protected |
| `listContacts(options?)` / `createContact(draft)` | `GET` / `POST /contacts` | Protected |
| `getContact(id)` / `updateContact(id, draft)` | `GET` / `PATCH /contacts/:id` | Protected |
| `listFollowups(options?)` / `createFollowup(draft)` | `GET` / `POST /followups` | Protected |
| `getFollowup(id)` / `updateFollowup(id, draft)` | `GET` / `PATCH /followups/:id` | Protected |
| `listWalkthroughs(options?)` / `createWalkthrough(draft)` | `GET` / `POST /walkthroughs` | Protected |
| `getWalkthrough(id)` / `updateWalkthrough(id, draft)` | `GET` / `PATCH /walkthroughs/:id` | Protected |

Updates accept complete drafts (not unvalidated partial objects). Lists use `limit` (1–100; default 25) and optional `cursor`, and expect `{ items, nextCursor? }` responses. Other methods expect the direct matching contract object, not an implicit provider envelope. Protected methods refuse transport when the token getter is absent, fails, or returns an empty token. Requests omit ambient cookies, use no-store caching, reject redirects, and never put tokens in URLs. A future public connection receipt should use a scoped server token; this shell does not expose unauthenticated status records.

The future server must implement rate limiting on public capture, repeat consent validation, enforce authorization/tenant isolation, honor idempotency, and report real independent storage/SMS outcomes. Invalid payloads, invalid JSON/statuses, HTTP failures, timeouts, and network failures remain explicit failures. Network failure outcomes are unknown: retry the same submission with the same idempotency key. No PII is written to localStorage/sessionStorage/IndexedDB or logged by these modules.

## Tests

Run `tsx --test tests/contact.test.ts`. The suite uses `node:test`, Node Blob/FormData, and injected mocked fetch only; no browser tests or external API calls.
