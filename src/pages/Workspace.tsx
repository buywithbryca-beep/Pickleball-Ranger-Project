import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Building2,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  FileText,
  ImagePlus,
  LayoutDashboard,
  LockKeyhole,
  Moon,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  X,
} from "lucide-react";
import { Dialog } from "../components/Dialog";
import { profile } from "../config";
import { apiClient } from "../lib/services";

const navigation = [
  { href: "/workspace", label: "Overview", icon: LayoutDashboard },
  {
    href: "/workspace/walkthrough",
    label: "Property walkthrough",
    icon: ClipboardList,
  },
  { href: "/workspace/contacts", label: "Personal contacts", icon: Users },
  { href: "/workspace/follow-ups", label: "Follow-ups", icon: CalendarDays },
];
const exampleContacts = [
  {
    name: "Jordan Morgan",
    initials: "JM",
    email: "jordan@example.com",
    phone: "+1 (403) 555-0101",
    focus: "First-time buyer",
    source: "Digital card",
    status: "New",
    note: "Example: interested in a two-bedroom home near the city centre.",
  },
  {
    name: "Taylor Chen",
    initials: "TC",
    email: "taylor@example.com",
    phone: "+1 (403) 555-0102",
    focus: "Selling a home",
    source: "Website",
    status: "Active",
    note: "Example: exploring a spring sale and preparing a property checklist.",
  },
  {
    name: "Alex Bennett",
    initials: "AB",
    email: "alex@example.com",
    phone: "+1 (403) 555-0103",
    focus: "Investment property",
    source: "Introduction",
    status: "Active",
    note: "Example: comparing neighbourhoods and long-term ownership costs.",
  },
  {
    name: "Casey Patel",
    initials: "CP",
    email: "casey@example.com",
    phone: "+1 (403) 555-0104",
    focus: "Next home",
    source: "Digital card",
    status: "New",
    note: "Example: looking for more space and a shorter commute.",
  },
];
type ExampleContact = (typeof exampleContacts)[number];
const exampleFollowups = [
  {
    title: "Talk through the buying checklist",
    contact: "Jordan Morgan",
    due: "Example · Monday, 10:00 AM",
    channel: "Call",
    status: "Scheduled",
  },
  {
    title: "Prepare a property presentation plan",
    contact: "Taylor Chen",
    due: "Example · Tuesday, 2:30 PM",
    channel: "Meeting",
    status: "Draft",
  },
  {
    title: "Share neighbourhood considerations",
    contact: "Alex Bennett",
    due: "Example · Previous week",
    channel: "Email",
    status: "Completed",
  },
];

function Overview() {
  return (
    <>
      <section
        className="workspace-stats"
        aria-label="Example workspace statistics"
      >
        {[
          {
            icon: Users,
            value: "04",
            label: "Example contacts",
            detail: "A preview of your contact list",
          },
          {
            icon: CalendarDays,
            value: "03",
            label: "Example follow-ups",
            detail: "No reminders are scheduled",
          },
          {
            icon: Building2,
            value: "01",
            label: "Example property",
            detail: "No property records are connected",
          },
        ].map(({ icon: Icon, value, label, detail }) => (
          <article className="workspace-panel" key={label}>
            <Icon size={22} aria-hidden="true" />
            <span className="eyebrow">{label}</span>
            <strong>{value}</strong>
            <p>{detail}</p>
          </article>
        ))}
      </section>
      <div className="workspace-grid">
        <section className="workspace-panel workspace-feature">
          <span className="eyebrow">
            A little structure. A clearer next step.
          </span>
          <h2>
            Good notes make
            <br />
            great next moves.
          </h2>
          <p>
            Bring the property details, room observations, and your own photos
            together in a walkthrough draft.
          </p>
          <a className="button steel" href="/workspace/walkthrough">
            Start a walkthrough <ArrowRight size={18} />
          </a>
          <div className="workspace-property-art" aria-hidden="true">
            <Building2 size={94} strokeWidth={1} />
            <span>PROPERTY WALKTHROUGH</span>
          </div>
          <p className="workspace-caption">
            Local drafting only. Nothing saved or analysed.
          </p>
        </section>
        <section className="workspace-panel">
          <div className="workspace-panel-heading">
            <div>
              <span className="eyebrow">Example agenda</span>
              <h2>Next on the list</h2>
            </div>
            <a
              href="/workspace/follow-ups"
              aria-label="View example follow-ups"
            >
              <ArrowRight size={20} />
            </a>
          </div>
          {exampleFollowups.slice(0, 2).map((item) => (
            <div className="workspace-list-item" key={item.title}>
              <span className="workspace-item-icon">
                <CalendarDays size={19} />
              </span>
              <div>
                <strong>{item.title}</strong>
                <p>
                  {item.contact} · {item.channel}
                </p>
                <small>{item.due}</small>
              </div>
              <span className={`status-pill ${item.status.toLowerCase()}`}>
                {item.status}
              </span>
            </div>
          ))}
          <p className="workspace-caption">
            Illustrative tasks, not live appointments or reminders.
          </p>
        </section>
        <section className="workspace-panel">
          <div className="workspace-panel-heading">
            <div>
              <span className="eyebrow">People, not a pipeline</span>
              <h2>Recent example contacts</h2>
            </div>
            <a href="/workspace/contacts">
              View all <ChevronRight size={16} />
            </a>
          </div>
          {exampleContacts.slice(0, 3).map((contact) => (
            <a
              className="workspace-list-item"
              href="/workspace/contacts"
              key={contact.name}
            >
              <span className="workspace-avatar">{contact.initials}</span>
              <div>
                <strong>{contact.name}</strong>
                <p>{contact.focus}</p>
              </div>
              <span className={`status-pill ${contact.status.toLowerCase()}`}>
                {contact.status}
              </span>
            </a>
          ))}
        </section>
        <section className="workspace-panel">
          <span className="workspace-item-icon">
            <ShieldCheck size={24} />
          </span>
          <span className="eyebrow">Your workspace, your information</span>
          <h2>A preview. Not a connected account.</h2>
          <p>
            Explore the workflow before connecting your existing services. This
            preview cannot access your contacts, send messages, or run KDABRA
            analysis.
          </p>
          <a className="button outline" href="/workspace/walkthrough">
            Try a local draft <ArrowRight size={17} />
          </a>
        </section>
      </div>
    </>
  );
}

function Contacts() {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<ExampleContact | null>(null);
  const close = useCallback(() => setSelected(null), []);
  const contacts = exampleContacts.filter((contact) =>
    `${contact.name} ${contact.email} ${contact.focus} ${contact.source}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <section className="workspace-panel">
      <div className="workspace-panel-heading">
        <div>
          <h2>A place for every conversation.</h2>
          <p>Fictional contacts shown for illustration only.</p>
        </div>
        <label className="field workspace-search">
          <span>Search example contacts</span>
          <div>
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={200}
              placeholder="Search name or interest"
            />
          </div>
        </label>
      </div>
      <div className="contact-table-wrap">
        <table className="contact-table">
          <caption className="workspace-caption">
            Example contacts · {contacts.length} shown · not connected to your
            account
          </caption>
          <thead>
            <tr>
              <th scope="col">Contact</th>
              <th scope="col">Interest</th>
              <th scope="col">Source</th>
              <th scope="col">Status</th>
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {contacts.map((contact) => (
              <tr key={contact.email}>
                <td>
                  <button
                    className="workspace-contact-link"
                    onClick={() => setSelected(contact)}
                  >
                    <span className="workspace-avatar">{contact.initials}</span>
                    <span>
                      <strong>{contact.name}</strong>
                      <small>{contact.email}</small>
                    </span>
                  </button>
                </td>
                <td>{contact.focus}</td>
                <td>{contact.source}</td>
                <td>
                  <span
                    className={`status-pill ${contact.status.toLowerCase()}`}
                  >
                    {contact.status}
                  </span>
                </td>
                <td>
                  <button
                    className="icon-button"
                    aria-label={`View example details for ${contact.name}`}
                    onClick={() => setSelected(contact)}
                  >
                    <ChevronRight size={19} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!contacts.length && (
        <div className="empty-state">
          <Search size={28} />
          <h3>No example contacts match</h3>
          <p>Try another name, interest, or source.</p>
          <button className="button outline" onClick={() => setQuery("")}>
            Clear search
          </button>
        </div>
      )}
      {selected && (
        <Dialog title={selected.name} onClose={close}>
          <p className="workspace-notice">
            Example contact · no real contact record
          </p>
          <dl className="workspace-details">
            <dt>Email</dt>
            <dd>{selected.email}</dd>
            <dt>Phone</dt>
            <dd>{selected.phone}</dd>
            <dt>Interest</dt>
            <dd>{selected.focus}</dd>
            <dt>Source</dt>
            <dd>{selected.source}</dd>
            <dt>Example notes</dt>
            <dd>{selected.note}</dd>
          </dl>
          <p>
            No editing, messaging, or account permissions are available in this
            preview.
          </p>
          <button className="button outline" onClick={close}>
            Close details
          </button>
        </Dialog>
      )}
    </section>
  );
}

function FollowupDraft({ onClose }: { onClose: () => void }) {
  const [ready, setReady] = useState(false);
  const [draft, setDraft] = useState({
    contact: exampleContacts[0].name,
    title: "",
    due: "",
    notes: "",
  });
  function update(key: keyof typeof draft, value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setReady(false);
  }
  return (
    <Dialog title="New follow-up · local draft" onClose={onClose}>
      <p className="workspace-notice">
        Preview only. Nothing will be saved, sent, or scheduled.
      </p>
      <form
        className="walkthrough-form"
        onSubmit={(event) => {
          event.preventDefault();
          setReady(true);
        }}
      >
        <label className="field">
          <span>Example contact</span>
          <select
            value={draft.contact}
            onChange={(event) => update("contact", event.target.value)}
          >
            {exampleContacts.map((contact) => (
              <option key={contact.name}>{contact.name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Follow-up title</span>
          <input
            value={draft.title}
            onChange={(event) => update("title", event.target.value)}
            required
            maxLength={300}
            pattern=".*\S.*"
            placeholder="What would you like to follow up on?"
          />
        </label>
        <label className="field">
          <span>Proposed date and time</span>
          <input
            type="datetime-local"
            value={draft.due}
            onChange={(event) => update("due", event.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>Notes</span>
          <textarea
            value={draft.notes}
            onChange={(event) => update("notes", event.target.value)}
            maxLength={5000}
            rows={3}
            placeholder="A little context for your next conversation"
          />
        </label>
        {ready && (
          <div className="workspace-notice" role="status">
            <Check size={18} />
            <div>
              <strong>
                Draft ready on this device · not saved or scheduled
              </strong>
              <p>
                {draft.title} · {draft.contact}
              </p>
              <p>
                Closing this dialog discards the draft. No notification will be
                sent.
              </p>
            </div>
          </div>
        )}
        <div className="workspace-actions">
          <button className="button steel" type="submit">
            Prepare local draft <ArrowRight size={17} />
          </button>
          <button className="button outline" type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </form>
    </Dialog>
  );
}

function Followups() {
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const items = exampleFollowups.filter(
    (item) => filter === "All" || item.status === filter,
  );
  return (
    <section className="workspace-panel">
      <div className="workspace-panel-heading">
        <div>
          <h2>Keep the next conversation in sight.</h2>
          <p>Example tasks only. No live scheduling or messaging.</p>
        </div>
        <button className="button steel" onClick={() => setOpen(true)}>
          <Plus size={18} />
          New follow-up
        </button>
      </div>
      <label className="field workspace-filter">
        <span>Filter example status</span>
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          {["All", "Scheduled", "Draft", "Completed"].map((status) => (
            <option key={status}>{status}</option>
          ))}
        </select>
      </label>
      <div className="workspace-followups">
        {items.map((item) => (
          <article className="workspace-list-item" key={item.title}>
            <span className="workspace-item-icon">
              {item.status === "Completed" ? (
                <Check size={22} />
              ) : (
                <CalendarDays size={22} />
              )}
            </span>
            <div>
              <h3>{item.title}</h3>
              <p>
                {item.contact} · {item.channel}
              </p>
              <small>{item.due}</small>
            </div>
            <span className={`status-pill ${item.status.toLowerCase()}`}>
              {item.status}
            </span>
          </article>
        ))}
      </div>
      {!items.length && (
        <div className="empty-state">
          <CalendarDays size={28} />
          <h3>No examples with this status</h3>
          <p>Choose another filter to see the sample tasks.</p>
        </div>
      )}
      <p className="workspace-caption">
        “Scheduled” and “Completed” describe fictional examples, not actual
        service activity.
      </p>
      {open && <FollowupDraft onClose={close} />}
    </section>
  );
}

type Photo = { file: File; url: string };
function Walkthrough() {
  const [draft, setDraft] = useState({
    address: "",
    beds: "3",
    baths: "2",
    condition: "Good",
    notes: "",
  });
  const [photos, setPhotos] = useState<Photo[]>([]);
  const photoUrls = useRef<string[]>([]);
  const [ready, setReady] = useState(false);
  const [consent, setConsent] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(
    () => () => {
      photoUrls.current.forEach((url) => URL.revokeObjectURL(url));
    },
    [],
  );
  function update(key: keyof typeof draft, value: string) {
    setDraft((previous) => ({ ...previous, [key]: value }));
    setReady(false);
    setFeedback("");
  }
  function choosePhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!files.length) return;
    if (
      files.length + photos.length > 6 ||
      files.some(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size < 1 ||
          file.size > 5 * 1024 * 1024,
      )
    ) {
      setFeedback(
        "Choose up to 6 JPEG, PNG, or WebP photos, each at most 5 MB. No files were added.",
      );
      return;
    }
    const added = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    photoUrls.current.push(...added.map((photo) => photo.url));
    setPhotos((previous) => [...previous, ...added]);
    setReady(false);
    setFeedback("");
  }
  function removePhoto(url: string) {
    URL.revokeObjectURL(url);
    photoUrls.current = photoUrls.current.filter((item) => item !== url);
    setPhotos((previous) => previous.filter((photo) => photo.url !== url));
    setReady(false);
    setFeedback("");
  }
  function prepare(event: FormEvent) {
    event.preventDefault();
    setReady(true);
    setFeedback("");
  }
  async function submitDraft() {
    const unavailable =
      "Sign-in unavailable right now. Your draft has not been saved";
    if (!ready || busy) return;
    if (!apiClient.isConfigured()) {
      setFeedback(unavailable);
      return;
    }
    if (!consent) {
      setFeedback(
        "Please give permission to send the text draft before attempting to save. Preparing a local draft does not require permission.",
      );
      return;
    }
    setBusy(true);
    setFeedback("Checking access through the configured service…");
    try {
      const session = await apiClient.getSession();
      if (!session.ok) {
        setFeedback(
          session.status === "auth_required" ||
            session.status === "not_connected"
            ? unavailable
            : `${session.error} Your draft remains on this device.`,
        );
        return;
      }
      const result = await apiClient.createWalkthrough({
        title: `Walkthrough: ${draft.address.trim()}`.slice(0, 300),
        propertyAddress: draft.address.trim(),
        status: "draft",
        notes: `Bedrooms: ${draft.beds}\nBathrooms: ${draft.baths}\nCondition: ${draft.condition}\nRoom notes:\n${draft.notes}\nPhotos are local only and were not uploaded.`,
      });
      setFeedback(
        result.ok
          ? "The connected service confirmed this text draft was saved. Photos were not uploaded. No analysis was requested."
          : result.status === "auth_required" ||
              result.status === "not_connected"
            ? unavailable
            : `${result.error} No saved outcome has been confirmed.`,
      );
    } catch {
      setFeedback(
        "The service could not confirm this request. Do not assume the draft was saved.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="workspace-grid walkthrough-grid">
      <section className="workspace-panel">
        <span className="eyebrow">Property walkthrough</span>
        <h2>Start with what you see.</h2>
        <p>
          Capture the essentials and prepare a local draft. No valuation,
          report, or AI analysis is performed.
        </p>
        <form className="walkthrough-form" onSubmit={prepare}>
          <fieldset disabled={busy}>
            <legend>Property details</legend>
            <label className="field">
              <span>Property address</span>
              <input
                value={draft.address}
                onChange={(event) => update("address", event.target.value)}
                required
                maxLength={1000}
                pattern=".*\S.*"
                autoComplete="off"
                placeholder="Street address, city, province"
              />
            </label>
            <div className="workspace-field-row">
              <label className="field">
                <span>Bedrooms</span>
                <input
                  type="number"
                  value={draft.beds}
                  onChange={(event) => update("beds", event.target.value)}
                  required
                  min={0}
                  max={30}
                  step={1}
                />
              </label>
              <label className="field">
                <span>Bathrooms</span>
                <input
                  type="number"
                  value={draft.baths}
                  onChange={(event) => update("baths", event.target.value)}
                  required
                  min={0}
                  max={30}
                  step={0.5}
                />
              </label>
            </div>
            <label className="field">
              <span>Overall condition</span>
              <select
                value={draft.condition}
                onChange={(event) => update("condition", event.target.value)}
              >
                {[
                  "Excellent",
                  "Good",
                  "Fair",
                  "Needs work",
                  "Not assessed",
                ].map((condition) => (
                  <option key={condition}>{condition}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Room notes</span>
              <textarea
                value={draft.notes}
                onChange={(event) => update("notes", event.target.value)}
                maxLength={10000}
                rows={5}
                placeholder="Kitchen, living spaces, bedrooms… What stands out?"
              />
              <small>
                {draft.notes.length.toLocaleString()} / 10,000 characters
              </small>
            </label>
            <label className="field workspace-upload">
              <ImagePlus size={26} aria-hidden="true" />
              <span>Add property photos</span>
              <small>
                Up to 6 JPEG, PNG, or WebP images · 5 MB each · device only
              </small>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={choosePhotos}
              />
            </label>
            {!!photos.length && (
              <div className="workspace-photo-grid">
                {photos.map((photo, index) => (
                  <figure key={photo.url}>
                    <img
                      src={photo.url}
                      alt={`Selected property photo ${index + 1}: ${photo.file.name}`}
                    />
                    <figcaption>{photo.file.name}</figcaption>
                    <button
                      className="icon-button"
                      type="button"
                      aria-label={`Remove photo ${index + 1}`}
                      onClick={() => removePhoto(photo.url)}
                    >
                      <X size={16} />
                    </button>
                  </figure>
                ))}
              </div>
            )}
            <button className="button steel" type="submit">
              Prepare walkthrough <ArrowRight size={18} />
            </button>
            <p className="workspace-caption">
              Your draft lives in this page’s memory. Leaving or refreshing
              discards it.
            </p>
          </fieldset>
        </form>
      </section>
      <aside
        className="workspace-panel walkthrough-review"
        aria-label="Walkthrough draft review"
      >
        <span className="eyebrow">Review your draft</span>
        {ready ? (
          <>
            <span className="workspace-item-icon">
              <Check size={24} />
            </span>
            <h2>Ready for a second look.</h2>
            <p className="workspace-notice">
              Draft ready on this device · not saved or analysed
            </p>
            <dl className="workspace-details">
              <dt>Property</dt>
              <dd>{draft.address}</dd>
              <dt>Layout</dt>
              <dd>
                {draft.beds} beds · {draft.baths} baths
              </dd>
              <dt>Condition</dt>
              <dd>{draft.condition}</dd>
              <dt>Room notes</dt>
              <dd className="workspace-note-text">
                {draft.notes || "No room notes added."}
              </dd>
              <dt>Photos</dt>
              <dd>{photos.length} local photos · not uploaded</dd>
            </dl>
            <label className="field workspace-consent">
              <input
                type="checkbox"
                checked={consent}
                disabled={busy}
                onChange={(event) => setConsent(event.target.checked)}
              />
              <span>
                I allow this text draft to be sent to my configured workspace
                after my real account access is checked. Photos stay here.
              </span>
            </label>
            <button
              className="button outline"
              type="button"
              disabled={busy}
              onClick={submitDraft}
            >
              <LockKeyhole size={17} />
              {busy ? "Checking workspace…" : "Save to connected workspace"}
            </button>
          </>
        ) : (
          <div className="empty-state">
            <FileText size={42} strokeWidth={1.3} />
            <h2>The details come first.</h2>
            <p>
              Add an address and observations, then prepare your walkthrough to
              review it here.
            </p>
            <span className="status-pill">Local draft only</span>
          </div>
        )}
        {feedback && (
          <p className="workspace-notice" role="status">
            {feedback}
          </p>
        )}
        <div className="workspace-review-note">
          <ShieldCheck size={19} />
          <p>
            Preview has no account permissions. Saving requires a configured
            service and real authentication. KDABRA analysis is not connected.
          </p>
        </div>
      </aside>
    </div>
  );
}

export function Workspace({ path }: { path: string }) {
  const route = navigation.find((item) => item.href === path) ?? navigation[0];
  const [dark, setDark] = useState(false);
  const [accessOpen, setAccessOpen] = useState(false);
  const closeAccess = useCallback(() => setAccessOpen(false), []);
  return (
    <div
      className={`workspace ${dark ? "theme-dark" : "theme-light"}`}
      data-theme={dark ? "dark" : "light"}
    >
      <aside className="workspace-sidebar">
        <a className="workspace-brand" href="/">
          <span className="workspace-brand-mark">
            SW<span>°</span>
          </span>
          <span>
            {profile.name}
            <small>PERSONAL WORKSPACE</small>
          </span>
        </a>
        <span className="eyebrow">Workspace</span>
        <nav aria-label="Workspace navigation">
          {navigation.map(({ href, label, icon: Icon }) => (
            <a
              key={href}
              href={href}
              className={path === href ? "active" : ""}
              aria-current={path === href ? "page" : undefined}
            >
              <Icon size={19} />
              <span>{label}</span>
            </a>
          ))}
        </nav>
        <div className="workspace-sidebar-bottom">
          <button
            className="workspace-kdabra"
            onClick={() => setAccessOpen(true)}
          >
            <Sparkles size={20} />
            <span>
              <strong>KDABRA Lite</strong>
              <small>Explore the workspace preview</small>
            </span>
            <LockKeyhole size={16} />
          </button>
          <p>Preview mode · no account permissions</p>
          <a href="/">
            <ArrowLeft size={17} />
            Back to website
          </a>
          <div className="workspace-user">
            <span className="workspace-avatar">SW</span>
            <span>
              {profile.name}
              <small>Preview, not signed in</small>
            </span>
          </div>
        </div>
      </aside>
      <div className="workspace-main">
        <header className="workspace-topbar">
          <div>
            <span>Workspace</span>
            <ChevronRight size={15} />
            <strong>{route.label}</strong>
          </div>
          <div className="workspace-actions">
            <span className="status-pill preview">
              <span className="workspace-status-dot" />
              Preview workspace
            </span>
            <button
              className="icon-button"
              aria-label={`Switch to ${dark ? "light" : "dark"} appearance`}
              aria-pressed={dark}
              onClick={() => setDark((value) => !value)}
            >
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
            <button
              className="icon-button"
              aria-label="Preview notifications and account availability"
              onClick={() => setAccessOpen(true)}
            >
              <Bell size={19} />
            </button>
          </div>
        </header>
        <main className="workspace-content">
          <div className="workspace-page-heading">
            <div>
              <span className="eyebrow">
                {path === "/workspace"
                  ? "A clearer view of what’s next"
                  : "Your personal workspace preview"}
              </span>
              <h1>
                {path === "/workspace"
                  ? `Welcome, ${profile.firstName}.`
                  : route.label}
              </h1>
              <p>
                {path === "/workspace"
                  ? "Less scattered. More intentional. Your next move starts here."
                  : path === "/workspace/walkthrough"
                    ? "A thoughtful record of a property, one room at a time."
                    : path === "/workspace/contacts"
                      ? "Keep people and the context of each conversation together."
                      : "Small, considered next steps make the difference."}
              </p>
            </div>
            {path === "/workspace" && (
              <a className="button steel" href="/workspace/walkthrough">
                <Plus size={18} />
                New walkthrough
              </a>
            )}
          </div>
          <div className="workspace-notice">
            <ShieldCheck size={19} />
            <div>
              <strong>Example data · not connected to your account</strong>
              <p>
                Explore the interface. No live contacts, messages, reminders, or
                KDABRA analysis.
              </p>
            </div>
            <button
              className="button outline"
              onClick={() => setAccessOpen(true)}
            >
              <LockKeyhole size={16} />
              Account access
            </button>
          </div>
          {path === "/workspace/walkthrough" ? (
            <Walkthrough />
          ) : path === "/workspace/contacts" ? (
            <Contacts />
          ) : path === "/workspace/follow-ups" ? (
            <Followups />
          ) : (
            <Overview />
          )}
          <footer className="workspace-footer">
            <span>{profile.name} · Personal workspace</span>
            <span>Preview only · no background activity</span>
          </footer>
        </main>
      </div>
      {accessOpen && (
        <Dialog title="KDABRA Lite · workspace preview" onClose={closeAccess}>
          <span className="workspace-item-icon">
            <LockKeyhole size={26} />
          </span>
          <h3>Sign-in unavailable right now.</h3>
          <p className="workspace-notice">
            This preview has no account permissions.
          </p>
          <p>
            Your existing RoyalSTR / Supabase, KDABRA, Twilio, and Claude
            services are not connected through this preview. There is no
            simulated login, SMS sending, or analysis engine.
          </p>
          <p>
            Walkthroughs can be prepared on this device. A save attempt requires
            the configured service to verify real authentication; photos are
            never uploaded by this interface.
          </p>
          <button className="button steel" onClick={closeAccess}>
            Continue exploring <ArrowRight size={18} />
          </button>
        </Dialog>
      )}
    </div>
  );
}
