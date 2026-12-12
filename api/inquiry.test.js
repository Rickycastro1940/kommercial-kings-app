const assert = require("assert");
const handler = require("./inquiry");

const KEY = "re_test_placeholder_not_real";
const NOW = 1700000000000;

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

function validBody(overrides = {}) {
  return {
    name: "Ada Lovelace",
    email: "ada@example.com",
    business: "Analytical Engines",
    service: "Voiceover Production",
    timeline: "Next month",
    city: "Miami",
    message: "We need a 30-second spot for a South Florida campaign.",
    kk_leave_blank: "",
    startedAt: NOW - 5000,
    ...overrides
  };
}

function siteHeaders(extra = {}) {
  return { origin: "https://kommercialkingsmedia.com", ...extra };
}

async function post(body, deps = {}, headers = siteHeaders()) {
  const res = mockRes();
  let called = false;
  let captured = null;
  const request = deps.request || (async (url, init) => {
    called = true;
    captured = { url, init };
    return { ok: true, status: 200, json: async () => ({ id: "email_test" }) };
  });
  await handler(
    { method: "POST", headers, body },
    res,
    { env: deps.env || {}, request, now: NOW }
  );
  return { res, called, captured };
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
  await test("reports delivery off when the key is missing", async () => {
    const res = mockRes();
    await handler({ method: "GET", headers: {} }, res, { env: {} });
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.enabled, false);
    assert.strictEqual(JSON.stringify(res.body).includes(KEY), false);
  });

  await test("reports delivery on without returning the key", async () => {
    const res = mockRes();
    await handler({ method: "GET", headers: {} }, res, { env: { RESEND_API_KEY: `  ${KEY}  ` } });
    assert.strictEqual(res.body.enabled, true);
    assert.strictEqual(JSON.stringify(res.body).includes(KEY), false);
  });

  await test("falls back when email is not configured", async () => {
    const { res, called } = await post(validBody(), { env: {} });
    assert.strictEqual(called, false);
    assert.strictEqual(res.statusCode, 503);
    assert.strictEqual(res.body.fallback, "mailto");
  });

  await test("rejects a form posted from another site", async () => {
    const { res, called } = await post(validBody(), { env: { RESEND_API_KEY: KEY } }, { origin: "https://evil.example", host: "kommercialkingsmedia.com" });
    assert.strictEqual(called, false);
    assert.strictEqual(res.statusCode, 403);
  });

  await test("accepts the public site, www, preview, and localhost", async () => {
    for (const origin of [
      "https://kommercialkingsmedia.com",
      "https://www.kommercialkingsmedia.com",
      "https://kommercial-kings-abc123.vercel.app",
      "http://localhost:4173"
    ]) {
      const { res } = await post(validBody(), { env: { RESEND_API_KEY: KEY } }, { origin });
      assert.strictEqual(res.statusCode, 200, origin);
    }
  });

  await test("accepts a same-host request with no origin header", async () => {
    const { res } = await post(validBody(), { env: { RESEND_API_KEY: KEY } }, { host: "kommercialkingsmedia.com", "x-forwarded-proto": "https" });
    assert.strictEqual(res.statusCode, 200);
  });

  await test("drops a filled honeypot without sending", async () => {
    const { res, called } = await post(validBody({ kk_leave_blank: "https://spam.test" }), { env: { RESEND_API_KEY: KEY } });
    assert.strictEqual(called, false);
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.ok, true);
  });

  await test("requires a name, a real email, a note, and a known service", async () => {
    const missing = await post(validBody({ name: "  ", message: "" }), { env: { RESEND_API_KEY: KEY } });
    assert.strictEqual(missing.res.statusCode, 400);
    assert.strictEqual(missing.called, false);

    const badEmail = await post(validBody({ email: "not-an-email" }), { env: { RESEND_API_KEY: KEY } });
    assert.strictEqual(badEmail.res.statusCode, 400);
    assert.match(badEmail.res.body.error, /email/i);

    const badService = await post(validBody({ service: "Free money" }), { env: { RESEND_API_KEY: KEY } });
    assert.strictEqual(badService.res.statusCode, 400);
  });

  await test("rejects a form that was submitted immediately or left open for a day", async () => {
    const fast = await post(validBody({ startedAt: NOW - 200 }), { env: { RESEND_API_KEY: KEY } });
    assert.strictEqual(fast.res.statusCode, 400);
    assert.strictEqual(fast.called, false);

    const stale = await post(validBody({ startedAt: NOW - 25 * 60 * 60 * 1000 }), { env: { RESEND_API_KEY: KEY } });
    assert.strictEqual(stale.res.statusCode, 400);
  });

  await test("sends the inquiry to the booth and replies to the visitor", async () => {
    const { res, called, captured } = await post(validBody(), { env: { RESEND_API_KEY: KEY } });
    assert.strictEqual(called, true);
    assert.strictEqual(res.statusCode, 200);
    assert.strictEqual(res.body.ok, true);
    assert.strictEqual(JSON.stringify(res.body).includes(KEY), false);
    assert.strictEqual(captured.url, "https://api.resend.com/emails");
    assert.strictEqual(captured.init.headers.Authorization, `Bearer ${KEY}`);
    const payload = JSON.parse(captured.init.body);
    assert.strictEqual(payload.from, handler.DEFAULT_FROM);
    assert.deepStrictEqual(payload.to, [handler.DEFAULT_TO]);
    assert.strictEqual(payload.reply_to, "ada@example.com");
    assert.strictEqual(payload.subject, "Project inquiry — Analytical Engines");
    assert.match(payload.text, /Ada Lovelace/);
    assert.match(payload.text, /Miami/);
    assert.match(payload.text, /30-second spot/);
    assert.strictEqual(payload.text.includes("kk_leave_blank"), false);
    assert.strictEqual(payload.text.includes(KEY), false);
  });

  await test("uses the owner destination and from address when they are set", async () => {
    const { captured } = await post(validBody(), {
      env: {
        RESEND_API_KEY: KEY,
        INQUIRY_TO_EMAIL: "booth@example.com",
        INQUIRY_FROM_EMAIL: "Kommercial Kings <bookings@kommercialkingsmedia.com>"
      }
    });
    const payload = JSON.parse(captured.init.body);
    assert.deepStrictEqual(payload.to, ["booth@example.com"]);
    assert.strictEqual(payload.from, "Kommercial Kings <bookings@kommercialkingsmedia.com>");
  });

  await test("does not send when the destination or from address is invalid", async () => {
    const badTo = await post(validBody(), { env: { RESEND_API_KEY: KEY, INQUIRY_TO_EMAIL: "not-an-email" } });
    assert.strictEqual(badTo.called, false);
    assert.strictEqual(badTo.res.statusCode, 503);

    const badFrom = await post(validBody(), { env: { RESEND_API_KEY: KEY, INQUIRY_FROM_EMAIL: "Bad <not-an-email>" } });
    assert.strictEqual(badFrom.called, false);
    assert.strictEqual(badFrom.res.statusCode, 503);
  });

  await test("returns an error the page can show when delivery fails", async () => {
    const { res } = await post(validBody(), {
      env: { RESEND_API_KEY: KEY },
      request: async () => ({ ok: false, status: 403, json: async () => ({ message: "domain" }) })
    });
    assert.strictEqual(res.statusCode, 502);
    assert.match(res.body.error, /could not be sent/i);
    assert.strictEqual(JSON.stringify(res.body).includes("domain"), false);
    assert.strictEqual(JSON.stringify(res.body).includes(KEY), false);
  });

  await test("rejects other methods", async () => {
    const res = mockRes();
    await handler({ method: "PUT", headers: siteHeaders(), body: validBody() }, res, { env: { RESEND_API_KEY: KEY }, now: NOW });
    assert.strictEqual(res.statusCode, 405);
    assert.strictEqual(res.headers.Allow, "GET, POST");
  });
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
