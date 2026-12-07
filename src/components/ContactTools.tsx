import { useEffect, useRef, useState, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Camera, Upload, ArrowRight, Download, Share2 } from "lucide-react";
import { Dialog } from "./Dialog";
import { Exchange } from "./Exchange";
import { profile, publicContactUrl, publicSiteUrl } from "../config";
import { createSamVCard, parseVCard, type ContactDraft } from "../lib/contact";
import { apiClient } from "../lib/services";
export function SaveContact({
  share = false,
  className = "button steel",
  onStatus,
  id,
  iconOnly = false,
  icon,
}: {
  share?: boolean;
  className?: string;
  onStatus?: (text: string) => void;
  id?: string;
  iconOnly?: boolean;
  icon?: ReactNode;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function save() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/media/sam-vcard.jpg");
      if (!response.ok) throw new Error("Photo unavailable");
      const blob = await response.blob();
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
      const card = createSamVCard(
        { ...profile, website: publicSiteUrl() },
        base64,
      );
      const file = new File([card], "Sam-Wolves.vcf", {
        type: "text/vcard;charset=utf-8",
      });
      if (share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: "Sam Wolves",
          text: "Sam’s contact information",
        });
        onStatus?.("Contact file shared.");
      } else {
        const url = URL.createObjectURL(file),
          a = document.createElement("a");
        a.href = url;
        a.download = "Sam-Wolves.vcf";
        document.body.append(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30_000);
        onStatus?.(
          "Contact file downloaded. Open it to save Sam in your contacts.",
        );
      }
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return;
      const text =
        "The contact file couldn’t be prepared. Please try again or contact Sam directly.";
      setError(text);
      onStatus?.(text);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        id={id}
        className={className}
        onClick={save}
        disabled={busy}
        aria-label={share ? "Share my contact (.vcf)" : "Save Contact"}
      >
        {iconOnly ? (
          icon || <Share2 size={34} />
        ) : (
          <>
            {share ? <Share2 size={18} /> : <Download size={18} />}
            {busy
              ? "Preparing contact…"
              : share
                ? "Share contact file"
                : "Save Contact"}
          </>
        )}
      </button>
      {error && !onStatus && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </>
  );
}
export function QrDialog({ onClose }: { onClose: () => void }) {
  const [url, setUrl] = useState("");
  const [status, setStatus] = useState("");
  useEffect(() => setUrl(publicContactUrl()), []);
  return (
    <Dialog title="Let’s stay connected." onClose={onClose} full>
      <div className="qr-content">
        <p>
          Scan to save Sam’s contact.
          <br />
          No login. No app. Just a connection.
        </p>
        <div className="qr-code">
          {url && (
            <QRCodeSVG
              value={url}
              size={320}
              bgColor="#ffffff"
              fgColor="#000000"
              level="H"
              marginSize={4}
              title="Sam Wolves public contact page QR code"
            />
          )}
        </div>
        <strong>Sam Wolves</strong>
        <span>CALGARY REAL ESTATE</span>
        <p className="qr-url">{url}</p>
        <button
          className="button steel"
          onClick={async () => {
            try {
              if (navigator.share)
                await navigator.share({ title: "Sam Wolves", url });
              else {
                await navigator.clipboard.writeText(url);
                setStatus("Contact link copied.");
              }
            } catch (e) {
              if (!(e instanceof Error && e.name === "AbortError"))
                setStatus(
                  "Copy or share is unavailable. You can use the link above.",
                );
            }
          }}
        >
          <Share2 size={17} /> Share contact link
        </button>
        <p aria-live="polite" className="privacy-note">
          {status}
        </p>
      </div>
    </Dialog>
  );
}
export function ImportDialog({ onClose }: { onClose: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState<ContactDraft | undefined>(),
    [error, setError] = useState("");
  return (
    <Dialog
      title={draft ? "Review imported contact" : "Import a contact"}
      onClose={onClose}
    >
      {draft ? (
        <Exchange initial={draft} source="vcard_import" />
      ) : (
        <>
          <p>
            Choose one .vcf contact file. You’ll review the details before
            sharing them with Sam.
          </p>
          <input
            className="sr-only"
            ref={input}
            type="file"
            accept=".vcf,text/vcard,text/x-vcard"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              try {
                if (file.size > 5 * 1024 * 1024)
                  throw new Error(
                    "Please choose a contact file smaller than 5 MB.",
                  );
                setDraft(parseVCard(await file.text()));
              } catch (err) {
                setError(
                  err instanceof Error
                    ? err.message
                    : "That contact file could not be read.",
                );
              }
              e.target.value = "";
            }}
          />
          <button
            className="upload-zone"
            onClick={() => input.current?.click()}
          >
            <Upload size={28} />
            <strong>Choose a contact file</strong>
            <span>.vcf · one contact · up to 5 MB</span>
          </button>
          <p className="privacy-note">
            The file is read on your device, not uploaded.
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
        </>
      )}
    </Dialog>
  );
}
export function ScannerDialog({ onClose }: { onClose: () => void }) {
  const camera = useRef<HTMLInputElement>(null),
    upload = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File>(),
    [preview, setPreview] = useState(""),
    [draft, setDraft] = useState<ContactDraft>(),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [consent, setConsent] = useState(false);
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function select(value?: File) {
    if (!value) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(value.type) ||
      value.size > 10 * 1024 * 1024
    ) {
      setError("Choose a JPEG, PNG, or WebP image up to 10 MB.");
      return;
    }
    setError("");
    setFile(value);
  }
  async function extract() {
    if (!file || !consent) return;
    setBusy(true);
    setError("");
    const result = await apiClient.extractCard({ image: file });
    if (result.ok) setDraft(result.data.contact);
    else
      setError(
        result.status === "not_connected"
          ? "Card reading isn’t available right now. The image has not been uploaded. You can enter the contact details below."
          : result.status === "auth_required"
            ? result.httpStatus
              ? "The service rejected account access. Card extraction was not confirmed; the image may have reached the service."
              : "Please sign in through your connected workspace before uploading a business card. The image has not been uploaded."
            : result.error,
      );
    setBusy(false);
  }
  return (
    <Dialog
      title={draft ? "Review card details" : "Scan a business card"}
      onClose={onClose}
    >
      {draft ? (
        <Exchange initial={draft} source="business_card" />
      ) : (
        <>
          <p>
            Take a clear photo of a business card, or choose an image from your
            device.
          </p>
          <input
            className="sr-only"
            ref={camera}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            onChange={(e) => select(e.target.files?.[0])}
          />
          <input
            className="sr-only"
            ref={upload}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => select(e.target.files?.[0])}
          />
          {preview ? (
            <img
              className="scan-preview"
              src={preview}
              alt="Selected business card, only visible on your device"
            />
          ) : (
            <div className="scan-frame">
              <Camera size={42} strokeWidth={1} />
              <span>Position the card inside the frame</span>
            </div>
          )}
          <div className="two-buttons">
            <button
              className="button steel"
              onClick={() => camera.current?.click()}
            >
              <Camera size={17} /> Use camera
            </button>
            <button
              className="button outline"
              onClick={() => upload.current?.click()}
            >
              <Upload size={17} /> Choose image
            </button>
          </div>
          {file && (
            <>
              <label className="check-field">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                />
                <span>
                  I have permission to upload this card for contact extraction.
                </span>
              </label>
              <button
                className="button steel full-width"
                disabled={busy || !consent}
                onClick={extract}
              >
                {busy ? "Reading…" : "Read card details"}{" "}
                <ArrowRight size={17} />
              </button>
            </>
          )}
          {error && (
            <p className="notice" role="status">
              {error}
            </p>
          )}
          <details className="manual-details">
            <summary>Enter contact details instead</summary>
            <Exchange source="business_card" />
          </details>
          <p className="privacy-note">
            No image is sent unless you explicitly request card reading.
          </p>
        </>
      )}
    </Dialog>
  );
}
