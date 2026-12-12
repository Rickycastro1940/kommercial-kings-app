import { CONTACT } from "../data";

export type InquiryFields = {
  name: string;
  email: string;
  business: string;
  service: string;
  timeline: string;
  city: string;
  message: string;
  honeypot: string;
  startedAt: number;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function inquiryMessage(fields: InquiryFields): string {
  return [
    `Name: ${fields.name.trim() || "Not provided"}`,
    `Email: ${fields.email.trim() || "Not provided"}`,
    `Business / Event: ${fields.business.trim() || "Not provided"}`,
    `Interested in: ${fields.service}`,
    ...(fields.city.trim() ? [`City: ${fields.city.trim()}`] : []),
    `Target timeline: ${fields.timeline.trim() || "Flexible"}`,
    "",
    fields.message.trim() || "I'd like to discuss an upcoming project."
  ].join("\n");
}

export function inquiryMailto(fields: InquiryFields): string {
  const subject = `Project inquiry${fields.business.trim() ? ` — ${fields.business.trim()}` : ""}`;
  return `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(inquiryMessage(fields))}`;
}

export function inquiryClientError(fields: InquiryFields): string {
  if (!fields.name.trim() || !fields.message.trim()) {
    return "Enter your name and a note about the project.";
  }
  const email = fields.email.trim();
  if (!email) return "Enter an email address so the booth can reply.";
  if (email.length > 200 || !EMAIL_RE.test(email) || /[<>(),;\\"']/.test(email)) {
    return "That email address does not look right.";
  }
  return "";
}

export const MAIL_FALLBACK_NOTE =
  "Your email app is opening with this inquiry. If it does not open, email kommercialkings1@gmail.com.";

export const SENT_NOTE = "Sent. Kommercial Kings has your project details and will follow up.";

export async function submitInquiry(fields: InquiryFields): Promise<
  | { kind: "sent" }
  | { kind: "mailto"; href: string }
  | { kind: "invalid"; message: string }
  | { kind: "failed"; message: string; href: string }
> {
  const invalid = inquiryClientError(fields);
  if (invalid) return { kind: "invalid", message: invalid };
  const href = inquiryMailto(fields);
  try {
    const response = await fetch("/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: fields.name,
        email: fields.email,
        business: fields.business,
        service: fields.service,
        timeline: fields.timeline,
        city: fields.city,
        message: fields.message,
        kk_leave_blank: fields.honeypot,
        startedAt: fields.startedAt
      })
    });
    const data = await response.json().catch(() => ({}));
    if (response.status === 503 || (data && data.fallback === "mailto")) {
      return { kind: "mailto", href };
    }
    if (!response.ok) {
      const message = data && typeof data.error === "string" && data.error.trim()
        ? data.error
        : "The inquiry could not be sent.";
      return { kind: "failed", message, href };
    }
    return { kind: "sent" };
  } catch {
    return { kind: "mailto", href };
  }
}
