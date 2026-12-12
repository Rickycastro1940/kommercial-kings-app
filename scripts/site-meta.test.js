const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { CANONICAL, DESCRIPTION, IMAGE_URL, TITLE, jsonLd, robotsTxt, sitemapXml, stampHtml } = require("./site-meta");

const root = path.join(__dirname, "..");

const FIXTURE = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="description" content="Old" />
    <title>Kommercial Kings</title>
  </head>
  <body>
    <div id="root"></div>
    <script src="/_expo/static/js/web/App.js"></script>
  </body>
</html>
`;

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

function main() {
  const html = stampHtml(FIXTURE);
  const again = stampHtml(html);
  const data = jsonLd();

  test("title, description, canonical, and share tags are in the html", () => {
    assert.match(html, new RegExp(`<title>${TITLE}</title>`));
    assert.match(html, new RegExp(`<meta name="description" content="${DESCRIPTION}"`));
    assert.match(html, new RegExp(`<link rel="canonical" href="${CANONICAL}"`));
    assert.match(html, /property="og:title"/);
    assert.match(html, /property="og:description"/);
    assert.match(html, /property="og:image"/);
    assert.match(html, new RegExp(IMAGE_URL.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
    assert.match(html, /name="twitter:card" content="summary_large_image"/);
    assert.match(html, /name="twitter:image"/);
    assert.strictEqual(count(html, 'name="description"'), 1);
    assert.strictEqual(DESCRIPTION.length <= 160, true, String(DESCRIPTION.length));
  });

  test("json-ld is a Miami local business with only published facts", () => {
    assert.match(html, /application\/ld\+json/);
    assert.strictEqual(data["@type"], "LocalBusiness");
    assert.strictEqual(data.name, "Kommercial Kings Ad Agency, LLC");
    assert.strictEqual(data.telephone, "+1-954-931-3745");
    assert.strictEqual(data.email, "kommercialkings1@gmail.com");
    assert.ok(data.areaServed.includes("Miami"));
    assert.ok(data.areaServed.includes("Broward"));
    assert.ok(data.areaServed.includes("South Florida"));
    assert.strictEqual(data.address.addressLocality, "Miami");
    assert.strictEqual(data.address.streetAddress, undefined);
    assert.strictEqual(data.address.postalCode, undefined);
    assert.strictEqual(data.aggregateRating, undefined);
    assert.strictEqual(data.review, undefined);
    assert.strictEqual(JSON.stringify(data).includes("954-000"), false);
  });

  test("crawlers can read the business name, services, and area without javascript", () => {
    assert.match(html, /Kommercial Kings Ad Agency, LLC/);
    assert.match(html, /voiceover production/);
    assert.match(html, /Miami, Broward, and South Florida/);
    assert.match(html, /954-931-3745/);
    assert.match(html, /<noscript>/);
    const summaryAt = html.indexOf('id="site-summary"');
    assert.ok(summaryAt > html.indexOf('<div id="root">'));
    assert.match(html.slice(summaryAt, summaryAt + 800), /Kommercial Kings Ad Agency, LLC/);
  });

  test("stamping twice does not duplicate tags", () => {
    assert.strictEqual(count(again, 'name="description"'), 1);
    assert.strictEqual(count(again, "application/ld+json"), 1);
    assert.strictEqual(count(again, 'id="site-summary"'), 1);
    assert.strictEqual(count(again, "<noscript>"), 1);
  });

  test("robots and sitemap match the public files", () => {
    assert.match(robotsTxt(), /Sitemap: https:\/\/kommercialkingsmedia\.com\/sitemap\.xml/);
    assert.match(robotsTxt(), /Disallow: \/api\//);
    assert.match(sitemapXml(), /<loc>https:\/\/kommercialkingsmedia\.com\/<\/loc>/);
    assert.strictEqual(fs.readFileSync(path.join(root, "public", "robots.txt"), "utf8"), robotsTxt());
    assert.strictEqual(fs.readFileSync(path.join(root, "public", "sitemap.xml"), "utf8"), sitemapXml());
    assert.ok(fs.existsSync(path.join(root, "public", "media", "og-logo.png")));
  });

  test("a shell without a root element fails the build", () => {
    assert.throws(() => stampHtml("<html><head></head><body></body></html>"), /root/);
  });
}

main();
