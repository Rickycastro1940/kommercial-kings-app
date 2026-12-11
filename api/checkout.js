// Stripe Checkout for the offers that already have a fixed price.
// Amounts live here, not in the browser. Unlisted services are quotes.
// STRIPE_SECRET_KEY creates the session. STRIPE_PUBLISHABLE_KEY is the
// matching publishable key for the same Stripe account. Pay buttons stay
// hidden while the secret key is missing.

const PRODUCTION_ORIGIN = "https://kommercialkingsmedia.com";

const OFFERS = {
  "audio-video-package": {
    name: "Audio/Video Advertising Package",
    description: "30- and 60-second audio and video for TV, radio, and social media advertising.",
    amount: 25000,
    currency: "usd"
  }
};

function clean(value) {
  return typeof value === "string" ? value.trim() : "";
}

function secretKey(env) {
  return clean(env.STRIPE_SECRET_KEY);
}

function publishableConfigured(env) {
  return clean(env.STRIPE_PUBLISHABLE_KEY).length > 0;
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

function resolveOrigin(req) {
  const fromOrigin = allowedOrigin(header(req, "origin"));
  if (fromOrigin) return fromOrigin;
  const proto = (header(req, "x-forwarded-proto") || "https").split(",")[0].trim();
  const host = (header(req, "x-forwarded-host") || header(req, "host")).split(",")[0].trim();
  if (host) {
    const fromHost = allowedOrigin(`${proto}://${host}`);
    if (fromHost) return fromHost;
  }
  return PRODUCTION_ORIGIN;
}

function readJson(req) {
  const body = req.body;
  if (!body) return {};
  if (typeof Buffer !== "undefined" && Buffer.isBuffer(body)) {
    try {
      return JSON.parse(body.toString("utf8"));
    } catch {
      return {};
    }
  }
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return typeof body === "object" ? body : {};
}

function queryValue(req, name) {
  const value = req.query && req.query[name];
  if (Array.isArray(value)) return value[0] || "";
  if (typeof value === "string") return value;
  try {
    const host = header(req, "host") || "localhost";
    const url = new URL(req.url || "/", `http://${host}`);
    return url.searchParams.get(name) || "";
  } catch {
    return "";
  }
}

function isSessionId(value) {
  return /^cs_(test|live)_[A-Za-z0-9]{8,200}$/.test(value);
}

function encodeStripe(value) {
  return encodeURIComponent(String(value)).replace(/%7B/gi, "{").replace(/%7D/gi, "}");
}

function formBody(fields) {
  return Object.entries(fields)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeStripe(value)}`)
    .join("&");
}

function checkoutFields(offerId, offer, origin) {
  return {
    mode: "payment",
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout/cancel`,
    customer_creation: "always",
    billing_address_collection: "auto",
    "phone_number_collection[enabled]": "true",
    client_reference_id: offerId,
    "metadata[offerId]": offerId,
    "line_items[0][quantity]": "1",
    "line_items[0][price_data][currency]": offer.currency,
    "line_items[0][price_data][unit_amount]": String(offer.amount),
    "line_items[0][price_data][product_data][name]": offer.name,
    "line_items[0][price_data][product_data][description]": offer.description
  };
}

async function stripeRequest(request, key, path, fields) {
  const response = await request(`https://api.stripe.com/v1${path}`, {
    method: fields ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      ...(fields ? { "Content-Type": "application/x-www-form-urlencoded" } : {})
    },
    body: fields ? formBody(fields) : undefined
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = payload && payload.error && payload.error.code ? payload.error.code : response.status;
    console.error("Stripe request failed", code);
    throw new Error("stripe");
  }
  return payload;
}

async function handler(req, res, deps = {}) {
  const env = deps.env || process.env;
  const request = deps.request || fetch;
  res.setHeader("Cache-Control", "no-store");

  if (req.method === "GET") {
    const sessionId = queryValue(req, "session_id");
    const enabled = Boolean(secretKey(env));
    if (!sessionId) {
      res.status(200).json({
        enabled,
        publishableConfigured: publishableConfigured(env)
      });
      return;
    }
    if (!enabled) {
      res.status(200).json({ enabled: false, paid: false });
      return;
    }
    if (!isSessionId(sessionId)) {
      res.status(400).json({ error: "Unknown checkout session." });
      return;
    }
    try {
      const session = await stripeRequest(request, secretKey(env), `/checkout/sessions/${sessionId}`);
      const offer = OFFERS[session.metadata && session.metadata.offerId];
      res.status(200).json({
        enabled: true,
        paid: session.payment_status === "paid",
        status: session.payment_status || "unknown",
        name: offer ? offer.name : "Kommercial Kings",
        amount: session.amount_total,
        currency: session.currency || "usd"
      });
    } catch {
      res.status(502).json({ error: "Could not confirm this payment." });
    }
    return;
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  if (!secretKey(env)) {
    res.status(503).json({ error: "Payments are not configured." });
    return;
  }

  const body = readJson(req);
  const offerId = typeof body.offerId === "string" ? body.offerId : "";
  const offer = OFFERS[offerId];
  if (!offer) {
    res.status(400).json({ error: "That service is quoted. Request a quote instead of paying online." });
    return;
  }

  try {
    const origin = resolveOrigin(req);
    const session = await stripeRequest(request, secretKey(env), "/checkout/sessions", checkoutFields(offerId, offer, origin));
    if (!session.url || typeof session.url !== "string") {
      res.status(502).json({ error: "Checkout could not be started." });
      return;
    }
    res.status(200).json({ url: session.url });
  } catch {
    res.status(502).json({ error: "Checkout could not be started. Request a quote and the booth will follow up." });
  }
}

module.exports = handler;
module.exports.OFFERS = OFFERS;
module.exports.checkoutFields = checkoutFields;
module.exports.formBody = formBody;
