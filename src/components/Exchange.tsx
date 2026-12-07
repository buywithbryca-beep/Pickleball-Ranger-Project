import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  MessageSquare,
  Phone,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  extractContact,
  extractCardIntroduction,
  normalizePhone,
  buildIntroductoryMessage,
  type ContactDraft,
} from "../lib/contact";
import { apiClient } from "../lib/services";
import { createSubmissionMemory } from "../lib/submission";
import type {
  Attribution,
  ConnectionResult,
  ConnectionSource,
  ConnectionPayload,
  LeadPayload,
} from "../lib/contracts";
import { profile, publicContactUrl } from "../config";
export function captureAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  const p = new URLSearchParams(window.location.search);
  return {
    utmSource: p.get("utm_source")?.slice(0, 500),
    utmMedium: p.get("utm_medium")?.slice(0, 500),
    utmCampaign: p.get("utm_campaign")?.slice(0, 500),
    utmTerm: p.get("utm_term")?.slice(0, 500),
    utmContent: p.get("utm_content")?.slice(0, 500),
    landingPage: window.location.pathname,
    referrer: document.referrer ? new URL(document.referrer).origin : undefined,
  };
}
function useTypewriter() {
  const sentence = "Enter your name and phone number...";
  const [text, setText] = useState(sentence);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let index = 0,
      delay: ReturnType<typeof setTimeout>;
    setText("");
    const type = () => {
      index++;
      setText(sentence.slice(0, index));
      if (index < sentence.length) delay = setTimeout(type, 45);
    };
    delay = setTimeout(type, 200);
    return () => clearTimeout(delay);
  }, []);
  return text;
}
const storageLabels = {
  not_connected: "Not saved · contact exchange unavailable",
  queued: "Received · waiting to be saved",
  stored: "Contact saved",
  failed: "Saving failed",
};
const smsLabels = {
  not_connected: "Not sent · messaging unavailable",
  not_requested: "No SMS requested",
  queued: "Queued · not delivered yet",
  sent: "Sent · delivery not confirmed",
  delivered: "Delivery confirmed",
  failed: "Message failed",
};
export function Exchange({
  initial,
  initialText = "",
  source = "contact_page",
  intent,
  leadMessage,
  compact = false,
  introduction,
}: {
  initial?: ContactDraft;
  initialText?: string;
  source?: ConnectionSource;
  intent?: LeadPayload["intent"];
  leadMessage?: string;
  compact?: boolean;
  introduction?: string;
}) {
  const [stage, setStage] = useState<"entry" | "review" | "result">(
    initial ? "review" : "entry",
  );
  const [raw, setRaw] = useState(initialText);
  const [confirmedIntroduction, setConfirmedIntroduction] = useState(introduction);
  const [draft, setDraft] = useState<ContactDraft>(
    initial || { name: "", phone: "" },
  );
  const [requestSms, setRequestSms] = useState(false),
    [consent, setConsent] = useState(false);
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ConnectionResult | null>(null);
  const submission = useRef(createSubmissionMemory<ConnectionPayload>());
  const placeholder = useTypewriter();
  const disclosure =
    "I agree to share my contact details with Sam for this connection.";
  async function submit(e: FormEvent) {
    e.preventDefault();
    setError("");
    const phone = normalizePhone(draft.phone);
    if (!draft.name.trim() || !phone) {
      setError("Please enter your name and a valid telephone number.");
      return;
    }
    if (!consent) {
      setError("Please confirm that Sam can receive your contact details.");
      return;
    }
    setBusy(true);
    const contact = {
      name: draft.name.trim(),
      phone,
      ...(draft.email?.trim() ? { email: draft.email.trim() } : {}),
    };
    const signature = JSON.stringify({
      contact,
      requestSms,
      consent,
      source,
      intent,
      leadMessage,
      introduction: confirmedIntroduction,
    });
    const payload = submission.current.get(signature, () => ({
      contact,
      ...(confirmedIntroduction?.trim() ? { message: confirmedIntroduction.trim() } : {}),
      requestSms,
      source,
      idempotencyKey: crypto.randomUUID(),
      attribution: captureAttribution(),
      consent: {
        contactStorage: consent,
        sms: requestSms,
        capturedAt: new Date().toISOString(),
        disclosure,
      },
    }));
    try {
      if (intent) {
        const response = await apiClient.submitLead({
          ...payload,
          intent,
          message: leadMessage,
        });
        if (response.ok) {
          setResult({
            id: response.data.id,
            storageStatus: response.data.status,
            smsStatus: "not_requested",
          });
        } else if (response.status === "not_connected") {
          setResult({
            storageStatus: "not_connected",
            smsStatus: requestSms ? "not_connected" : "not_requested",
          });
        } else {
          setError(response.error);
          setBusy(false);
          return;
        }
      } else {
        const response = await apiClient.submitConnection(payload);
        if (response.ok) setResult(response.data);
        else if (response.status === "not_connected")
          setResult(
            response.data || {
              storageStatus: "not_connected",
              smsStatus: requestSms ? "not_connected" : "not_requested",
            },
          );
        else {
          setError(response.error);
          setBusy(false);
          return;
        }
      }
      setStage("result");
    } catch {
      setError(
        "The request could not be confirmed. Please do not assume your details were saved or a message was sent.",
      );
    } finally {
      setBusy(false);
    }
  }
  async function refreshStatus() {
    if (!result?.id) return;
    setBusy(true);
    setError("");
    const response = await apiClient.getConnectionStatus(result.id);
    if (response.ok) setResult(response.data);
    else
      setError(
        response.status === "auth_required"
          ? "Delivery confirmation isn’t available on this page yet. A sent message is not proof of delivery."
          : response.error,
      );
    setBusy(false);
  }
  if (stage === "entry")
    return (
      <div className="exchange">
        <p>
          A simple introduction. Leave your name and number, then check the
          details before sharing.
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const contact = compact ? extractCardIntroduction(raw) : extractContact(raw);
            if (contact) {
              submission.current.clear();
              setDraft(contact);
              setStage("review");
              setError("");
            } else
              setError(
                "I couldn’t find one clear name and phone number. Try “Michael 587 555 0142”, or enter them separately.",
              );
          }}
        >
          <label className="field-label" htmlFor="exchange-text">
            Your name and phone number
          </label>
          <div className="exchange-input">
            <textarea
              id="exchange-text"
              value={raw}
              onChange={(e) => {
                setRaw(e.target.value);
                if (introduction !== undefined) setConfirmedIntroduction(e.target.value);
              }}
              placeholder={placeholder}
              maxLength={1000}
              rows={2}
              required
              autoComplete="off"
            />
            <button type="submit" aria-label="Review your details">
              <ArrowRight size={21} />
            </button>
          </div>
          {error && (
            <p role="alert" className="error">
              {error}
            </p>
          )}
          <button
            type="button"
            className="quiet-button"
            onClick={() => {
              setStage("review");
              setError("");
            }}
          >
            Enter details separately
          </button>
        </form>
        <p className="privacy-note">
          <ShieldCheck size={15} /> Nothing is shared until you confirm.
        </p>
      </div>
    );
  if (stage === "result" && result)
    return (
      <div className="exchange-result" aria-live="polite">
        <div
          className={`result-icon ${result.storageStatus === "stored" ? "success" : ""}`}
        >
          {result.storageStatus === "stored" ? <Check /> : <MessageSquare />}
        </div>
        <h3>
          {result.storageStatus === "stored"
            ? "You’re connected."
            : result.storageStatus === "queued"
              ? "Your request was received."
              : "Let’s connect another way."}
        </h3>
        <p>
          {result.storageStatus === "not_connected"
            ? "Contact exchange is unavailable right now. Your details have not been saved and no automatic message has been sent."
            : "Here is the latest confirmation for your request."}
        </p>
        <div className="status-lines">
          <div>
            <span>Connection</span>
            <strong>{storageLabels[result.storageStatus]}</strong>
          </div>
          <div>
            <span>Message</span>
            <strong>{smsLabels[result.smsStatus]}</strong>
          </div>
        </div>
        {error && (
          <p role="alert" className="error">
            {error}
          </p>
        )}
        {result.id && !intent && (
          <button
            className="quiet-button"
            onClick={refreshStatus}
            disabled={busy}
          >
            <RefreshCw size={15} /> Check latest status
          </button>
        )}
        <a className="button steel" href={`sms:${profile.phone}`}>
          Text Sam directly <Phone size={16} />
        </a>
        <button
          className="quiet-button"
          onClick={() => {
            setStage("review");
            setError("");
          }}
        >
          Back to your details
        </button>
      </div>
    );
  const message = `Hey ${draft.name.trim().split(" ")[0] || "there"}, great meeting you! Here's my digital contact card so you have all my information. Let's stay connected. — Sam`;
  let preview = message;
  try {
    preview = buildIntroductoryMessage(message, publicContactUrl());
  } catch {
    /* Absolute URL is resolved in the browser before any send. */
  }
  return (
    <form className="exchange review-form" onSubmit={submit}>
      <button
        type="button"
        className="quiet-button"
        onClick={() => setStage("entry")}
      >
        <ChevronLeft size={15} /> Back
      </button>
      {!compact && (
        <p>Make sure this is you. You can edit anything before continuing.</p>
      )}
      <label className="field">
        Your name
        <input
          value={draft.name}
          onChange={(e) => {
            submission.current.clear();
            setDraft({ ...draft, name: e.target.value });
          }}
          autoComplete="name"
          maxLength={200}
          required
        />
      </label>
      <label className="field">
        Phone number
        <input
          type="tel"
          value={draft.phone}
          onChange={(e) => {
            submission.current.clear();
            setDraft({ ...draft, phone: e.target.value });
          }}
          autoComplete="tel"
          maxLength={120}
          required
        />
      </label>
      {draft.email && (
        <label className="field">
          Email
          <input
            type="email"
            value={draft.email}
            onChange={(e) => {
              submission.current.clear();
              setDraft({ ...draft, email: e.target.value });
            }}
            maxLength={254}
          />
        </label>
      )}
      {confirmedIntroduction && (
        <details className="card-introduction-review">
          <summary>Your introduction</summary>
          <p>{confirmedIntroduction}</p>
        </details>
      )}
      <label className="check-field">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => {
            submission.current.clear();
            setConsent(e.target.checked);
          }}
        />{" "}
        <span>{disclosure}</span>
      </label>
      {!intent && (
        <label className="check-field">
          <input
            type="checkbox"
            checked={requestSms}
            onChange={(e) => {
              submission.current.clear();
              setRequestSms(e.target.checked);
            }}
          />
          <span>
            Text me Sam’s contact card. I agree to receive this introductory
            SMS. Message and data rates may apply.
          </span>
        </label>
      )}
      {requestSms && (
        <div className="message-preview">
          <span className="eyebrow">MESSAGE PREVIEW</span>
          <p>{preview}</p>
        </div>
      )}
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <button className="button steel full-width" disabled={busy} type="submit">
        {busy
          ? "Confirming…"
          : intent
            ? "Send your enquiry"
            : "Confirm & connect"}{" "}
        <ArrowRight size={17} />
      </button>
      {!compact && (
        <p className="privacy-note">
          Your details are used for this connection. An SMS is only requested if
          you opt in.
        </p>
      )}
    </form>
  );
}
