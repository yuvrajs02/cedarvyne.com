/* =========================================================================
   Cedar Vyne — forms-config.js
   THE ONE FILE TO EDIT SO THE FORMS CAPTURE DETAILS.

   Loaded on every page, just before script.js. Both forms post to whatever
   address you paste below. Leave a value as "" and that form keeps its
   current front-end-only behaviour: the visitor still gets the PDF or the
   thank-you line, but nothing is saved anywhere.

   Three ways to get an endpoint — pick one.

   1. A form service (no server, about two minutes)
      Formspree (formspree.io) → New form → copy the endpoint, which looks like
        https://formspree.io/f/abcdwxyz
      Paste that as the value below. Netlify Forms, Basin, Getform, Tally and
      Zapier/Make webhooks work the same way: paste their POST URL.

   2. Your own PHP on Hostinger (the file form-handler.php is in this folder)
      Upload form-handler.php next to index.html, open it and set $to to your
      inbox, then use the same relative URL for both forms:
        newsletterEndpoint: "form-handler.php",
        downloadEndpoint:   "form-handler.php",

   3. Google Apps Script, Google Sheets webhook, Zapier, Make, n8n —
      any URL that accepts a normal form POST.

   What is sent:
     download   → name, email, role, details, file, resource, form, page
     newsletter → email, form, page
   Sent as multipart/form-data with "Accept: application/json", which both
   Formspree and form-handler.php understand. Nothing is sent if the endpoint
   is empty, and a failed send never blocks the PDF download.
   ========================================================================= */

window.CEDAR_VYNE_FORMS = {
  /* The subscribe box in the footer band of blog.html. */
  newsletterEndpoint: "",

  /* The "Before you download" dialog on resources.html. */
  downloadEndpoint: "",

  /* A hidden "form" field is added to every submission so one inbox can tell
     the two apart. Change these labels only if you want different wording. */
  newsletterLabel: "newsletter",
  downloadLabel: "download",
};
