const assert = require("assert");
const handler = require("./checkout");

const PLACEHOLDER_SECRET = "sk_test_placeholder_not_real";
const PLACEHOLDER_PUBLISHABLE = "pk_test_placeholder_not_real";

function mockRes() {
  return {
    statusCode: 200,
    body: undefined,
    headers: {},
    status(code) {
      this.statusCode = code;
      return this;
    },
    setHeader(name, value) {
      this.headers[name] = value;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    }
  };
}

function decodeForm(body) {
  const out = {};
  for (const part of body.split("&")) {
    const index = part.indexOf("=");
    const rawKey = index === -1 ? part : part.slice(0, index);
    const rawValue = index === -1 ? "" : part.slice(index + 1);
    out[decodeURIComponent(rawKey)] = decodeURIComponent(rawValue.replace(/\{/g, "%7B").replace(/\}/g, "%7D"));
  }
  return out;
}

async function test(name, fn) {
  try {
    await fn();
    console.log(`ok ${name}`);
  } catch (error) {
    console.error(`fail ${name}`);
    throw error;
  }
}

async function main() {
  await test("hides checkout when the secret key is missing", async () => {
    const res = mockRes();
    await handler({ method: "GET", headers: {}, query: {} }, res, { env: {} });
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.enabled, false);
    assert.strictEqual(res.body.publishableConfigured, false);
  });

  await test("reports both keys without returning them", async () => {
    const res = mockRes();
    await handler({ method: "GET", headers: {}, query: {} }, res, {
      env: {
        STRIPE_SECRET_KEY: `  ${PLACEHOLDER_SECRET}  `,
        STRIPE_PUBLISHABLE_KEY: PLACEHOLDER_PUBLISHABLE
      }
    });
    assert.strictEqual(res.body.enabled, true);
    assert.strictEqual(res.body.publishableConfigured, true);
    assert.strictEqual(JSON.stringify(res.body).includes(PLACEHOLDER_SECRET), false);
    assert.strictEqual(JSON.stringify(res.body).includes(PLACEHOLDER_PUBLISHABLE), false);
  });

  await test("refuses to charge when the secret key is missing", async () => {
    let called = false;
    const res = mockRes();
    await handler(
      { method: "POST", headers: {}, body: { offerId: "audio-video-package", amount: 100 } },
      res,
      {
        env: {},
        request: async () => {
          called = true;
          throw new Error("stripe should not be called");
        }
      }
    );
    assert.strictEqual(called, false);
    assert.strictEqual(res.statusCode, 503);
  });

  await test("quotes an offer that has no fixed price", async () => {
    let called = false;
    const res = mockRes();
    await handler(
      { method: "POST", headers: { origin: "https://kommercialkingsmedia.com" }, body: { offerId: "voiceover", amount: 25000 } },
      res,
      {
        env: { STRIPE_SECRET_KEY: PLACEHOLDER_SECRET },
        request: async () => {
          called = true;
          throw new Error("stripe should not be called");
        }
      }
    );
    assert.strictEqual(called, false);
    assert.strictEqual(res.statusCode, 400);
  });

  await test("creates a $250 checkout and ignores a client amount", async () => {
    let sent;
    const res = mockRes();
    await handler(
      {
        method: "POST",
        headers: { origin: "https://evil.example" },
        body: { offerId: "audio-video-package", amount: 100, name: "Wrong package" }
      },
      res,
      {
        env: { STRIPE_SECRET_KEY: PLACEHOLDER_SECRET },
        request: async (url, options) => {
          sent = { url, options };
          return {
            ok: true,
            status: 200,
            json: async () => ({ id: "cs_test_localfake0001", url: "https://checkout.stripe.com/c/pay/cs_test_localfake0001" })
          };
        }
      }
    );
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.url, "https://checkout.stripe.com/c/pay/cs_test_localfake0001");
    assert.strictEqual(sent.url, "https://api.stripe.com/v1/checkout/sessions");
    assert.strictEqual(sent.options.headers.Authorization, `Bearer ${PLACEHOLDER_SECRET}`);
    assert.strictEqual(String(sent.options.body).includes(PLACEHOLDER_SECRET), false);
    const fields = decodeForm(sent.options.body);
    assert.strictEqual(fields["line_items[0][price_data][unit_amount]"], "25000");
    assert.strictEqual(fields["line_items[0][price_data][currency]"], "usd");
    assert.strictEqual(fields["line_items[0][price_data][product_data][name]"], "Audio/Video Advertising Package");
    assert.strictEqual(fields.mode, "payment");
    assert.strictEqual(fields["metadata[offerId]"], "audio-video-package");
    assert.strictEqual(
      fields.success_url,
      "https://kommercialkingsmedia.com/checkout/success?session_id={CHECKOUT_SESSION_ID}"
    );
    assert.strictEqual(fields.cancel_url, "https://kommercialkingsmedia.com/checkout/cancel");
    assert.strictEqual(String(sent.options.body).includes("{CHECKOUT_SESSION_ID}"), true);
  });

  await test("keeps a preview deployment on its own origin", async () => {
    let sent;
    const res = mockRes();
    const origin = "https://kommercial-kings-app-git-preview-rickycastro1940s-projects.vercel.app";
    await handler(
      { method: "POST", headers: { origin }, body: { offerId: "audio-video-package" } },
      res,
      {
        env: { STRIPE_SECRET_KEY: PLACEHOLDER_SECRET },
        request: async (_url, options) => {
          sent = options;
          return { ok: true, status: 200, json: async () => ({ url: "https://checkout.stripe.com/c/pay/cs_test_preview01" }) };
        }
      }
    );
    const fields = decodeForm(sent.body);
    assert.strictEqual(fields.success_url, `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`);
    assert.strictEqual(fields.cancel_url, `${origin}/checkout/cancel`);
  });

  await test("confirms a paid session without returning the key", async () => {
    const res = mockRes();
    await handler(
      { method: "GET", headers: {}, query: { session_id: "cs_test_localfake0001" } },
      res,
      {
        env: { STRIPE_SECRET_KEY: PLACEHOLDER_SECRET, STRIPE_PUBLISHABLE_KEY: PLACEHOLDER_PUBLISHABLE },
        request: async (url, options) => {
          assert.strictEqual(url, "https://api.stripe.com/v1/checkout/sessions/cs_test_localfake0001");
          assert.strictEqual(options.method, "GET");
          return {
            ok: true,
            status: 200,
            json: async () => ({
              payment_status: "paid",
              amount_total: 25000,
              currency: "usd",
              metadata: { offerId: "audio-video-package" },
              customer_details: { email: "buyer@example.com" }
            })
          };
        }
      }
    );
    assert.strictEqual(res.body.paid, true);
    assert.strictEqual(res.body.amount, 25000);
    assert.strictEqual(res.body.name, "Audio/Video Advertising Package");
    assert.strictEqual(JSON.stringify(res.body).includes("buyer@example.com"), false);
  });

  await test("rejects a malformed session id before calling Stripe", async () => {
    let called = false;
    const res = mockRes();
    await handler(
      { method: "GET", headers: {}, query: { session_id: "../secret" } },
      res,
      {
        env: { STRIPE_SECRET_KEY: PLACEHOLDER_SECRET },
        request: async () => {
          called = true;
          throw new Error("stripe should not be called");
        }
      }
    );
    assert.strictEqual(called, false);
    assert.strictEqual(res.statusCode, 400);
  });

  console.log("checkout tests passed");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
