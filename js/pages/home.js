/* Home page extras. Optional: the page is complete without this file.
   - pointer spotlight on pillar cards   ([data-spot])
   - hero pointer parallax               (sets --px / --py on .hero)
   - scroll parallax fallback            (browsers without scroll-driven animations)
   - banner strip arrows                 (#bannerTrack + [data-track])
*/
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Spotlight follows the pointer inside each card */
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

  /* Banner strip arrows */
  var track = document.getElementById("bannerTrack");
  if (track) {
    document.querySelectorAll("[data-track]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = track.querySelector("figure");
        var step = card ? card.getBoundingClientRect().width + 24 : track.clientWidth * 0.8;
        track.scrollBy({ left: btn.getAttribute("data-track") === "next" ? step : -step, behavior: reduce ? "auto" : "smooth" });
      });
    });
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        track.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * 320, behavior: reduce ? "auto" : "smooth" });
        e.preventDefault();
      }
    });
  }

  if (reduce) return;

  /* Mark reveals as finished so hover transitions lose the stagger delay */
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

  /* Hero pointer parallax, eased with a lerp so it glides instead of stepping */
  var hero = document.querySelector(".hero");
  if (hero && finePointer) {
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    var tick = function () {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      hero.style.setProperty("--px", cx.toFixed(4));
      hero.style.setProperty("--py", cy.toFixed(4));
      if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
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

  /* Scroll parallax fallback where animation-timeline is not supported */
  var supportsTimeline = window.CSS && CSS.supports && CSS.supports("animation-timeline: scroll()");
  var bg = document.querySelector(".hero-bg");
  if (bg && !supportsTimeline) {
    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          var y = Math.min(window.scrollY, window.innerHeight);
          bg.style.transform = "translate3d(0," + (y * 0.12).toFixed(1) + "px,0)";
          ticking = false;
        });
      },
      { passive: true }
    );
  }
})();