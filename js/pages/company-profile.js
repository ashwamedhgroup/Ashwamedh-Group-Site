/* Company profile.
   - opens the three brochure pages in a lightbox
   - eased pointer parallax on the hero (sets --px / --py on .profile-hero)
   - marks finished reveals (.is-done) so later hover transitions stay immediate
   The page text is complete without this file. Without it, a brochure link opens the image itself.
*/
(function () {
  "use strict";

  function bootLightbox() {
    if (!window.GLightbox) return;
    GLightbox({ selector: ".glightbox" });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootLightbox);
  else bootLightbox();

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (reduce) return;

  document.addEventListener(
    "transitionend",
    function (e) {
      var t = e.target;
      if (e.propertyName === "translate" && t.classList && t.classList.contains("reveal") && t.classList.contains("is-in")) {
        t.classList.add("is-done");
      }
    },
    true
  );

  var hero = document.querySelector(".profile-hero");
  if (hero && finePointer) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    var tick = function () {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      hero.style.setProperty("--px", cx.toFixed(4));
      hero.style.setProperty("--py", cy.toFixed(4));
      raf = Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(tick) : 0;
    };
    var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener(
      "pointermove",
      function (e) {
        var r = hero.getBoundingClientRect();
        tx = (e.clientX - r.left) / r.width - 0.5;
        ty = (e.clientY - r.top) / r.height - 0.5;
        kick();
      },
      { passive: true }
    );
    hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
  }
})();
