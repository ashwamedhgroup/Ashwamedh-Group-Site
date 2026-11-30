/* Reveals, count-up, navbar scroll state, hero parallax, WhatsApp forms.
   Content stays visible when this file does not run: CSS only hides
   .reveal after <html class="js">, and scripting:none / reduced-motion
   put it back. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function showAll() {
    document.querySelectorAll(".reveal, .ag-title").forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  function boot() {
    var nav = document.getElementById("siteNav");
    if (nav) {
      var onScroll = function () {
        nav.classList.toggle("is-scrolled", window.scrollY > 40);
      };
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    if (!root.classList.contains("js") || reduce || !("IntersectionObserver" in window)) {
      showAll();
    } else {
      var io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          });
        },
        { threshold: 0.15, rootMargin: "0px 0px -8% 0px" }
      );
      document.querySelectorAll(".reveal, .ag-title").forEach(function (el) {
        io.observe(el);
      });
    }

    document.querySelectorAll("[data-count]").forEach(function (el) {
      var end = Number(el.getAttribute("data-count"));
      if (!Number.isFinite(end)) return;
      el.textContent = String(end);
      if (reduce || !("IntersectionObserver" in window)) return;
      var started = false;
      var watcher = new IntersectionObserver(
        function (entries) {
          if (!entries[0].isIntersecting || started) return;
          started = true;
          watcher.disconnect();
          var start = performance.now();
          var duration = 900;
          function tick(now) {
            var progress = Math.min(1, (now - start) / duration);
            var eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = String(Math.round(end * eased));
            if (progress < 1) requestAnimationFrame(tick);
          }
          requestAnimationFrame(tick);
        },
        { threshold: 0.5 }
      );
      watcher.observe(el);
    });

    var heroImg = document.querySelector(".hero-bg img");
    if (heroImg && !reduce) {
      var onParallax = function () {
        var y = Math.min(window.scrollY, 700);
        heroImg.style.transform = "translate3d(0," + y * 0.06 + "px,0)";
      };
      onParallax();
      window.addEventListener("scroll", onParallax, { passive: true });
    }

    document.querySelectorAll("img.ag-img").forEach(function (img) {
      var mark = function () { img.classList.add("is-ready"); };
      if (img.complete && img.naturalWidth) mark();
      else img.addEventListener("load", mark);
    });

    document.querySelectorAll("form[data-ag-form]").forEach(function (form) {
      form.querySelectorAll(".ag-consent a").forEach(function (link) {
        link.addEventListener("click", function (event) {
          event.stopPropagation();
        });
      });
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var invalid = false;
        form.querySelectorAll("[required]").forEach(function (field) {
          if (!field.checkValidity()) {
            invalid = true;
            field.setAttribute("aria-invalid", "true");
          } else {
            field.removeAttribute("aria-invalid");
          }
        });
        if (invalid) {
          var first = form.querySelector('[aria-invalid="true"]');
          if (first) first.focus();
          return;
        }
        var phone = form.getAttribute("data-ag-wa") || "917768004545";
        var text = waMessage(form);
        window.open("https://wa.me/" + phone + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer");
      });
    });
  }

  function fieldValue(form, name) {
    var field = form.elements[name];
    return field ? String(field.value || "").trim() : "";
  }

  function waMessage(form) {
    var name = fieldValue(form, "name");
    var subject = fieldValue(form, "Subject") || fieldValue(form, "subject");
    var message = fieldValue(form, "message");
    var whatsapp = fieldValue(form, "whatsapp");
    if (name || subject || message) {
      var lines = [];
      if (name) lines.push("Name: " + name);
      if (subject) lines.push("Subject: " + subject);
      if (message) lines.push(message);
      return lines.join("\n") || "Hello, I would like to enquire.";
    }
    if (whatsapp) return "Hello, please add this WhatsApp number for daily updates: " + whatsapp;
    return "Hello, I would like to enquire.";
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
