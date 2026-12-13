const fs = require("fs");
const path = require("path");
const { TITLE, robotsTxt, sitemapXml, stampHtml } = require("./site-meta");

const dist = path.join(__dirname, "..", "dist");
const indexPath = path.join(dist, "index.html");

if (!fs.existsSync(indexPath)) {
  console.error("dist/index.html is missing. Run expo export --platform web first.");
  process.exit(1);
}

const stamped = stampHtml(fs.readFileSync(indexPath, "utf8"));
if (!stamped.includes(TITLE) || !stamped.includes('"@type":["Organization","LocalBusiness"]')) {
  console.error("Search tags were not written into dist/index.html");
  process.exit(1);
}

fs.writeFileSync(indexPath, stamped);
fs.writeFileSync(path.join(dist, "robots.txt"), robotsTxt());
fs.writeFileSync(path.join(dist, "sitemap.xml"), sitemapXml());
console.log("Stamped search tags, robots.txt, and sitemap.xml");
