(function () {
  function boot() {
    if (!window.GLightbox) return;
    GLightbox({ selector: ".glightbox" });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
