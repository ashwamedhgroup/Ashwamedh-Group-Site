/* Testimonials.
   A film stays a poster until it is chosen, then the poster is swapped for the player.
   Also highlights the chapter in view, eases the hero arcs with the pointer,
   and clears the reveal delay once a card has settled.
*/
(function () {
  "use strict";

  document.querySelectorAll(".yt").forEach(function (button) {
    button.addEventListener("click", function () {
      var id = button.getAttribute("data-yt");
      if (!id) return;
      var frame = document.createElement("iframe");
      frame.className = "yt-frame";
      frame.src = "https://www.youtube.com/embed/" + id + "?autoplay=1";
      frame.title = button.getAttribute("data-title") || "Client testimonial";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      frame.allowFullscreen = true;
      button.replaceWith(frame);
    });
  });

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Switcher: highlight the chapter in view */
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
    document.querySelectorAll(".chapter").forEach(function (el) { spy.observe(el); });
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

  var hero = document.querySelector(".voice-hero");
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