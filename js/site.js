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

  var callActions = document.querySelector("[data-call-actions]");
  var visibilityTarget = document.querySelector("#hero, #page-intro");
  var callToggle = callActions && callActions.querySelector(".call-toggle");
  if (callActions && callToggle) {
    callToggle.addEventListener("click", function () {
      var isOpen = callToggle.getAttribute("aria-expanded") === "true";
      callToggle.setAttribute("aria-expanded", String(!isOpen));
      callActions.classList.toggle("is-open", !isOpen);
      callToggle.setAttribute("aria-label", isOpen ? "Show phone numbers" : "Choose a phone number to call");
    });

    document.addEventListener("click", function (event) {
      if (!callActions.contains(event.target)) {
        callActions.classList.remove("is-open");
        callToggle.setAttribute("aria-expanded", "false");
        callToggle.setAttribute("aria-label", "Show phone numbers");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        callActions.classList.remove("is-open");
        callToggle.setAttribute("aria-expanded", "false");
        callToggle.setAttribute("aria-label", "Show phone numbers");
      }
    });
  }

  if (callActions && visibilityTarget && "IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      var isFloating = !entries[0].isIntersecting;
      callActions.classList.toggle("is-floating", isFloating);
      if (!isFloating) {
        callActions.classList.remove("is-open");
        if (callToggle) {
          callToggle.setAttribute("aria-expanded", "false");
          callToggle.setAttribute("aria-label", "Show phone numbers");
        }
      }
      callToggle && callToggle.setAttribute(
        "aria-label",
        isFloating ? "Choose a phone number to call" : "Show phone numbers"
      );
    }, { threshold: 0.05 });
    observer.observe(visibilityTarget);
  }

  document.querySelectorAll("[data-current-year]").forEach(function (element) {
    element.textContent = String(new Date().getFullYear());
  });
}());
