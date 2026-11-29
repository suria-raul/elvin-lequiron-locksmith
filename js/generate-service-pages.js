"use strict";

const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const dataContext = { window: {} };
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, "service-data.js"), "utf8"),
  dataContext,
  { filename: "service-data.js" }
);

const services = dataContext.window.locksmithServices;
if (!Array.isArray(services) || services.length !== 20) {
  throw new Error("Expected exactly 20 services in service-data.js.");
}
const outputDirectory = path.join(__dirname, "..", "services");
fs.mkdirSync(outputDirectory, { recursive: true });

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function callButton() {
  return `<a class="call-button" href="tel:00000000" aria-label="Call now at 00000000">
        <span class="call-label">Call now</span>
        <span class="call-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5.2 3.8 8.5 3l2 4.7-2 1.7a15 15 0 0 0 6.1 6.1l1.7-2L21 15.5l-.8 3.3a2.1 2.1 0 0 1-2.2 1.6A16.9 16.9 0 0 1 3.6 6a2.1 2.1 0 0 1 1.6-2.2Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
      </a>`;
}

function pageFor(service) {
  const name = escapeHtml(service.name);
  const description = escapeHtml(service.description);
  const title = `${name} | Locksmith Services in Metro Manila`;
  const metaDescription = `${service.description} Locksmith assistance in Metro Manila. Call 00000000.`;
  const safeMetaDescription = escapeHtml(metaDescription);
  const summary = escapeHtml(`${service.description} Contact us to discuss your locksmith needs in Metro Manila.`);

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta id="page-description" name="description" content="${safeMetaDescription}">
  <meta name="robots" content="index,follow">
  <meta name="theme-color" content="#ffffff">
  <meta property="og:type" content="article">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${safeMetaDescription}">
  <title id="page-title">${escapeHtml(title)}</title>
  <link rel="stylesheet" href="../css/styles.css">
  <script src="../js/service-data.js" defer></script>
  <script src="../js/site.js" defer></script>
</head>
<body>
  <header class="site-header">
    <nav class="nav-shell" aria-label="Main navigation">
      <a class="brand" href="../index.html" aria-label="Locksmith services home">
        <span class="brand-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10m-11 0h13v11h-13V10Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="15" r="1.2" fill="currentColor"/></svg></span>
        <span>Locksmith Services</span>
      </a>
      <button class="menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="primary-links">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <ul class="nav-links" id="primary-links">
        <li><a href="../index.html">Home</a></li>
        <li><a href="../services.html">Services</a></li>
        <li><a href="../index.html#gallery">Gallery</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="page-intro" id="page-intro">
      <p class="eyebrow">Locksmith services in Metro Manila</p>
      <h1 id="page-heading">${name}</h1>
      <p id="page-summary">${summary}</p>
      ${callButton()}
    </section>
    <section class="service-detail">
      <article class="service-article" id="page-body">
        <p>${description}</p>
        <h2>How this service can help</h2>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Nunc vitae sem a justo ullamcorper blandit. Integer at orci a metus posuere tincidunt. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae. Suspendisse potenti. Aenean vulputate, neque sed volutpat feugiat, nibh lacus interdum justo, non facilisis lectus velit sed augue.</p>
        <p>Every lock, key, door, and situation is different. Describe the issue and the type of property or vehicle when you call, so the right service can be discussed before work begins. If your situation is urgent, use the call button to get in touch.</p>
        <h2>Request locksmith assistance</h2>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur faucibus, metus sit amet sollicitudin suscipit, nibh ante faucibus magna, sed condimentum ipsum leo vitae turpis. Phasellus eget libero vel nulla tincidunt sodales. Fusce quis odio eget nulla porttitor placerat.</p>
        <p class="content-note">Replace this placeholder copy with service-specific details, service areas, process, and customer information. Confirm business claims and availability before publishing.</p>
      </article>
    </section>
  </main>
  <footer class="site-footer"><p>&copy; <span data-current-year></span> All rights reserved.</p></footer>
</body>
</html>
`;
}

for (const service of services) {
  fs.writeFileSync(
    path.join(outputDirectory, `${service.slug}.html`),
    pageFor(service),
    "utf8"
  );
}

console.log(`Generated ${services.length} service pages.`);
