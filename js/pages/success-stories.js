/* Success stories: optional extras. The page is complete without this file.
   - field-photo carousel
   - pointer spotlight on history cards ([data-spot])
   - eased pointer parallax on the title band (sets --px / --py on .story-hero)
   - marks finished reveals (.is-done) so hover transitions lose the stagger delay
*/
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  (function bootReel() {
    var reel = document.querySelector("[data-reel]");
    if (!reel) return;
    var track = reel.querySelector(".reel-track");
    var slides = Array.prototype.slice.call(track.children);
    var count = slides.length;
    if (!count) return;
    var index = 0;
    var timer = 0;
    var dots = reel.querySelector(".reel-dots");
    slides.forEach(function (_, i) {
      var button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", "Photograph " + (i + 1) + " of " + count);
      button.addEventListener("click", function () { go(i); });
      dots.appendChild(button);
    });
    var dotButtons = Array.prototype.slice.call(dots.children);

    function paint() {
      track.style.transform = "translate3d(" + (-index * 100) + "%,0,0)";
      slides.forEach(function (slide, i) {
        slide.setAttribute("aria-hidden", i === index ? "false" : "true");
      });
      dotButtons.forEach(function (button, i) {
        if (i === index) button.setAttribute("aria-current", "true");
        else button.removeAttribute("aria-current");
      });
    }

    function arm() {
      window.clearInterval(timer);
      if (reduce) return;
      timer = window.setInterval(function () { go(index + 1); }, 5500);
    }

    function go(next) {
      index = (next + count) % count;
      paint();
      arm();
    }

    reel.querySelector(".reel-next").addEventListener("click", function () { go(index + 1); });
    reel.querySelector(".reel-prev").addEventListener("click", function () { go(index - 1); });
    reel.addEventListener("keydown", function (event) {
      if (event.key === "ArrowRight") { event.preventDefault(); go(index + 1); }
      if (event.key === "ArrowLeft") { event.preventDefault(); go(index - 1); }
    });
    reel.addEventListener("mouseenter", function () { window.clearInterval(timer); });
    reel.addEventListener("mouseleave", arm);
    reel.addEventListener("focusin", function () { window.clearInterval(timer); });
    reel.addEventListener("focusout", function (event) {
      if (!reel.contains(event.relatedTarget)) arm();
    });

    var startX = 0;
    var dragging = false;
    var view = reel.querySelector(".reel-viewport");
    view.addEventListener("pointerdown", function (event) {
      if (event.target.closest(".reel-btn")) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      startX = event.clientX;
    });
    view.addEventListener("pointerup", function (event) {
      if (!dragging) return;
      dragging = false;
      var delta = event.clientX - startX;
      if (delta > 48) go(index - 1);
      else if (delta < -48) go(index + 1);
    });
    view.addEventListener("pointercancel", function () { dragging = false; });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) window.clearInterval(timer);
      else arm();
    });

    paint();
    arm();
  })();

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

  if (!reduce) {
    var line = document.querySelector(".storyline");
    if (line) {
      var drawn = 0;
      var target = 0;
      var running = false;
      var measure = function () {
        var rect = line.getBoundingClientRect();
        var view = window.innerHeight || 1;
        var passed = view * 1.05 - rect.top;
        target = Math.min(1, Math.max(0, passed / rect.height));
      };
      var frame = function () {
        drawn += (target - drawn) * 0.16;
        if (Math.abs(target - drawn) < 0.002) drawn = target;
        line.style.setProperty("--draw", drawn.toFixed(4));
        if (drawn !== target) requestAnimationFrame(frame);
        else running = false;
      };
      var kick = function () {
        measure();
        if (!running) {
          running = true;
          requestAnimationFrame(frame);
        }
      };
      line.style.setProperty("--draw", "0");
      kick();
      window.addEventListener("scroll", kick, { passive: true });
      window.addEventListener("resize", kick);
    }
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

  var hero = document.querySelector(".story-hero");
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
