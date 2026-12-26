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
  return `<div class="call-actions" data-call-actions>
        <div class="call-options" id="call-options">
          <a class="call-button" href="tel:+639213609500" aria-label="Call E.L Locksmith Services at 0921 360 9500">
            <span class="call-label">Call now</span><span class="call-number">0921 360 9500</span>
          </a>
          <a class="call-button" href="tel:+639705288108" aria-label="Call E.L Locksmith Services at 0970 528 8108">
            <span class="call-label">Call now</span><span class="call-number">0970 528 8108</span>
          </a>
        </div>
        <button class="call-button call-toggle" type="button" aria-label="Show phone numbers" aria-expanded="false" aria-controls="call-options">
          <span class="call-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M5.2 3.8 8.5 3l2 4.7-2 1.7a15 15 0 0 0 6.1 6.1l1.7-2L21 15.5l-.8 3.3a2.1 2.1 0 0 1-2.2 1.6A16.9 16.9 0 0 1 3.6 6a2.1 2.1 0 0 1 1.6-2.2Z" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <span class="call-label">Call now</span>
        </button>
      </div>`;
}

function pageFor(service) {
  const name = escapeHtml(service.name);
  const description = escapeHtml(service.description);
  const title = `${name} | Locksmith Services in Metro Manila`;
  const metaDescription = `${service.description} Locksmith assistance in Metro Manila. Call 0921 360 9500 or 0970 528 8108.`;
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
        <img class="brand-mark" src="../assets/logo.jpg" alt="">
        <span>E.L Locksmith Services 24/7</span>
      </a>
      <button class="menu-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="primary-links">
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
      </button>
      <ul class="nav-links" id="primary-links">
        <li><a href="../index.html">Home</a></li>
        <li><a href="../services.html">Services</a></li>
        <li><a href="../index.html#gallery">Gallery</a></li>
        <li><a class="facebook-link" href="https://www.facebook.com/profile.php?id=100089808969956" target="_blank" rel="noopener noreferrer" aria-label="Visit E.L Locksmith Services 24/7 on Facebook">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.6 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.6 1.6-1.6H17V3.1c-.8-.1-1.7-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5v2.2H7.1v3.2H10V21h3.6Z"/></svg>
          <span>Facebook</span>
        </a></li>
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
        <p>Need locksmith help now? Call <a href="tel:+639213609500">0921 360 9500</a> or <a href="tel:+639705288108">0970 528 8108</a>. Share your location and describe the issue so we can discuss suitable service options and current availability.</p>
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
