/* ==========================================================================
   markmedhat — behavior
   Sections: config, QR code, subscribe form, PWA install, service worker
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------ *
   * CONFIG — edit these two values for your own deployment
   * ------------------------------------------------------------------ */

  // Leave empty to auto-use the page's own URL once deployed (recommended).
  // Or hard-code your production URL, e.g. "https://markmedhat.vercel.app/"
  const SITE_URL = "";

  // Subscription endpoint. This project ships with NO backend by default.
  // To make the "Subscribe" form actually store emails, create a free
  // form endpoint at https://formspree.io (or any provider that accepts a
  // POST with an "email" field) and paste the endpoint URL below.
  // Until this is set, the form will show a clear "not connected" message
  // instead of silently pretending to succeed.
  const SUBSCRIBE_ENDPOINT = ""; // e.g. "https://formspree.io/f/xxxxxxx"

  /* ------------------------------------------------------------------ *
   * Footer year
   * ------------------------------------------------------------------ */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ------------------------------------------------------------------ *
   * QR code
   * ------------------------------------------------------------------ */
  const qrContainer = document.getElementById("qr-code");
  if (qrContainer && window.QRCode) {
    const targetUrl = SITE_URL || window.location.href;
    // eslint-disable-next-line no-new
    new window.QRCode(qrContainer, {
      text: targetUrl,
      width: 160,
      height: 160,
      colorDark: "#1f2430",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.M,
    });
  } else if (qrContainer) {
    qrContainer.textContent = "QR code unavailable offline.";
  }

  /* ------------------------------------------------------------------ *
   * Subscribe form
   * ------------------------------------------------------------------ */
  const form = document.getElementById("subscribe-form");
  const emailInput = document.getElementById("subscribe-email");
  const errorEl = document.getElementById("subscribe-error");
  const statusEl = document.getElementById("subscribe-status");
  const submitBtn = document.getElementById("subscribe-submit");

  function setStatus(message, state) {
    statusEl.textContent = message;
    if (state) {
      statusEl.setAttribute("data-state", state);
    } else {
      statusEl.removeAttribute("data-state");
    }
  }

  function validateEmail(value) {
    // Simple, permissive RFC-5322-ish check — good enough for client-side UX.
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  if (form && emailInput) {
    emailInput.addEventListener("input", () => {
      emailInput.setAttribute("data-touched", "true");
      if (validateEmail(emailInput.value)) {
        errorEl.textContent = "";
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      emailInput.setAttribute("data-touched", "true");
      const email = emailInput.value.trim();

      if (!validateEmail(email)) {
        errorEl.textContent = "Please enter a valid email address.";
        emailInput.focus();
        return;
      }
      errorEl.textContent = "";

      if (!SUBSCRIBE_ENDPOINT) {
        setStatus(
          "Subscriptions aren't connected to a backend yet — see README.md to add a free Formspree (or similar) endpoint.",
          "error"
        );
        return;
      }

      submitBtn.disabled = true;
      setStatus("Sending…");

      try {
        const response = await fetch(SUBSCRIBE_ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        });

        if (response.ok) {
          setStatus("Thanks — you're subscribed! 🎉", "success");
          form.reset();
          emailInput.removeAttribute("data-touched");
        } else {
          setStatus("Something went wrong. Please try again in a moment.", "error");
        }
      } catch (err) {
        setStatus("Network error — please check your connection and try again.", "error");
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * PWA install (Android/Chrome)
   * ------------------------------------------------------------------ */
  const installBanner = document.getElementById("install-banner");
  const installButton = document.getElementById("install-button");
  const iosHint = document.getElementById("ios-hint");
  let deferredPrompt = null;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredPrompt = event;
    if (installBanner) installBanner.setAttribute("data-visible", "true");
  });

  if (installButton) {
    installButton.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      if (installBanner) installBanner.setAttribute("data-visible", "false");
    });
  }

  window.addEventListener("appinstalled", () => {
    if (installBanner) installBanner.setAttribute("data-visible", "false");
  });

  // iOS Safari has no beforeinstallprompt — show manual instructions instead.
  function isIos() {
    return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
  }
  function isInStandaloneMode() {
    return (
      "standalone" in window.navigator && window.navigator.standalone
    );
  }
  if (isIos() && !isInStandaloneMode() && iosHint) {
    iosHint.setAttribute("data-visible", "true");
  }

  /* ------------------------------------------------------------------ *
   * Service worker registration
   * ------------------------------------------------------------------ */
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("service-worker.js").catch(() => {
        /* registration failures shouldn't block the page */
      });
    });
  }
})();
