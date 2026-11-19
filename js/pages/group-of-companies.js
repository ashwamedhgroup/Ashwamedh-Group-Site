/* Leadership: optional extras. The page is complete without this file.
   - pointer spotlight on vision panels and cards ([data-spot])
   - eased pointer parallax on the hero  (sets --px / --py on .group-hero)
   - marks finished reveals (.is-done) so hover transitions lose the stagger delay
*/
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer) {
    document.querySelectorAll("[data-spot]").forEach(function (el) {
      el.addEventListener(
        "pointermove",
        function (e) {
          var r = el.getBoundingClientRect();
          el.style.setProperty("--mx", e.clientX - r.left + "px");
          el.style.setProperty("--my", e.clientY - r.top + "px");
        },
        { passive: true }
      );
    });
  }

  /* Switcher: highlight the company in view */
  var links = Array.prototype.slice.call(document.querySelectorAll(".switcher a"));
  if (links.length && "IntersectionObserver" in window) {
    var byId = {};
    links.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) { a.removeAttribute("aria-current"); });
          var a = byId[en.target.id];
          if (a) a.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    document.querySelectorAll(".firm").forEach(function (el) { spy.observe(el); });
  }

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

  var hero = document.querySelector(".group-hero");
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