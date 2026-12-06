(() => {
  "use strict";

  const installButton = document.getElementById("installButton");
  let installPrompt = null;

  function isStandalone() {
    return window.matchMedia?.("(display-mode: standalone)")?.matches === true ||
      window.navigator.standalone === true;
  }

  if (installButton) installButton.hidden = true;

  // GitHub Pages is served over HTTPS. Do not register on insecure origins.
  if ("serviceWorker" in navigator && window.isSecureContext) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./" })
        .then(registration => registration.update().catch(() => {}))
        .catch(error => console.warn("Service worker registration failed:", error));
    }, { once: true });
  }

  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    if (installButton && !isStandalone()) installButton.hidden = false;
  });

  installButton?.addEventListener("click", async () => {
    if (!installPrompt) return;
    installButton.disabled = true;
    try {
      await installPrompt.prompt();
      await installPrompt.userChoice;
    } catch (error) {
      console.warn("Install prompt could not be completed:", error);
    } finally {
      installPrompt = null;
      installButton.disabled = false;
      installButton.hidden = true;
    }
  });

  window.addEventListener("appinstalled", () => {
    installPrompt = null;
    if (installButton) installButton.hidden = true;
  });
})();