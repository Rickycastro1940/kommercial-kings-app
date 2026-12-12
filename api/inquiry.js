// Booking inquiries for kommercialkingsmedia.com.
// RESEND_API_KEY sends the form to the booth. Without it, the site keeps
// the mailto fallback. INQUIRY_TO_EMAIL and INQUIRY_FROM_EMAIL are optional.
// See .env.example. Never put the API key in the browser.

const DEFAULT_TO = "kommercialkings1@gmail.com";
const DEFAULT_FROM = "Kommercial Kings <onboarding@resend.dev>";
const MIN_MS = 1500;
const MAX_MS = 24 * 60 * 60 * 1000;
const SKEW_MS = 5 * 60 * 1000;

const SERVICES = [
  "Audio/Video Advertising Package",
  "Voiceover Production",
  "Video Production",
  "Social Media Advertising",
  "Billboard Advertising",
  "Digital Marketing",
  "Brand Development & AI Content"
];

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function resendKey(env) {
  return clean(env.RESEND_API_KEY);
}

function emailOk(value) {
  if (typeof value !== "string") return false;
  const email = value.trim();
  if (email.length < 6 || email.length > 200) return false;
  if (/[<>(),;\\"']/.test(email) || /[\r\n]/.test(email)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function fromEmail(env) {
  const value = clean(env.INQUIRY_FROM_EMAIL);
  if (!value) return DEFAULT_FROM;
  if (/[\r\n]/.test(value)) return "";
  const named = value.match(/^([^<>]{1,80})<([^<>]+)>$/);
  if (named) {
    const name = named[1].trim();
    const email = named[2].trim();
    if (!name || !emailOk(email)) return "";
    return `${name} <${email}>`;
  }
  return emailOk(value) ? value : "";
}

function toEmail(env) {
  const value = clean(env.INQUIRY_TO_EMAIL) || DEFAULT_TO;
  return emailOk(value) ? value : "";
}

function configured(env) {
  return Boolean(resendKey(env) && fromEmail(env) && toEmail(env));
}

function header(req, name) {
  const headers = req.headers || {};
  const value = headers[name] ?? headers[name.toLowerCase()];
  if (Array.isArray(value)) return value[0] || "";
  return typeof value === "string" ? value : "";
}

function allowedOrigin(value) {
  if (!value) return "";
  let url;
  try {
    url = new URL(value);
  } catch {
    return "";
  }
  const hostname = url.hostname.toLowerCase();
  const local = hostname === "localhost" || hostname === "127.0.0.1";
  if (local) {
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    return url.origin;
  }
  if (url.protocol !== "https:") return "";
  if (hostname === "kommercialkingsmedia.com" || hostname === "www.kommercialkingsmedia.com") return url.origin;
  if (hostname.endsWith(".vercel.app") && hostname.includes("kommercial-kings")) return url.origin;
  return "";
}

function originAllowed(req) {
  const raw = header(req, "origin");
  if (raw) return Boolean(allowedOrigin(raw));
  const proto = (header(req, "x-forwarded-proto") || "http").split(",")[0].trim();
  const host = (header(req, "x-forwarded-host") || header(req, "host") || "").split(",")[0].trim();
  if (!host) return false;
  return Boolean(allowedOrigin(`${proto}://${host}`));
}

function readJson(req) {
  const body = req.body;
  if (!body) return {};
  if (typeof Buffer !== "undefined" && Buffer.isBuffer(body)) {
    try {
      return JSON.parse(body.toString("utf8"));
    } catch {
      return null;
    }
  }
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  }
  return typeof body === "object" ? body : null;
}

function line(value, max) {
  if (typeof value !== "string") return { ok: false, error: "Check the form and send it again." };
  if (value.length > max) return { ok: false, error: "" };
  const text = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").replace(/[\r\n]+/g, " ").replace(/[ \t]+/g, " ").trim();
  return { ok: true, value: text };
}

function note(value, max) {
  if (typeof value !== "string") return { ok: false, error: "Check the form and send it again." };
  if (value.length > max) return { ok: false, error: "That note is too long. Shorten it and send again." };
  const text = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
  return { ok: true, value: text };
}

function timingError(startedAt, now) {
  const started = typeof startedAt === "number" ? startedAt : Number(startedAt);
  if (!Number.isFinite(started)) return "Refresh the page and send the form again.";
  const elapsed = now - started;
  if (elapsed > MAX_MS || elapsed < -SKEW_MS) return "This form expired. Refresh the page and send it again.";
  if (elapsed < MIN_MS) return "Please wait a moment and send again.";
  return "";
}

function subjectFor(business) {
  if (!business) return "Project inquiry";
  return `Project inquiry — ${business.slice(0, 80)}`;
}

function messageText(fields) {
  return [
    `Name: ${fields.name}`,
    `Email: ${fields.email}`,
    `Business / Event: ${fields.business || "Not provided"}`,
    `Interested in: ${fields.service}`,
    ...(fields.city ? [`City: ${fields.city}`] : []),
    `Target timeline: ${fields.timeline || "Flexible"}`,
    "",
    fields.message
  ].join("\n");
}

function validate(body) {
  const name = line(body.name, 120);
  if (!name.ok) return { error: name.error || "That name is too long." };
  const emailRaw = typeof body.email === "string" ? body.email.trim() : "";
  const business = line(body.business == null ? "" : body.business, 160);
  if (!business.ok) return { error: business.error || "The business name is too long." };
  const timeline = line(body.timeline == null ? "" : body.timeline, 120);
  if (!timeline.ok) return { error: timeline.error || "The timeline is too long." };
  const city = line(body.city == null ? "" : body.city, 80);
  if (!city.ok) return { error: city.error || "The city name is too long." };
  const message = note(body.message, 4000);
  if (!message.ok) return { error: message.error || "Check the form and send it again." };
  const service = line(body.service == null ? "" : body.service, 80);
  if (!service.ok || !SERVICES.includes(service.value)) return { error: "Choose a service from the list." };
  if (!name.value || !message.value) return { error: "Enter your name and a note about the project." };
  if (!emailRaw) return { error: "Enter an email address so the booth can reply." };
  if (!emailOk(emailRaw)) return { error: "That email address does not look right." };
  return {
    fields: {
      name: name.value,
      email: emailRaw,
      business: business.value,
      service: service.value,
      timeline: timeline.value,
      city: city.value,
      message: message.value,
      subject: subjectFor(business.value),
      text: ""
    }
  };
}

async function sendResend(request, env, fields) {
  const response = await request("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey(env)}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: fromEmail(env),
      to: [toEmail(env)],
      reply_to: fields.email,
      subject: fields.subject,
      text: fields.text
    })
  });
  if (!response.ok) {
    console.error("Inquiry email was rejected", response.status);
    throw new Error("delivery");
  }
}

async function handler(req, res, deps = {}) {
  const env = deps.env || process.env;
  const request = deps.request || fetch;
  const now = typeof deps.now === "number" ? deps.now : Date.now();
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    res.status(200).json({ enabled: configured(env) });
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!originAllowed(req)) {
    res.status(403).json({ error: "This form only accepts inquiries from the Kommercial Kings site." });
    return;
  }

  const body = readJson(req);
  if (!body || Array.isArray(body)) {
    res.status(400).json({ error: "Check the form and send it again." });
    return;
  }

  const trap = typeof body.kk_leave_blank === "string" ? body.kk_leave_blank.trim() : "";
  if (trap) {
    res.status(200).json({ ok: true });
    return;
  }

  const parsed = validate(body);
  if (parsed.error) {
    res.status(400).json({ error: parsed.error });
    return;
  }

  if (!configured(env)) {
    if (resendKey(env)) console.error("Inquiry email settings are incomplete");
    res.status(503).json({ fallback: "mailto", error: "Email delivery is not configured." });
    return;
  }

  const waited = timingError(body.startedAt, now);
  if (waited) {
    res.status(400).json({ error: waited });
    return;
  }

  const fields = parsed.fields;
  fields.text = messageText(fields);

  try {
    await sendResend(request, env, fields);
    res.status(200).json({ ok: true });
  } catch {
    res.status(502).json({ error: "The inquiry could not be sent. Use the email link to reach the booth." });
  }
}

module.exports = handler;
module.exports.SERVICES = SERVICES;
module.exports.DEFAULT_TO = DEFAULT_TO;
module.exports.DEFAULT_FROM = DEFAULT_FROM;
