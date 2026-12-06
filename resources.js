/* =========================================================================
   Cedar Vyne — resources.js
   The download dialog on resources.html.
   Details go to the endpoint set in forms-config.js; the PDF then downloads
   straight from the visitor's browser. With no endpoint set, the dialog
   validates and downloads without sending anything.
   ========================================================================= */
(function () {
  "use strict";

  var modal = document.getElementById("downloadModal");
  var form = document.getElementById("downloadForm");
  if (!modal || !form) return;

  var config = window.CEDAR_VYNE_FORMS || {};
  var endpoint = (config.downloadEndpoint || "").trim();

  var fileInput = document.getElementById("resourceFile");
  var titleInput = document.getElementById("resourceTitle");
  var intro = document.getElementById("downloadIntro");
  var note = document.getElementById("formNote");
  var nameField = document.getElementById("resourceName");
  var triggers = document.querySelectorAll(".download-trigger");
  var lastTrigger = null;

  function openModal(trigger) {
    lastTrigger = trigger;
    fileInput.value = trigger.dataset.file || "";
    titleInput.value = trigger.dataset.title || "";
    intro.textContent =
      "Tell us a little about yourself and “" +
      (trigger.dataset.title || "this resource") +
      "” is yours straight away.";
    note.textContent = "We will not add you to a list you did not ask for.";
    note.className = "form-note";
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    window.setTimeout(function () {
      nameField.focus();
    }, 60);
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
    lastTrigger = null;
  }

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      openModal(trigger);
    });
  });

  modal.addEventListener("click", function (event) {
    if (event.target.hasAttribute("data-close-modal")) closeModal();
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  /* Keep keyboard focus inside the dialog while it is open. */
  modal.addEventListener("keydown", function (event) {
    if (event.key !== "Tab") return;
    var focusable = modal.querySelectorAll(
      'button, input:not([type="hidden"]), select, textarea, a[href]'
    );
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function startDownload(file) {
    var link = document.createElement("a");
    link.href = file;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /* Post the details to the endpoint. Resolves true when nothing needed
     sending or the endpoint accepted them, false on any failure — a failed
     send must never stop the visitor getting their PDF. */
  function sendDetails() {
    if (!endpoint) return Promise.resolve(true);
    if (typeof fetch !== "function") return Promise.resolve(false);

    var data = new FormData(form);
    data.append("form", config.downloadLabel || "download");
    data.append("page", window.location.pathname);

    return fetch(endpoint, {
      method: "POST",
      body: data,
      headers: { Accept: "application/json" },
      keepalive: true,
    })
      .then(function (response) {
        return response.ok;
      })
      .catch(function () {
        return false;
      });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!form.checkValidity()) {
      note.textContent = "Please add your name, a valid email and your role.";
      note.className = "form-note is-error";
      var invalid = form.querySelector(":invalid");
      if (invalid) invalid.focus();
      return;
    }

    note.textContent = endpoint
      ? "Saving your details…"
      : "Thank you — your download is starting.";
    note.className = "form-note is-ready";

    var file = fileInput.value;
    var trigger = lastTrigger;

    sendDetails().then(function (saved) {
      startDownload(file);
      closeModal();
      form.reset();

      if (trigger) {
        var label = trigger.innerHTML;
        trigger.textContent = "Download started ✓";
        window.setTimeout(function () {
          trigger.innerHTML = label;
        }, 4000);
      }

      if (!saved) {
        window.console &&
          console.warn(
            "Cedar Vyne: the download form could not reach " +
              endpoint +
              ". The PDF was still downloaded."
          );
      }
    });
  });
})();
