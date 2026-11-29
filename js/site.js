(function () {
  "use strict";

  var services = window.locksmithServices || [];
  var gallery = window.locksmithGallery || [];

  function makeServiceCard(service) {
    var card = document.createElement("a");
    card.className = "service-card";
    card.href = "services/" + service.slug + ".html";
    card.innerHTML =
      '<div><h3>' + service.name + '</h3><p>' + service.description + '</p></div>' +
      '<span class="service-arrow" aria-hidden="true">↗</span>';
    return card;
  }

  document.querySelectorAll("[data-service-grid]").forEach(function (grid) {
    services.forEach(function (service) {
      grid.appendChild(makeServiceCard(service));
    });
  });

  var galleryGrid = document.querySelector("[data-gallery-grid]");
  if (galleryGrid) {
    gallery.forEach(function (filename, index) {
      var item = document.createElement("a");
      item.className = "gallery-item";
      item.href = "pictures/" + filename;
      item.setAttribute("aria-label", "Open locksmith gallery photo " + (index + 1));
      item.target = "_blank";
      item.rel = "noopener";
      var image = document.createElement("img");
      image.src = "pictures/" + filename;
      image.alt = "Locksmith service and lock work, gallery photo " + (index + 1);
      image.width = 228;
      image.height = 228;
      image.loading = "lazy";
      image.decoding = "async";
      item.appendChild(image);
      galleryGrid.appendChild(item);
    });
  }

  var menuButton = document.querySelector(".menu-toggle");
  var navLinks = document.querySelector(".nav-links");
  if (menuButton && navLinks) {
    menuButton.addEventListener("click", function () {
      var isOpen = menuButton.getAttribute("aria-expanded") === "true";
      menuButton.setAttribute("aria-expanded", String(!isOpen));
      navLinks.classList.toggle("is-open", !isOpen);
    });
    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        menuButton.setAttribute("aria-expanded", "false");
        navLinks.classList.remove("is-open");
      }
    });
  }

  var callButton = document.querySelector(".call-button");
  var visibilityTarget = document.querySelector("#hero, #page-intro");
  if (callButton && visibilityTarget && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      callButton.classList.toggle("is-floating", !entries[0].isIntersecting);
      callButton.setAttribute(
        "aria-label",
        entries[0].isIntersecting ? "Call now at 00000000" : "Call locksmith now at 00000000"
      );
    }, { threshold: 0.05 });
    observer.observe(visibilityTarget);
  }

  document.querySelectorAll("[data-current-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });
}());
