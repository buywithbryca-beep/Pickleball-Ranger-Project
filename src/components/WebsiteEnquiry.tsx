import { Dialog } from "./Dialog";
import { Exchange } from "./Exchange";
import { profile } from "../config";
import type { LeadPayload } from "../lib/contracts";

export function WebsiteEnquiry({
  title = "Arrange a consultation",
  intent = "general",
  message,
  onClose,
}: {
  title?: string;
  intent?: LeadPayload["intent"];
  message?: string;
  onClose: () => void;
}) {
  return (
    <Dialog title={title} onClose={onClose}>
      <p>Call or email Sam to arrange a time, or leave your details below.</p>
      <div className="website-enquiry-direct">
        <a href={`tel:${profile.phone}`}>{profile.displayPhone}</a>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
      </div>
      <Exchange intent={intent} leadMessage={message} source="website" />
    </Dialog>
  );
}
