/* Catalogue pages: category dropdown, plus optional hero parallax.
   Used by the plant, human, and animal health pages.
   Each catalogue still filters if this file does not run. */
(function () {
  "use strict";

  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function mountFilter() {
    var chips = document.getElementById("chips");
    if (!chips || chips.dataset.drop === "1") return;
    var buttons = [].slice.call(chips.querySelectorAll(".cat-chip"));
    if (!buttons.length) return;
    chips.dataset.drop = "1";
    chips.removeAttribute("role");

    var drop = document.createElement("div");
    drop.className = "cat-drop";

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "cat-drop-btn";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML = '<span class="cat-drop-kicker">Category</span><span class="cat-drop-value"></span><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m6 9 6 6 6-6"/></svg>';

    var menu = document.createElement("div");
    menu.className = "cat-drop-menu";
    menu.setAttribute("role", "listbox");
    menu.setAttribute("aria-label", "Filter by category");
    menu.hidden = true;

    buttons.forEach(function (button) {
      button.setAttribute("role", "option");
      menu.appendChild(button);
    });

    var value = trigger.querySelector(".cat-drop-value");
    function sync() {
      var on = menu.querySelector(".cat-chip.is-on");
      value.textContent = on ? on.textContent : "All";
      menu.querySelectorAll(".cat-chip").forEach(function (button) {
        button.setAttribute("aria-selected", button.classList.contains("is-on") ? "true" : "false");
      });
    }
    function setOpen(open) {
      if (open) {
        var room = window.innerHeight - trigger.getBoundingClientRect().bottom;
        drop.classList.toggle("is-up", room < 240);
      }
      menu.hidden = !open;
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      drop.classList.toggle("is-open", open);
    }

    trigger.addEventListener("click", function () {
      setOpen(menu.hidden);
    });
    menu.addEventListener("click", function (event) {
      if (!event.target.closest(".cat-chip")) return;
      setOpen(false);
      requestAnimationFrame(sync);
    });
    document.addEventListener("click", function (event) {
      if (!drop.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setOpen(false);
        if (drop.contains(document.activeElement)) trigger.focus();
      }
    });

    drop.appendChild(trigger);
    drop.appendChild(menu);
    chips.appendChild(drop);
    sync();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountFilter);
  else mountFilter();

  if (reduce || !fine) return;

  var hero = document.querySelector(".page-hero");
  if (!hero) return;

  var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  function tick() {
    cx += (tx - cx) * 0.08;
    cy += (ty - cy) * 0.08;
    hero.style.setProperty("--px", cx.toFixed(4));
    hero.style.setProperty("--py", cy.toFixed(4));
    if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) raf = requestAnimationFrame(tick);
    else raf = 0;
  }
  function kick() { if (!raf) raf = requestAnimationFrame(tick); }

  hero.addEventListener("pointermove", function (e) {
    var r = hero.getBoundingClientRect();
    tx = (e.clientX - r.left) / r.width - 0.5;
    ty = (e.clientY - r.top) / r.height - 0.5;
    kick();
  }, { passive: true });
  hero.addEventListener("pointerleave", function () { tx = 0; ty = 0; kick(); });
})();
