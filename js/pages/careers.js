/* Careers: eased pointer parallax on the hero. The page is complete without this file. */
(function () {
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hero = document.querySelector(".page-hero");
  if (reduce || !hero || !finePointer) return;
  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  var tick = function () {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    hero.style.setProperty("--px", cx.toFixed(4));
    hero.style.setProperty("--py", cy.toFixed(4));
    raf = Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005 ? requestAnimationFrame(tick) : 0;
  };
  var kick = function () { if (!raf) raf = requestAnimationFrame(tick); };
  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
    kick();
  }, { passive: true });
  hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
})();
