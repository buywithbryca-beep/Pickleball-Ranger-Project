import test from "node:test";
import assert from "node:assert/strict";
import {
  buildIntroductoryMessage,
  ContactParseError,
  createSamVCard,
  createVCard,
  extractContact,
  foldVCardLine,
  normalizePhone,
  parseVCard,
  SAM_PROFILE,
  vCardFilename,
} from "../src/lib/contact";
import {
  ContractValidationError,
  validateConnectionPayload,
  validateConnectionResult,
  validateContactRecord,
  validateFollowupDraft,
  validateWalkthroughDraft,
  type ConnectionPayload,
} from "../src/lib/contracts";
import { createApiClient } from "../src/lib/services";

const payload = (
  overrides: Partial<ConnectionPayload> = {},
): ConnectionPayload => ({
  contact: { name: "Michael", phone: "587 555 0142" },
  requestSms: true,
  consent: {
    contactStorage: true,
    sms: true,
    capturedAt: "2026-12-07T19:00:00.000Z",
  },
  source: "digital_card",
  attribution: { utmSource: "qr" },
  idempotencyKey: "connection-test-001",
  ...overrides,
});
const json = (value: unknown, status = 200, headers?: HeadersInit): Response =>
  new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
const mockFetch = (
  implementation: (
    input: RequestInfo | URL,
    init?: RequestInit,
  ) => Response | Promise<Response>,
): typeof fetch =>
  (async (input, init) => implementation(input, init)) as typeof fetch;

// No browser, live endpoint, credentials, storage, or external API is used here.
test("normalizePhone defaults to Canada and emits validated E.164", () => {
  assert.equal(normalizePhone("(587) 555-0142"), "+15875550142");
  assert.equal(normalizePhone("+1 (587) 889-5723"), "+15878895723");
  assert.equal(normalizePhone("+44 20 7946 0018"), "+442079460018");
  assert.equal(normalizePhone("020 7946 0018", "GB"), "+442079460018");
});
test("normalizePhone rejects invalid numbers, extra prose and extensions", () => {
  for (const value of [
    "",
    "123",
    "000 000 0000",
    "Michael 587 555 0142",
    "+15875550142 ext. 123",
  ])
    assert.equal(normalizePhone(value), null);
});
test("extractContact handles the short supplied name-and-number pattern", () => {
  assert.deepEqual(extractContact("Michael 587 555 0142"), {
    name: "Michael",
    phone: "+15875550142",
  });
});
test("extractContact handles conversational introductions and emails", () => {
  assert.deepEqual(
    extractContact("My name is Michael and my number is 587 555 0142"),
    { name: "Michael", phone: "+15875550142" },
  );
  assert.deepEqual(
    extractContact("Anne-Marie O’Neil, 587-555-0142, anne@example.com"),
    {
      name: "Anne-Marie O’Neil",
      phone: "+15875550142",
      email: "anne@example.com",
    },
  );
});
test("extractContact refuses invalid, nameless, or ambiguous contacts", () => {
  assert.equal(extractContact("Michael 123"), null);
  assert.equal(extractContact("587 555 0142"), null);
  assert.equal(extractContact("Michael 587 555 0142 or 587 889 5723"), null);
});
test("parseVCard v3 uses FN, grouped TEL and preferred EMAIL", () => {
  const card =
    "BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Michael Smith\r\nN:Smith;Michael;;;\r\nitem1.TEL;TYPE=CELL:+1 (587) 555-0142\r\nEMAIL:other@example.com\r\nEMAIL;TYPE=INTERNET,PREF:michael@example.com\r\nEND:VCARD\r\n";
  assert.deepEqual(parseVCard(card), {
    name: "Michael Smith",
    phone: "+15875550142",
    email: "michael@example.com",
  });
});
test("parseVCard v4 understands tel URI, preference and LF continuation unfolding", () => {
  const card =
    "BEGIN:VCARD\nVERSION:4.0\nFN:Michael\n Smith\nTEL;VALUE=uri:tel:+15878895723\nTEL;PREF=1;VALUE=uri:tel:%2B15875550142\nEMAIL;PREF=1:michael@example.com\nEND:VCARD\n";
  assert.deepEqual(parseVCard(card), {
    name: "MichaelSmith",
    phone: "+15875550142",
    email: "michael@example.com",
  });
});
test("parseVCard uses structured N and respects escaped delimiters", () => {
  const card =
    "BEGIN:VCARD\r\nVERSION:3.0\r\nN:Smith\\;Jones;Anne\\, Marie;;Dr.;Jr.\r\nTEL:5875550142\r\nEND:VCARD\r\n";
  assert.equal(parseVCard(card).name, "Dr. Anne, Marie Smith;Jones Jr.");
});
test("parseVCard supports quoted parameter values containing colons", () => {
  assert.equal(
    parseVCard(
      'BEGIN:VCARD\nVERSION:4.0\nFN:Michael\nTEL;X-LABEL="Work: Mobile":tel:+15875550142\nEND:VCARD',
    ).phone,
    "+15875550142",
  );
});
test("parseVCard requires valid boundaries, version and a name/phone", () => {
  for (const card of [
    "VERSION:3.0\nFN:Michael\nTEL:5875550142",
    "BEGIN:VCARD\nVERSION:3.0\nFN:Michael\nTEL:5875550142",
    "BEGIN:VCARD\nVERSION:2.1\nFN:Michael\nTEL:5875550142\nEND:VCARD",
    "BEGIN:VCARD\nVERSION:4.0\nFN:Michael\nTEL:123\nEND:VCARD",
    "BEGIN:VCARD\nVERSION:4.0\nTEL:5875550142\nEND:VCARD",
    "BEGIN:VCARD\nVERSION:3.0\nFN:Michael\nTEL:5875550142\nEND:VCARD\nBEGIN:VCARD\nVERSION:3.0\nFN:Jane\nTEL:5875550142\nEND:VCARD",
  ])
    assert.throws(() => parseVCard(card), ContactParseError);
});
test("createSamVCard exports Sam’s supplied contact with CRLF and approved website", () => {
  const card = createSamVCard({ website: "https://sam.example/contact" });
  assert.deepEqual(parseVCard(card), {
    name: "Sam Wolves",
    phone: "+15878895723",
    email: "Samuelwall99@outlook.com",
  });
  assert.match(card, /URL:https:\/\/sam\.example\/contact\r\n/);
  assert.equal(card.replace(/\r\n/g, "").includes("\n"), false);
  assert.ok(card.endsWith("END:VCARD\r\n"));
  assert.equal(SAM_PROFILE.phone, "+15878895723");
});
test("vCard export escapes delimiter and newline injection", () => {
  const card = createVCard({
    name: "Anne, Marie; Team\\Name\nDirector",
    phone: "5875550142",
    title: "Agent\r\nTEL:123",
  });
  assert.equal(parseVCard(card).name, "Anne, Marie; Team\\Name\nDirector");
  assert.equal(
    card.split("\r\n").filter((line) => line.startsWith("TEL:123")).length,
    0,
  );
  assert.throws(
    () => createVCard({ name: "Michael", phone: "123" }),
    ContactParseError,
  );
  assert.throws(
    () => createSamVCard({ website: "javascript:alert(1)" }),
    ContactParseError,
  );
});
test("UTF-8 folding is capped at 75 octets and never splits a codepoint", () => {
  const original = `FN:${"É😀中".repeat(45)}`;
  const folded = foldVCardLine(original);
  for (const line of folded.split("\r\n"))
    assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  assert.equal(folded.replace(/\r\n /g, ""), original);
  assert.equal(foldVCardLine("a".repeat(75)).split("\r\n").length, 1);
  assert.equal(foldVCardLine("a".repeat(76)).split("\r\n")[1], " a");
});
test("vCard JPEG photo uses folded base64 and rejects other MIME types", () => {
  const photo = `/9j/${"AAAA".repeat(80)}`;
  const card = createSamVCard({}, `data:image/jpeg;base64,${photo}`);
  const unfolded = card.replace(/\r\n /g, "");
  assert.ok(unfolded.includes(`PHOTO;ENCODING=b;TYPE=JPEG:${photo}\r\n`));
  for (const line of card.split("\r\n"))
    assert.ok(Buffer.byteLength(line, "utf8") <= 75);
  assert.equal(parseVCard(card).phone, "+15878895723");
  assert.throws(
    () => createSamVCard({}, "data:image/png;base64,AAAA"),
    ContactParseError,
  );
  assert.throws(() => createSamVCard({}, "not base64"), ContactParseError);
});
test("vCard filename is safe and message preserves the caller’s exact approved example", () => {
  assert.equal(vCardFilename(), "Sam-Wolves.vcf");
  assert.equal(vCardFilename("../A/B:*?"), "AB.vcf");
  assert.equal(vCardFilename("CON"), "contact.vcf");
  const example = "Hi Michael — this exact supplied example stays unchanged.";
  assert.equal(
    buildIntroductoryMessage(example, "https://sam.example/contact"),
    `${example}\n\nhttps://sam.example/contact`,
  );
  assert.equal(
    buildIntroductoryMessage(
      `${example}\nhttps://sam.example/contact`,
      "https://sam.example/contact",
    ),
    `${example}\nhttps://sam.example/contact`,
  );
  assert.throws(
    () => buildIntroductoryMessage("", "https://sam.example/contact"),
    ContactParseError,
  );
  assert.throws(
    () => buildIntroductoryMessage(example, "javascript:alert(1)"),
    ContactParseError,
  );
});
test("connection validation normalizes phone without mutating the draft", () => {
  const original = payload();
  assert.equal(
    validateConnectionPayload(original).contact.phone,
    "+15875550142",
  );
  assert.equal(original.contact.phone, "587 555 0142");
});
test("connection validation refuses missing storage/SMS consent, bad enums and unsafe keys", () => {
  assert.throws(
    () =>
      validateConnectionPayload(
        payload({
          consent: {
            contactStorage: false,
            sms: true,
            capturedAt: "2026-12-07T19:00:00Z",
          },
        }),
      ),
    ContractValidationError,
  );
  assert.throws(
    () =>
      validateConnectionPayload(
        payload({
          consent: {
            contactStorage: true,
            sms: false,
            capturedAt: "2026-12-07T19:00:00Z",
          },
        }),
      ),
    ContractValidationError,
  );
  assert.throws(
    () => validateConnectionPayload({ ...payload(), source: "invented" }),
    ContractValidationError,
  );
  assert.throws(
    () => validateConnectionPayload(payload({ idempotencyKey: "bad\nheader" })),
    ContractValidationError,
  );
  assert.throws(
    () => validateConnectionPayload({ ...payload(), requestSms: "true" }),
    ContractValidationError,
  );
});
test("storage and SMS status validation is independent and rejects invented statuses", () => {
  assert.deepEqual(
    validateConnectionResult({
      id: "c1",
      storageStatus: "stored",
      smsStatus: "failed",
    }),
    { id: "c1", storageStatus: "stored", smsStatus: "failed" },
  );
  for (const smsStatus of [
    "not_connected",
    "not_requested",
    "queued",
    "sent",
    "delivered",
    "failed",
  ])
    assert.equal(
      validateConnectionResult({ id: "c1", storageStatus: "stored", smsStatus })
        .smsStatus,
      smsStatus,
    );
  assert.throws(
    () =>
      validateConnectionResult({
        id: "c1",
        storageStatus: "stored",
        smsStatus: "success",
      }),
    ContractValidationError,
  );
  assert.throws(
    () =>
      validateConnectionResult({ storageStatus: "stored", smsStatus: "sent" }),
    ContractValidationError,
  );
});
test("workspace draft and record validators reject malformed runtime input", () => {
  assert.equal(
    validateWalkthroughDraft({
      title: "Tour",
      propertyAddress: "123 Example Street",
      status: "draft",
    }).status,
    "draft",
  );
  assert.throws(
    () =>
      validateWalkthroughDraft({
        title: "Tour",
        propertyAddress: "123 Example Street",
        status: "magic",
      }),
    ContractValidationError,
  );
  assert.throws(
    () =>
      validateFollowupDraft({
        contactId: "c1",
        title: "Call",
        dueAt: "tomorrow",
      }),
    ContractValidationError,
  );
  assert.throws(
    () =>
      validateFollowupDraft({
        contactId: "c1",
        title: "Call",
        dueAt: "2026-02-31T19:00:00Z",
      }),
    ContractValidationError,
  );
  assert.throws(
    () =>
      validateFollowupDraft({
        contactId: "c1",
        title: "Call",
        dueAt: "2026-12-07T24:00:00Z",
      }),
    ContractValidationError,
  );
  assert.throws(
    () =>
      validateContactRecord({
        name: "Michael",
        phone: "5875550142",
        id: "c1",
        createdAt: "2026-12-07T19:00:00Z",
        status: "magic",
      }),
    ContractValidationError,
  );
});
test("default missing API returns not_connected and never calls fetch", async () => {
  let calls = 0;
  const client = createApiClient({
    baseUrl: "",
    fetch: mockFetch(() => {
      calls++;
      return json({});
    }),
  });
  const result = await client.submitConnection(payload());
  assert.equal(result.ok, false);
  assert.equal(result.status, "not_connected");
  assert.deepEqual(
    result.data && {
      storageStatus: result.data.storageStatus,
      smsStatus: result.data.smsStatus,
    },
    { storageStatus: "not_connected", smsStatus: "not_connected" },
  );
  assert.equal((await client.getSession()).status, "not_connected");
  assert.equal(client.isConfigured(), false);
  assert.equal(calls, 0);
});
test("explicit disable remains disconnected and no-SMS is not_requested", async () => {
  const client = createApiClient({
    baseUrl: "/api",
    enabled: false,
    fetch: mockFetch(() => {
      throw new Error("Must not call");
    }),
  });
  const result = await client.submitConnection(
    payload({
      requestSms: false,
      consent: {
        contactStorage: true,
        sms: false,
        capturedAt: "2026-12-07T19:00:00Z",
      },
    }),
  );
  assert.equal(result.status, "not_connected");
  assert.equal(result.data?.smsStatus, "not_requested");
});
test("all protected methods refuse to call transport without a token", async () => {
  let calls = 0;
  const client = createApiClient({
    baseUrl: "/api",
    fetch: mockFetch(() => {
      calls++;
      return json({});
    }),
  });
  const results = await Promise.all([
    client.getSession(),
    client.listContacts(),
    client.getContact("c1"),
    client.createContact({ name: "Michael", phone: "5875550142" }),
    client.updateContact("c1", { name: "Michael", phone: "5875550142" }),
    client.listFollowups(),
    client.getFollowup("f1"),
    client.createFollowup({
      contactId: "c1",
      title: "Call",
      dueAt: "2026-12-08T19:00:00Z",
    }),
    client.updateFollowup("f1", {
      contactId: "c1",
      title: "Call",
      dueAt: "2026-12-08T19:00:00Z",
    }),
    client.listWalkthroughs(),
    client.getWalkthrough("w1"),
    client.createWalkthrough({
      title: "Tour",
      propertyAddress: "123 Example Street",
    }),
    client.updateWalkthrough("w1", {
      title: "Tour",
      propertyAddress: "123 Example Street",
    }),
    client.getConnectionStatus("c1"),
    client.extractCard({ image: new Blob(["test"], { type: "image/jpeg" }) }),
  ]);
  assert.ok(
    results.every((result) => !result.ok && result.status === "auth_required"),
  );
  assert.equal(calls, 0);
});
test("public connection submission sends validated payload and stable idempotency header", async () => {
  let capturedBody: unknown;
  const client = createApiClient({
    baseUrl: "/api/",
    fetch: mockFetch((input, init) => {
      assert.equal(input, "/api/connections");
      assert.equal(init?.method, "POST");
      const headers = new Headers(init?.headers);
      assert.equal(headers.get("Idempotency-Key"), "connection-test-001");
      assert.equal(headers.get("Authorization"), null);
      assert.equal(init?.credentials, "omit");
      assert.equal(init?.redirect, "error");
      capturedBody = JSON.parse(init?.body as string);
      return json({
        id: "server-c1",
        storageStatus: "stored",
        smsStatus: "queued",
      });
    }),
  });
  const result = await client.submitConnection(payload());
  assert.equal(result.ok, true);
  assert.deepEqual(result.data, {
    id: "server-c1",
    storageStatus: "stored",
    smsStatus: "queued",
  });
  assert.equal(
    (capturedBody as ConnectionPayload).contact.phone,
    "+15875550142",
  );
});
test("configureAuth injects and clears an async token getter", async () => {
  let calls = 0;
  const client = createApiClient({
    baseUrl: "https://api.example.test",
    fetch: mockFetch((input, init) => {
      calls++;
      assert.equal(input, "https://api.example.test/session");
      assert.equal(
        new Headers(init?.headers).get("Authorization"),
        "Bearer test-only-token",
      );
      return json({ user: { id: "u1" }, permissions: ["contacts:read"] });
    }),
  });
  client.configureAuth(async () => "test-only-token");
  assert.equal((await client.getSession()).ok, true);
  client.configureAuth();
  assert.equal((await client.getSession()).status, "auth_required");
  assert.equal(calls, 1);
});
test("public leads and protected status/extraction use their documented endpoint contracts", async () => {
  const paths: string[] = [];
  const client = createApiClient({
    baseUrl: "/api",
    getAccessToken: () => "test-only-token",
    fetch: mockFetch((input, init) => {
      paths.push(String(input));
      if (String(input).endsWith("/leads"))
        return json({ id: "l1", status: "queued" });
      if (String(input).endsWith("/status"))
        return json({
          id: "c1",
          storageStatus: "stored",
          smsStatus: "delivered",
        });
      assert.ok(init?.body instanceof FormData);
      assert.equal(new Headers(init?.headers).get("Content-Type"), null);
      return json({
        contact: { name: "Michael", phone: "+15875550142" },
        confidence: 0.9,
        warnings: [],
      });
    }),
  });
  assert.equal(
    (await client.submitLead({ ...payload(), intent: "buy" })).ok,
    true,
  );
  assert.equal((await client.getConnectionStatus("c1")).ok, true);
  assert.equal(
    (
      await client.extractCard({
        image: new Blob(["test"], { type: "image/jpeg" }),
      })
    ).ok,
    true,
  );
  assert.deepEqual(paths, [
    "/api/leads",
    "/api/connections/c1/status",
    "/api/card-extraction",
  ]);
});
test("list endpoints paginate and refuse invalid limits before transport", async () => {
  let calls = 0;
  const client = createApiClient({
    baseUrl: "/api",
    getAccessToken: () => "test-only-token",
    fetch: mockFetch((input) => {
      calls++;
      assert.equal(input, "/api/contacts?limit=10&cursor=a%2Fb");
      return json({
        items: [
          {
            id: "c1",
            name: "Michael",
            phone: "+15875550142",
            createdAt: "2026-12-07T19:00:00Z",
          },
        ],
        nextCursor: null,
      });
    }),
  });
  assert.equal(
    (await client.listContacts({ limit: 10, cursor: "a/b" })).ok,
    true,
  );
  const bad = await client.listContacts({ limit: 101 });
  assert.equal(bad.ok, false);
  if (!bad.ok) assert.equal(bad.code, "invalid_payload");
  assert.equal(calls, 1);
});
test("invalid payloads, backend statuses, JSON, and unrequested SMS never produce fake success", async () => {
  let calls = 0;
  const client = createApiClient({
    baseUrl: "/api",
    fetch: mockFetch(() => {
      calls++;
      return json({ id: "c1", storageStatus: "stored", smsStatus: "made_up" });
    }),
  });
  const invalidConsent = await client.submitConnection(
    payload({
      consent: {
        contactStorage: true,
        sms: false,
        capturedAt: "2026-12-07T19:00:00Z",
      },
    }),
  );
  assert.equal(invalidConsent.ok, false);
  assert.equal(calls, 0);
  const invalidStatus = await client.submitConnection(payload());
  assert.equal(invalidStatus.ok, false);
  if (!invalidStatus.ok) assert.equal(invalidStatus.code, "invalid_response");
  const notJson = createApiClient({
    baseUrl: "/api",
    fetch: mockFetch(() => new Response("not-json", { status: 200 })),
  });
  assert.equal((await notJson.submitConnection(payload())).ok, false);
  const unsolicited = createApiClient({
    baseUrl: "/api",
    fetch: mockFetch(() =>
      json({ id: "c1", storageStatus: "stored", smsStatus: "sent" }),
    ),
  });
  assert.equal(
    (await unsolicited.submitConnection(payload({ requestSms: false }))).ok,
    false,
  );
});
test("HTTP errors, rate limits and network failures remain explicit failures", async () => {
  const limited = createApiClient({
    baseUrl: "/api",
    fetch: mockFetch(() => json({}, 429, { "Retry-After": "60" })),
  });
  const result = await limited.submitConnection(payload());
  assert.equal(result.ok, false);
  if (!result.ok) {
    assert.equal(result.code, "rate_limited");
    assert.equal(result.retryAfterSeconds, 60);
  }
  const unauthorized = createApiClient({
    baseUrl: "/api",
    getAccessToken: () => "test-only-token",
    fetch: mockFetch(() => json({}, 401)),
  });
  assert.equal((await unauthorized.getSession()).status, "auth_required");
  const broken = createApiClient({
    baseUrl: "/api",
    fetch: mockFetch(() => {
      throw new Error("offline");
    }),
  });
  const failed = await broken.submitConnection(payload());
  assert.equal(failed.ok, false);
  if (!failed.ok) assert.equal(failed.code, "network_error");
});
