const assert = require("assert");
const fs = require("fs");
const path = require("path");
const {
  ALTERNATE_NAME,
  BRAND,
  CANONICAL,
  DESCRIPTION,
  EMAIL,
  FACEBOOK,
  IMAGE_URL,
  LEGAL_NAME,
  PHONE_SCHEMA,
  SITE_ORIGIN,
  TITLE,
  jsonLd,
  robotsTxt,
  sitemapXml,
  stampHtml
} = require("./site-meta");

const root = path.join(__dirname, "..");

const FIXTURE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="description" content="Old" />
    <meta name="google-site-verification" content="stale-token" />
    <title>Kommercial Kings</title>
  </head>
  <body>
    <div id="root"></div>
    <script src="/_expo/static/js/web/App.js"></script>
  </body>
</html>
`;

const SCHEMA_TYPES = new Set(["Organization", "LocalBusiness", "WebSite", "ImageObject", "PostalAddress", "ContactPoint", "OfferCatalog", "Offer", "Service"]);
const ALLOWED_HOSTS = new Set([
  "schema.org",
  "kommercialkingsmedia.com",
  "www.facebook.com",
  "www.instagram.com",
  "www.youtube.com",
  "www.threads.com",
  "www.tiktok.com"
]);

function count(html, needle) {
  return html.split(needle).length - 1;
}

function test(name, fn) {
  try {
    fn();
    console.log(`ok ${name}`);
  } catch (error) {
    console.error(`fail ${name}`);
    throw error;
  }
}

function embeddedJson(html) {
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, "json-ld script");
  return JSON.parse(match[1]);
}

function businessNode(data) {
  const graph = data["@graph"];
  assert.ok(Array.isArray(graph));
  const node = graph.find((item) => [].concat(item["@type"]).includes("LocalBusiness"));
  assert.ok(node);
  return node;
}

function walkUrls(value, found) {
  if (typeof value === "string" && /^https?:\/\//.test(value)) found.push(value);
  else if (Array.isArray(value)) value.forEach((item) => walkUrls(item, found));
  else if (value && typeof value === "object") Object.values(value).forEach((item) => walkUrls(item, found));
}

function main() {
  const previousToken = process.env.GOOGLE_SITE_VERIFICATION;
  delete process.env.GOOGLE_SITE_VERIFICATION;
  const html = stampHtml(FIXTURE);
  const again = stampHtml(html);
  const data = jsonLd();
  const business = businessNode(data);
  const website = data["@graph"].find((item) => item["@type"] === "WebSite");

  test("title, description, canonical, and share tags are in the html", () => {
    assert.match(html, new RegExp(`<title>${TITLE}</title>`));
    assert.match(html, new RegExp(`<meta name="description" content="${DESCRIPTION}"`));
    assert.match(html, new RegExp(`<link rel="canonical" href="${CANONICAL}"`));
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:description"/);
    assert.match(html, /property="og:image"/);
    assert.match(html, /property="og:site_name" content="Kommercial Kings"/);
    assert.match(html, new RegExp(IMAGE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.match(html, /name="twitter:image"/);
    assert.strictEqual(count(html, 'name="description"'), 1);
    assert.ok(TITLE.includes(BRAND));
    assert.ok(DESCRIPTION.includes(BRAND));
    assert.strictEqual(DESCRIPTION.length <= 160, true, String(DESCRIPTION.length));
    assert.strictEqual(html.includes("google-site-verification"), false);
  });

  test("json-ld names this domain as the organization and the local business", () => {
    assert.strictEqual(data["@context"], "https://schema.org");
    const embedded = embeddedJson(html);
    assert.deepStrictEqual(embedded, data);
    const types = [].concat(business["@type"]);
    assert.ok(types.includes("Organization"));
    assert.ok(types.includes("LocalBusiness"));
    assert.strictEqual(business.name, BRAND);
    assert.strictEqual(business.alternateName, ALTERNATE_NAME);
    assert.strictEqual(business.legalName, LEGAL_NAME);
    assert.strictEqual(business.url, SITE_ORIGIN);
    assert.strictEqual(business.telephone, PHONE_SCHEMA);
    assert.strictEqual(business.email, EMAIL);
    assert.strictEqual(business.address["@type"], "PostalAddress");
    assert.strictEqual(business.address.streetAddress, "18350 NW 2nd Avenue");
    assert.strictEqual(business.address.addressLocality, "Miami Gardens");
    assert.strictEqual(business.address.addressRegion, "FL");
    assert.strictEqual(business.address.postalCode, "33169");
    assert.strictEqual(business.address.addressCountry, "US");
    assert.strictEqual(business.logo["@type"], "ImageObject");
    assert.strictEqual(business.logo.url, IMAGE_URL);
    assert.ok(business.sameAs.includes(FACEBOOK));
    assert.strictEqual(website.name, BRAND);
    assert.strictEqual(website.url, SITE_ORIGIN);
    assert.strictEqual(website.publisher["@id"], business["@id"]);
    assert.strictEqual(business.aggregateRating, undefined);
    assert.strictEqual(business.review, undefined);

    const urls = [];
    walkUrls(data, urls);
    for (const url of urls) {
      assert.ok(ALLOWED_HOSTS.has(new URL(url).host), url);
    }
    const typeNames = [];
    const walkTypes = (value) => {
      if (!value || typeof value !== "object") return;
      if (value["@type"]) [].concat(value["@type"]).forEach((type) => typeNames.push(type));
      Object.values(value).forEach(walkTypes);
    };
    walkTypes(data);
    typeNames.forEach((type) => assert.ok(SCHEMA_TYPES.has(type), type));
  });

  test("crawlers can read the brand, address, and phone without javascript", () => {
    assert.match(html, /<h1>Kommercial Kings<\/h1>/);
    assert.match(html, /Miami-area multimedia advertising agency/);
    assert.match(html, /18350 NW 2nd Avenue, Miami Gardens, FL 33169/);
    assert.match(html, /\(954\) 931-3745/);
    assert.strictEqual(business.telephone, "+1-954-931-3745");
    assert.match(html, /voiceover production/);
    assert.match(html, /<noscript>/);
    const summaryAt = html.indexOf('id="site-summary"');
    assert.ok(summaryAt > html.indexOf('<div id="root">'));
    assert.match(html.slice(summaryAt, summaryAt + 500), /Kommercial Kings/);
    const site = fs.readFileSync(path.join(root, "src/web/EditorialSite.tsx"), "utf8");
    assert.match(site, /18350 NW 2nd Avenue, Miami Gardens, FL 33169/);
    assert.match(site, /\(954\) 931-3745/);
    assert.match(site, /tel:\+19549313745/);
    assert.match(site, />Kommercial Kings</);
  });

  test("stamping twice does not duplicate tags", () => {
    assert.strictEqual(count(again, 'name="description"'), 1);
    assert.strictEqual(count(again, "application/ld+json"), 1);
    assert.strictEqual(count(again, 'id="site-summary"'), 1);
    assert.strictEqual(count(again, "<noscript>"), 1);
    assert.strictEqual(count(again, "<title>"), 1);
  });

  test("search console verification is a build-time token", () => {
    process.env.GOOGLE_SITE_VERIFICATION = "kommercial-kings-token";
    const tagged = stampHtml(FIXTURE);
    assert.match(tagged, /<meta name="google-site-verification" content="kommercial-kings-token" \/>/);
    assert.strictEqual(count(stampHtml(tagged), "google-site-verification"), 1);
    process.env.GOOGLE_SITE_VERIFICATION = "<script>alert(1)</script>";
    assert.throws(() => stampHtml(FIXTURE), /GOOGLE_SITE_VERIFICATION/);
    delete process.env.GOOGLE_SITE_VERIFICATION;
  });

  test("robots and sitemap match the public files", () => {
    assert.match(robotsTxt(), /Allow: \//);
    assert.match(robotsTxt(), /Sitemap: https:\/\/kommercialkingsmedia\.com\/sitemap\.xml/);
    assert.match(robotsTxt(), /Disallow: \/api\//);
    assert.match(sitemapXml(), /<loc>https:\/\/kommercialkingsmedia\.com\/<\/loc>/);
    assert.strictEqual(fs.readFileSync(path.join(root, "public", "robots.txt"), "utf8"), robotsTxt());
    assert.strictEqual(fs.readFileSync(path.join(root, "public", "sitemap.xml"), "utf8"), sitemapXml());
    assert.ok(fs.existsSync(path.join(root, "public", "media", "og-logo.png")));
    const facebook = fs.readFileSync(path.join(root, "src/data.ts"), "utf8");
    assert.match(facebook, /https:\/\/www\.facebook\.com\/KommercialKings\//);
  });

  test("a shell without a root element fails the build", () => {
    assert.throws(() => stampHtml("<html><head></head><body></body></html>"), /root/);
  });

  if (previousToken === undefined) delete process.env.GOOGLE_SITE_VERIFICATION;
  else process.env.GOOGLE_SITE_VERIFICATION = previousToken;
}

main();
