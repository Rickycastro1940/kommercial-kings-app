const fs = require("fs");
const path = require("path");

const SITE_ORIGIN = "https://kommercialkingsmedia.com";
const CANONICAL = `${SITE_ORIGIN}/`;
const TITLE = "Kommercial Kings Media | Radio, Video, and Advertising in Miami";
const DESCRIPTION = "Radio and broadcast since 1996 from Miami. Voiceover, video, social, outdoor, and digital advertising for South Florida, New York, and clients worldwide.";
const IMAGE_PATH = "/media/og-logo.png";
const IMAGE_URL = `${SITE_ORIGIN}${IMAGE_PATH}`;
const IMAGE_WIDTH = 1480;
const IMAGE_HEIGHT = 1000;
const IMAGE_ALT = "Kommercial Kings Media and Advertising logo";

const SUMMARY = [
  "Kommercial Kings Ad Agency, LLC. Radio and broadcast since 1996. Spots are written, voiced, and cut for air from a Miami booth, for New York rooms, and for clients worldwide.",
  "Area: Miami, Broward, and South Florida, plus New York and clients worldwide.",
  "Services: voiceover production, video production, social media advertising, billboard advertising, digital marketing, and brand development and AI content. Audio and video advertising package starting at $250 for TV, radio, and social media.",
  "Email kommercialkings1@gmail.com. Call 954-931-3745 or 954-931-3923."
];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function jsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    name: "Kommercial Kings Ad Agency, LLC",
    alternateName: "Kommercial Kings",
    url: CANONICAL,
    image: IMAGE_URL,
    logo: IMAGE_URL,
    email: "kommercialkings1@gmail.com",
    telephone: "+1-954-931-3745",
    description: DESCRIPTION,
    foundingDate: "1996",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Miami",
      addressRegion: "FL",
      addressCountry: "US"
    },
    areaServed: ["Miami", "Broward", "South Florida", "New York"],
    sameAs: [
      "https://www.instagram.com/kommercialkings/",
      "https://www.youtube.com/@kommercialkings",
      "https://www.facebook.com/KommercialKings",
      "https://www.threads.com/@kommercialkings",
      "https://www.tiktok.com/@kommercialkings"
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
  };
}

function summaryInner() {
  return [`<h1>Kommercial Kings Media</h1>`, ...SUMMARY.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)].join("\n");
}

function metaBlock() {
  const data = JSON.stringify(jsonLd()).replace(/</g, "\\u003c");
  return `<!-- kk-site-meta -->
<meta name="description" content="${escapeHtml(DESCRIPTION)}" />
<meta name="robots" content="index, follow" />
<link rel="canonical" href="${CANONICAL}" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="Kommercial Kings" />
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
  CANONICAL,
  DESCRIPTION,
  IMAGE_URL,
  TITLE,
  jsonLd,
  robotsTxt,
  sitemapXml,
  stampHtml,
  writePublicFiles
};
