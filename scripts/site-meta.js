const fs = require("fs");
const path = require("path");

const SITE_ORIGIN = "https://kommercialkingsmedia.com";
const CANONICAL = `${SITE_ORIGIN}/`;
const BRAND = "Kommercial Kings";
const ALTERNATE_NAME = "Kommercial Kings Media";
const LEGAL_NAME = "Kommercial Kings Ad Agency, LLC";
const TITLE = "Kommercial Kings | Miami Multimedia Advertising";
const DESCRIPTION =
  "Kommercial Kings is a Miami-area multimedia advertising agency for radio, TV, video, and voiceover production.";
const EMAIL = "kommercialkings1@gmail.com";
const PHONE_DISPLAY = "(305) 359-3550";
const PHONE_SCHEMA = "+1-305-359-3550";
const STREET = "18350 NW 2nd Avenue";
const LOCALITY = "Miami Gardens";
const REGION = "FL";
const POSTAL_CODE = "33169";
const COUNTRY = "US";
const IMAGE_PATH = "/media/og-logo.png";
const IMAGE_URL = `${SITE_ORIGIN}${IMAGE_PATH}`;
const IMAGE_WIDTH = 1480;
const IMAGE_HEIGHT = 1000;
const IMAGE_ALT = "Kommercial Kings logo";
const FACEBOOK = "https://www.facebook.com/KommercialKings/";
const ORGANIZATION_ID = `${SITE_ORIGIN}/#organization`;
const WEBSITE_ID = `${SITE_ORIGIN}/#website`;

const SAME_AS = [
  FACEBOOK,
  "https://www.instagram.com/kommercialkings/",
  "https://www.youtube.com/@kommercialkings",
  "https://www.threads.com/@kommercialkings",
  "https://www.tiktok.com/@kommercialkings"
];

const SUMMARY = [
  `${BRAND} (${LEGAL_NAME}) is a Miami-area multimedia advertising agency for radio, TV, video, and voiceover production. Radio and broadcast since 1996.`,
  `${STREET}, ${LOCALITY}, ${REGION} ${POSTAL_CODE}, ${COUNTRY}.`,
  `Call ${PHONE_DISPLAY}. Email ${EMAIL}. The booth also answers 954-931-3745 and 954-931-3923.`,
  "Services: voiceover production, video production, social media advertising, billboard advertising, digital marketing, and brand development. Audio and video advertising package starting at $250 for TV, radio, and social media."
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function address() {
  return {
    "@type": "PostalAddress",
    streetAddress: STREET,
    addressLocality: LOCALITY,
    addressRegion: REGION,
    postalCode: POSTAL_CODE,
    addressCountry: COUNTRY
  };
}

function jsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": ORGANIZATION_ID,
        name: BRAND,
        alternateName: ALTERNATE_NAME,
        legalName: LEGAL_NAME,
        url: SITE_ORIGIN,
        image: IMAGE_URL,
        logo: {
          "@type": "ImageObject",
          "@id": `${SITE_ORIGIN}/#logo`,
          url: IMAGE_URL,
          contentUrl: IMAGE_URL,
          width: IMAGE_WIDTH,
          height: IMAGE_HEIGHT,
          caption: IMAGE_ALT
        },
        email: EMAIL,
        telephone: PHONE_SCHEMA,
        description: DESCRIPTION,
        foundingDate: "1996",
        address: address(),
        areaServed: ["Miami Gardens", "Miami", "Broward", "South Florida", "New York"],
        sameAs: SAME_AS,
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: PHONE_SCHEMA,
            contactType: "customer service",
            email: EMAIL,
            areaServed: "US",
            availableLanguage: "English"
          },
          {
            "@type": "ContactPoint",
            telephone: "+1-954-931-3745",
            contactType: "sales",
            areaServed: "US",
            availableLanguage: "English"
          },
          {
            "@type": "ContactPoint",
            telephone: "+1-954-931-3923",
            contactType: "sales",
            areaServed: "US",
            availableLanguage: "English"
          }
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Media services",
          itemListElement: [
            { "@type": "Offer", price: "250", priceCurrency: "USD", itemOffered: { "@type": "Service", name: "Audio/Video Advertising Package" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Voiceover Production" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Video Production" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Social Media Advertising" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Billboard Advertising" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Digital Marketing" } },
            { "@type": "Offer", itemOffered: { "@type": "Service", name: "Brand Development & AI Content" } }
          ]
        }
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_ORIGIN,
        name: BRAND,
        alternateName: ALTERNATE_NAME,
        description: DESCRIPTION,
        inLanguage: "en-US",
        publisher: { "@id": ORGANIZATION_ID }
      }
    ]
  };
}

function summaryInner() {
  return [`<h1>${escapeHtml(BRAND)}</h1>`, ...SUMMARY.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)].join("\n");
}

function verificationTag() {
  const raw = process.env.GOOGLE_SITE_VERIFICATION;
  if (typeof raw !== "string" || raw.trim() === "") return "";
  const token = raw.trim();
  if (!/^[A-Za-z0-9_.=+/-]{8,200}$/.test(token)) {
    throw new Error(
      "GOOGLE_SITE_VERIFICATION must be the Search Console meta-tag token only. Leave it blank until you have one."
    );
  }
  return `<meta name="google-site-verification" content="${escapeHtml(token)}" />\n`;
}

function metaBlock() {
  const data = JSON.stringify(jsonLd()).replace(/</g, "\\u003c");
  return `<!-- kk-site-meta -->
<meta name="description" content="${escapeHtml(DESCRIPTION)}" />
<meta name="robots" content="index, follow" />
${verificationTag()}<link rel="canonical" href="${CANONICAL}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="${escapeHtml(BRAND)}" />
<meta property="og:title" content="${escapeHtml(TITLE)}" />
<meta property="og:description" content="${escapeHtml(DESCRIPTION)}" />
<meta property="og:url" content="${CANONICAL}" />
<meta property="og:locale" content="en_US" />
<meta property="og:image" content="${IMAGE_URL}" />
<meta property="og:image:alt" content="${escapeHtml(IMAGE_ALT)}" />
<meta property="og:image:type" content="image/png" />
<meta property="og:image:width" content="${IMAGE_WIDTH}" />
<meta property="og:image:height" content="${IMAGE_HEIGHT}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${escapeHtml(TITLE)}" />
<meta name="twitter:description" content="${escapeHtml(DESCRIPTION)}" />
<meta name="twitter:image" content="${IMAGE_URL}" />
<meta name="twitter:image:alt" content="${escapeHtml(IMAGE_ALT)}" />
<script type="application/ld+json">${data}</script>
<style id="kk-crawl-style">
  .crawl {
    position: absolute !important;
    width: 1px !important;
    height: 1px !important;
    padding: 0 !important;
    margin: -1px !important;
    overflow: hidden !important;
    clip: rect(0, 0, 0, 0) !important;
    white-space: nowrap !important;
    border: 0 !important;
  }
  .noscript-summary {
    box-sizing: border-box;
    max-width: 40rem;
    margin: 0 auto;
    padding: 2.5rem 1.25rem 4rem;
    color: #f4f4f2;
    font-family: Georgia, "Times New Roman", serif;
    line-height: 1.5;
  }
  .noscript-summary h1 { font-size: 2rem; line-height: 1.1; }
  .noscript-summary p { color: #b7b7b2; }
</style>
<!-- /kk-site-meta -->`;
}

function summaryBlock() {
  const inner = summaryInner();
  return `<!-- kk-summary -->
<article id="site-summary" class="crawl" aria-hidden="true">
${inner}
</article>
<!-- /kk-summary -->`;
}

function rootSummary() {
  return `<noscript><article class="noscript-summary">${summaryInner()}</article></noscript>`;
}

function stampHtml(html) {
  if (typeof html !== "string" || !html.includes("</head>")) {
    throw new Error("Exported index.html is missing </head>");
  }
  let next = html.replace(/<!-- kk-site-meta -->[\s\S]*?<!-- \/kk-site-meta -->\n?/g, "");
  next = next.replace(/<!-- kk-summary -->[\s\S]*?<!-- \/kk-summary -->\n?/g, "");
  next = next.replace(/<noscript><article class="noscript-summary">[\s\S]*?<\/article><\/noscript>/g, "");
  if (!/<div id="root"[^>]*>\s*<\/div>/.test(next)) {
    throw new Error('Exported index.html is missing <div id="root"></div>');
  }
  next = next.replace(/<meta\s+[^>]*name=["']description["'][^>]*>\s*/gi, "");
  next = next.replace(/<meta\s+[^>]*name=["']google-site-verification["'][^>]*>\s*/gi, "");
  if (/<title>[\s\S]*?<\/title>/i.test(next)) {
    next = next.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(TITLE)}</title>`);
  } else {
    next = next.replace("</head>", `<title>${escapeHtml(TITLE)}</title>\n</head>`);
  }
  next = next.replace("</head>", `${metaBlock()}\n</head>`);
  next = next.replace(/<div id="root"([^>]*)>\s*<\/div>/, `<div id="root"$1>${rootSummary()}</div>\n${summaryBlock()}`);
  return next;
}

function robotsTxt() {
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`;
}

function sitemapXml() {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url>\n    <loc>${CANONICAL}</loc>\n  </url>\n</urlset>\n`;
}

function writePublicFiles(root = path.join(__dirname, "..")) {
  fs.writeFileSync(path.join(root, "public", "robots.txt"), robotsTxt());
  fs.writeFileSync(path.join(root, "public", "sitemap.xml"), sitemapXml());
}

module.exports = {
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
  stampHtml,
  writePublicFiles
};
