import {
  ContractValidationError,
  stringValue,
  validateCardExtractionResult,
  validateConnectionPayload,
  validateConnectionResult,
  validateContactDraft,
  validateContactRecord,
  validateFollowupDraft,
  validateFollowupRecord,
  validateLeadPayload,
  validateLeadResult,
  validatePage,
  validateSessionRecord,
  validateWalkthroughDraft,
  validateWalkthroughRecord,
  type CardExtractionPayload,
  type ConnectionPayload,
  type ConnectionResult,
  type ContactDraft,
  type FollowupDraft,
  type LeadPayload,
  type ListOptions,
  type WalkthroughDraft,
} from "./contracts";

export type AccessTokenGetter = () =>
  | string
  | null
  | undefined
  | Promise<string | null | undefined>;
export type ServiceFailureStatus = "not_connected" | "auth_required" | "failed";
export type ServiceResult<T> =
  | { ok: true; status: "connected"; data: T }
  | {
      ok: false;
      status: ServiceFailureStatus;
      error: string;
      code: string;
      httpStatus?: number;
      retryAfterSeconds?: number;
      data?: T;
    };

export interface ApiClientOptions {
  /** Approved future gateway, e.g. https://api.example.com or same-origin /api. */
  baseUrl?: string;
  /** Explicit baseUrl injection enables the client unless enabled is false. Env mode requires VITE_ENABLE_API=true. */
  enabled?: boolean;
  fetch?: typeof globalThis.fetch;
  getAccessToken?: AccessTokenGetter;
  timeoutMs?: number;
}

const env =
  (import.meta as ImportMeta & { env?: Record<string, string | undefined> })
    .env ?? {};

function failure<T>(
  status: ServiceFailureStatus,
  error: string,
  code: string,
): ServiceResult<T> {
  return { ok: false, status, error, code };
}
function approvedBase(value: string): string {
  const base = value.trim().replace(/\/+$/, "");
  if (/^\/(?!\/)/.test(base) && !/[?#\\\r\n]/.test(base)) return base;
  let url: URL;
  try {
    url = new URL(base);
  } catch {
    throw new ContractValidationError(
      "API base URL must be absolute HTTP(S) or a same-origin path.",
    );
  }
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.search ||
    url.hash ||
    /[\\\r\n]/.test(base)
  )
    throw new ContractValidationError(
      "API base URL must be absolute HTTP(S) or a same-origin path.",
    );
  return base;
}
function resourceId(id: string): string {
  return encodeURIComponent(stringValue(id, "Resource id", 200));
}
function listQuery(options: ListOptions = {}): string {
  const limit = options.limit ?? 25;
  if (!Number.isInteger(limit) || limit < 1 || limit > 100)
    throw new ContractValidationError(
      "List limit must be an integer between 1 and 100.",
    );
  const parameters = new URLSearchParams({ limit: String(limit) });
  if (options.cursor !== undefined)
    parameters.set("cursor", stringValue(options.cursor, "Cursor", 2_000));
  return `?${parameters.toString()}`;
}

/**
 * Frontend-only transport. No database, SMS provider, credentials, persistence,
 * background polling, or KDABRA engine. Successful results require a real,
 * validated server response. Public connections/leads MUST be rate-limited and
 * consent-validated by the future server; browser checks are not security controls.
 */
export function createApiClient(options: ApiClientOptions = {}) {
  const base = options.baseUrl ?? env.VITE_API_BASE_URL ?? "";
  const enabled =
    options.enabled ??
    (options.baseUrl !== undefined ? true : env.VITE_ENABLE_API === "true");
  const fetchImpl = options.fetch ?? globalThis.fetch?.bind(globalThis);
  const timeoutMs = options.timeoutMs ?? 15_000;
  let getAccessToken = options.getAccessToken;

  function configureAuth(getter?: AccessTokenGetter): void {
    getAccessToken = getter;
  }

  async function request<T>(
    path: string,
    method: "GET" | "POST" | "PATCH",
    protectedApi: boolean,
    validate: (value: unknown) => T,
    body?: unknown,
    idempotencyKey?: string,
  ): Promise<ServiceResult<T>> {
    if (!enabled || !base.trim())
      return failure(
        "not_connected",
        "API not connected. No information was saved and no message was sent.",
        "api_not_configured",
      );
    let url: string;
    try {
      url = `${approvedBase(base)}${path}`;
    } catch {
      return failure(
        "failed",
        "API configuration is invalid.",
        "invalid_configuration",
      );
    }
    const headers = new Headers({ Accept: "application/json" });
    if (protectedApi) {
      let token: string | null | undefined;
      try {
        token = await getAccessToken?.();
      } catch {
        return failure(
          "auth_required",
          "Sign in through the configured authentication provider to continue.",
          "auth_required",
        );
      }
      if (typeof token !== "string" || !token.trim() || /[\r\n]/.test(token))
        return failure(
          "auth_required",
          "Sign in through the configured authentication provider to continue.",
          "auth_required",
        );
      headers.set("Authorization", `Bearer ${token.trim()}`);
    }
    if (!fetchImpl)
      return failure(
        "not_connected",
        "Fetch transport is unavailable.",
        "transport_unavailable",
      );
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || timeoutMs > 120_000)
      return failure(
        "failed",
        "API timeout configuration is invalid.",
        "invalid_configuration",
      );
    let requestBody: BodyInit | undefined;
    if (body instanceof FormData) requestBody = body;
    else if (body !== undefined) {
      headers.set("Content-Type", "application/json");
      requestBody = JSON.stringify(body);
    }
    if (idempotencyKey) headers.set("Idempotency-Key", idempotencyKey);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetchImpl(url, {
        method,
        headers,
        body: requestBody,
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        signal: controller.signal,
      });
      if (!response.ok) {
        const status: ServiceFailureStatus =
          response.status === 401 || response.status === 403
            ? "auth_required"
            : "failed";
        const retryAfter = response.headers.get("Retry-After");
        const retryAfterSeconds =
          retryAfter && /^\d+$/.test(retryAfter)
            ? Number(retryAfter)
            : undefined;
        return {
          ok: false,
          status,
          error:
            response.status === 429
              ? "Too many requests. Please wait before trying again."
              : status === "auth_required"
                ? "Authentication or permission is required."
                : "The service could not confirm this request. Do not assume it was saved or sent.",
          code:
            response.status === 429
              ? "rate_limited"
              : status === "auth_required"
                ? "auth_required"
                : "http_error",
          httpStatus: response.status,
          ...(retryAfterSeconds !== undefined ? { retryAfterSeconds } : {}),
        };
      }
      let raw: unknown;
      try {
        raw = await response.json();
      } catch {
        return failure(
          "failed",
          "The service returned an invalid JSON response.",
          "invalid_response",
        );
      }
      try {
        return { ok: true, status: "connected", data: validate(raw) };
      } catch {
        return failure(
          "failed",
          "The service response did not match the required contract. Do not assume success.",
          "invalid_response",
        );
      }
    } catch {
      return failure(
        "failed",
        controller.signal.aborted
          ? "The request timed out. Its outcome is unknown; retry with the same idempotency key."
          : "The service could not be reached. Its outcome is unknown; do not assume success.",
        controller.signal.aborted ? "timeout" : "network_error",
      );
    } finally {
      clearTimeout(timeout);
    }
  }

  async function validated<T>(
    operation: () => Promise<ServiceResult<T>>,
  ): Promise<ServiceResult<T>> {
    try {
      return await operation();
    } catch (error) {
      return failure(
        "failed",
        error instanceof ContractValidationError
          ? error.message
          : "The request payload is invalid.",
        "invalid_payload",
      );
    }
  }

  return {
    configureAuth,
    /** Configuration only, not a health check. True does NOT mean the server is available. */
    isConfigured: (): boolean => {
      if (!enabled || !base.trim() || !fetchImpl) return false;
      try {
        approvedBase(base);
        return true;
      } catch {
        return false;
      }
    },
    submitConnection: (
      payload: ConnectionPayload,
    ): Promise<ServiceResult<ConnectionResult>> =>
      validated(async () => {
        const normalized = validateConnectionPayload(payload);
        const result = await request(
          "/connections",
          "POST",
          false,
          validateConnectionResult,
          normalized,
          normalized.idempotencyKey,
        );
        if (!result.ok && result.status === "not_connected")
          return {
            ...result,
            data: {
              storageStatus: "not_connected",
              smsStatus: normalized.requestSms
                ? "not_connected"
                : "not_requested",
              message: result.error,
            },
          };
        if (
          result.ok &&
          !normalized.requestSms &&
          ["queued", "sent", "delivered"].includes(result.data.smsStatus)
        )
          return failure(
            "failed",
            "The service returned messaging activity without an SMS request.",
            "invalid_response",
          );
        return result;
      }),
    /** Protected because status records may expose contact/messaging data. Future public receipts need a scoped server token. */
    getConnectionStatus: (id: string) =>
      validated(() =>
        request(
          `/connections/${resourceId(id)}/status`,
          "GET",
          true,
          validateConnectionResult,
        ),
      ),
    /** Public lead capture uses the same explicit storage/SMS consent boundary. */
    submitLead: (payload: LeadPayload) =>
      validated(() => {
        const normalized = validateLeadPayload(payload);
        return request(
          "/leads",
          "POST",
          false,
          validateLeadResult,
          normalized,
          normalized.idempotencyKey,
        );
      }),
    extractCard: (payload: CardExtractionPayload) =>
      validated(() => {
        if (
          !payload ||
          !(payload.image instanceof Blob) ||
          !["image/jpeg", "image/png", "image/webp"].includes(
            payload.image.type,
          ) ||
          payload.image.size < 1 ||
          payload.image.size > 10 * 1024 * 1024
        )
          throw new ContractValidationError(
            "Upload a JPEG, PNG, or WebP image of at most 10 MB.",
          );
        const form = new FormData();
        form.append("image", payload.image, "business-card");
        return request(
          "/card-extraction",
          "POST",
          true,
          validateCardExtractionResult,
          form,
        );
      }),
    getSession: () => request("/session", "GET", true, validateSessionRecord),
    listContacts: (options?: ListOptions) =>
      validated(() =>
        request(`/contacts${listQuery(options)}`, "GET", true, (value) =>
          validatePage(value, validateContactRecord),
        ),
      ),
    getContact: (id: string) =>
      validated(() =>
        request(
          `/contacts/${resourceId(id)}`,
          "GET",
          true,
          validateContactRecord,
        ),
      ),
    createContact: (draft: ContactDraft) =>
      validated(() =>
        request(
          "/contacts",
          "POST",
          true,
          validateContactRecord,
          validateContactDraft(draft),
        ),
      ),
    updateContact: (id: string, draft: ContactDraft) =>
      validated(() =>
        request(
          `/contacts/${resourceId(id)}`,
          "PATCH",
          true,
          validateContactRecord,
          validateContactDraft(draft),
        ),
      ),
    listFollowups: (options?: ListOptions) =>
      validated(() =>
        request(`/followups${listQuery(options)}`, "GET", true, (value) =>
          validatePage(value, validateFollowupRecord),
        ),
      ),
    getFollowup: (id: string) =>
      validated(() =>
        request(
          `/followups/${resourceId(id)}`,
          "GET",
          true,
          validateFollowupRecord,
        ),
      ),
    createFollowup: (draft: FollowupDraft) =>
      validated(() =>
        request(
          "/followups",
          "POST",
          true,
          validateFollowupRecord,
          validateFollowupDraft(draft),
        ),
      ),
    updateFollowup: (id: string, draft: FollowupDraft) =>
      validated(() =>
        request(
          `/followups/${resourceId(id)}`,
          "PATCH",
          true,
          validateFollowupRecord,
          validateFollowupDraft(draft),
        ),
      ),
    listWalkthroughs: (options?: ListOptions) =>
      validated(() =>
        request(`/walkthroughs${listQuery(options)}`, "GET", true, (value) =>
          validatePage(value, validateWalkthroughRecord),
        ),
      ),
    getWalkthrough: (id: string) =>
      validated(() =>
        request(
          `/walkthroughs/${resourceId(id)}`,
          "GET",
          true,
          validateWalkthroughRecord,
        ),
      ),
    createWalkthrough: (draft: WalkthroughDraft) =>
      validated(() =>
        request(
          "/walkthroughs",
          "POST",
          true,
          validateWalkthroughRecord,
          validateWalkthroughDraft(draft),
        ),
      ),
    updateWalkthrough: (id: string, draft: WalkthroughDraft) =>
      validated(() =>
        request(
          `/walkthroughs/${resourceId(id)}`,
          "PATCH",
          true,
          validateWalkthroughRecord,
          validateWalkthroughDraft(draft),
        ),
      ),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
export const apiClient = createApiClient();
export const services = apiClient;
/** Inject the existing provider's session-token getter; never place a service key in frontend code. */
export function configureAuth(getter?: AccessTokenGetter): void {
  apiClient.configureAuth(getter);
}
