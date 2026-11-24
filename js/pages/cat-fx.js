/* Catalogue hero glow: passes the pointer position to CSS as --gx / --gy
   on the hero and on each stat card. Purely cosmetic and safe to remove. */
(function () {
  "use strict";

  var hero = document.querySelector(".cat-hero");
  if (!hero) return;
  if (!window.matchMedia || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  function track(el) {
    var frame = 0;
    el.addEventListener(
      "pointermove",
      function (e) {
        if (frame) return;
        frame = requestAnimationFrame(function () {
          frame = 0;
          var r = el.getBoundingClientRect();
          el.style.setProperty("--gx", e.clientX - r.left + "px");
          el.style.setProperty("--gy", e.clientY - r.top + "px");
        });
      },
      { passive: true }
    );
  }

  track(hero);
  hero.querySelectorAll(".cat-stat").forEach(track);
})();
