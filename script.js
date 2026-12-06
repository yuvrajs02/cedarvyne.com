/* =========================================================================
   Cedar Vyne — shared behaviour
   Loaded at the bottom of every page with <script src="script.js"></script>.
   Nothing here needs a build step or a library.
   -------------------------------------------------------------------------
   1. Sticky header state
   2. Mobile menu
   3. Dropdown menus (click / keyboard, touch friendly)
   4. Reveal-on-scroll animation
   5. Back-to-top button
   ========================================================================= */
(function () {
  "use strict";

  var header = document.getElementById("header");
  var navToggle = document.getElementById("navToggle");
  var nav = document.getElementById("nav");
  var scrollTop = document.getElementById("scrollTop");
  var body = document.body;

  /* ---------------------------------------------------------------- 1. */
  /* Keep the header transparent over the hero, solid once you scroll.     */
  function syncHeader() {
    if (!header) return;
    var solid = window.scrollY > 24 || body.classList.contains("nav-open");
    header.classList.toggle("is-solid", solid);
  }

  /* ---------------------------------------------------------------- 2. */
  /* Full-screen menu on small screens.                                    */
  function setMenu(open) {
    body.classList.toggle("nav-open", open);
    if (navToggle) navToggle.setAttribute("aria-expanded", String(open));
    if (!open) closeAllDropdowns();
    syncHeader();
  }

  function closeAllDropdowns() {
    document.querySelectorAll(".nav-item.is-open").forEach(function (item) {
      item.classList.remove("is-open");
      var button = item.querySelector(".nav-link");
      if (button) button.setAttribute("aria-expanded", "false");
    });
  }

  if (navToggle) {
    navToggle.addEventListener("click", function () {
      setMenu(!body.classList.contains("nav-open"));
    });
  }

  /* ---------------------------------------------------------------- 3. */
  /* Buttons that open a sub-menu. Hover handles desktop, this handles     */
  /* touch, keyboard and the mobile panel.                                 */
  document.querySelectorAll(".nav-item.has-menu").forEach(function (item) {
    var button = item.querySelector(".nav-link");
    if (!button) return;
    button.setAttribute("aria-expanded", "false");

    button.addEventListener("click", function (event) {
      event.preventDefault();
      var isOpen = item.classList.contains("is-open");
      closeAllDropdowns();
      item.classList.toggle("is-open", !isOpen);
      button.setAttribute("aria-expanded", String(!isOpen));
    });
  });

  document.addEventListener("click", function (event) {
    if (!event.target.closest(".nav-item.has-menu")) closeAllDropdowns();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    closeAllDropdowns();
    if (body.classList.contains("nav-open")) setMenu(false);
  });

  /* Close the panel after choosing a link. */
  if (nav) {
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a") && window.innerWidth <= 960) setMenu(false);
    });
  }

  /* Reset the panel if the window grows past the breakpoint. */
  var resizeTimer;
  window.addEventListener("resize", function () {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(function () {
      if (window.innerWidth > 960 && body.classList.contains("nav-open")) {
        setMenu(false);
      }
    }, 150);
  });

  /* ---------------------------------------------------------------- 4. */
  var revealItems = document.querySelectorAll("[data-reveal]");
  if (revealItems.length) {
    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
      );
      revealItems.forEach(function (item) {
        observer.observe(item);
      });
    } else {
      revealItems.forEach(function (item) {
        item.classList.add("is-revealed");
      });
    }
  }

  /* ---------------------------------------------------------------- 5. */
  function syncScrollTop() {
    if (!scrollTop) return;
    scrollTop.classList.toggle("is-visible", window.scrollY > 700);
  }

  if (scrollTop) {
    scrollTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
    });
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      syncHeader();
      syncScrollTop();
      ticking = false;
    });
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  syncHeader();
  syncScrollTop();
})();

/* The newsletter form. It posts to the endpoint set in forms-config.js. With
   no endpoint configured it only thanks the visitor and sends nothing. */
(function () {
  var form = document.querySelector(".newsletter-form");
  if (!form) return;

  var config = window.CEDAR_VYNE_FORMS || {};
  var endpoint = (config.newsletterEndpoint || "").trim();

  function setNote(text, state) {
    var note = form.querySelector(".newsletter-note");
    if (!note) return;
    note.textContent = text;
    if (state) {
      note.setAttribute("data-state", state);
    } else {
      note.removeAttribute("data-state");
    }
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      setNote("Please enter a valid email address.", "error");
      var invalid = form.querySelector(":invalid");
      if (invalid) invalid.focus();
      return;
    }

    var button = form.querySelector("button");
    var originalLabel = button ? button.textContent : "";

    if (!endpoint) {
      if (button) {
        button.textContent = "You're on the list";
        button.disabled = true;
      }
      setNote("Thanks — we'll write when there's something worth reading.");
      return;
    }

    var data = new FormData(form);
    data.append("form", config.newsletterLabel || "newsletter");
    data.append("page", window.location.pathname);

    if (button) {
      button.disabled = true;
      button.textContent = "Sending…";
    }
    setNote("One moment…");

    fetch(endpoint, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" },
    })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        if (button) button.textContent = "You're on the list";
        setNote("Thanks — we'll write when there's something worth reading.", "success");
      })
      .catch(function () {
        if (button) {
          button.disabled = false;
          button.textContent = originalLabel;
        }
        setNote("That did not send. Please try again, or email hello@cedarvyne.com.", "error");
      });
  });
})();
