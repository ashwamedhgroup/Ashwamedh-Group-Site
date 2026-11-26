/* Header drawer, dropdowns, and the height other sticky bars sit under.
   No library. Dropdown parents are buttons; destinations are real links. */
(function () {
  var header = document.getElementById("siteNav");
  if (!header) return;
  var nav = document.getElementById("agNav");
  var burger = header.querySelector(".ag-burger");
  var backdrop = header.querySelector(".ag-backdrop");
  var mq = window.matchMedia("(max-width: 991.98px)");
  var root = document.documentElement;

  function setOffset() {
    var h = header.getBoundingClientRect().height;
    root.style.setProperty("--ag-header-h", h + "px");
    root.style.setProperty("--az-nav", h + "px");
    var sub = document.getElementById("azSub");
    var subH = sub ? sub.getBoundingClientRect().height : 0;
    root.style.setProperty("--az-offset", h + subH + "px");
  }

  function syncInert() {
    if (!nav) return;
    if (mq.matches && !header.classList.contains("is-open")) nav.setAttribute("inert", "");
    else nav.removeAttribute("inert");
  }

  function closeDrops(except) {
    header.querySelectorAll(".ag-drop.is-open").forEach(function (drop) {
      if (drop === except) return;
      drop.classList.remove("is-open");
      var btn = drop.querySelector(".ag-drop-btn");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function closeDrawer(restore) {
    var wasOpen = header.classList.contains("is-open");
    header.classList.remove("is-open");
    root.classList.remove("ag-lock");
    if (burger) {
      burger.setAttribute("aria-expanded", "false");
      burger.setAttribute("aria-label", "Open menu");
    }
    if (backdrop) backdrop.hidden = true;
    syncInert();
    if (restore && wasOpen && burger) burger.focus();
  }

  function openDrawer() {
    closeDrops();
    header.classList.add("is-open");
    root.classList.add("ag-lock");
    if (burger) {
      burger.setAttribute("aria-expanded", "true");
      burger.setAttribute("aria-label", "Close menu");
    }
    if (backdrop) backdrop.hidden = false;
    syncInert();
    var first = nav && nav.querySelector("a, button");
    if (first) first.focus();
  }

  function visible(el) {
    return !el.hidden && el.getClientRects().length > 0;
  }

  function focusable() {
    return Array.prototype.filter.call(header.querySelectorAll("a[href], button"), function (el) {
      if (el.classList.contains("ag-backdrop")) return false;
      return visible(el);
    });
  }

  if (burger) {
    burger.addEventListener("click", function () {
      if (header.classList.contains("is-open")) closeDrawer(false);
      else openDrawer();
    });
  }
  if (backdrop) backdrop.addEventListener("click", function () { closeDrawer(true); });

  header.querySelectorAll(".ag-drop").forEach(function (drop) {
    var btn = drop.querySelector(".ag-drop-btn");
    var menu = drop.querySelector(".ag-drop-menu");
    if (!btn || !menu) return;
    function links() {
      return Array.prototype.slice.call(menu.querySelectorAll("a"));
    }
    function open(focusEl) {
      closeDrops(drop);
      drop.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      if (focusEl) focusEl.focus();
    }
    function close() {
      drop.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    }
    btn.addEventListener("click", function () {
      if (drop.classList.contains("is-open")) close();
      else open();
    });
    btn.addEventListener("keydown", function (e) {
      var items = links();
      if (e.key === "Escape" && drop.classList.contains("is-open")) {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      if (!items.length) return;
      if (e.key === "ArrowDown") { e.preventDefault(); open(items[0]); }
      else if (e.key === "ArrowUp") { e.preventDefault(); open(items[items.length - 1]); }
    });
    menu.addEventListener("keydown", function (e) {
      var items = links();
      var i = items.indexOf(document.activeElement);
      if (e.key === "ArrowDown") {
        e.preventDefault();
        items[(i + 1 + items.length) % items.length].focus();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        items[(i - 1 + items.length) % items.length].focus();
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
        btn.focus();
      }
    });
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) close();
    });
    drop.addEventListener("mouseenter", function () {
      if (mq.matches) return;
      btn.setAttribute("aria-expanded", "true");
    });
    drop.addEventListener("mouseleave", function () {
      if (mq.matches || drop.contains(document.activeElement)) return;
      if (!drop.classList.contains("is-open")) btn.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", function (e) {
    if (!header.contains(e.target)) {
      closeDrops();
      return;
    }
    var drop = e.target.closest(".ag-drop");
    closeDrops(drop || undefined);
  });

  document.addEventListener("focusin", function (e) {
    header.querySelectorAll(".ag-drop.is-open").forEach(function (drop) {
      if (drop.contains(e.target)) return;
      drop.classList.remove("is-open");
      var btn = drop.querySelector(".ag-drop-btn");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      var open = header.querySelector(".ag-drop.is-open");
      if (open && open.contains(document.activeElement)) return;
      if (header.classList.contains("is-open")) {
        e.preventDefault();
        closeDrawer(true);
      } else {
        closeDrops();
      }
      return;
    }
    if (e.key !== "Tab" || !mq.matches || !header.classList.contains("is-open")) return;
    var items = focusable();
    if (items.length < 2) return;
    var first = items[0];
    var last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !header.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  if (nav) {
    nav.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (!link || !mq.matches) return;
      var href = link.getAttribute("href") || "";
      if (!href || href.charAt(0) === "#") return;
      closeDrawer(false);
    });
  }

  if (mq.addEventListener) {
    mq.addEventListener("change", function () {
      if (!mq.matches) closeDrawer(false);
      syncInert();
      setOffset();
    });
  }

  header.querySelectorAll(".ag-year").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });
  document.querySelectorAll(".ag-footer .ag-year").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  setOffset();
  syncInert();
  window.addEventListener("resize", setOffset);
  window.addEventListener("load", setOffset);
  if (window.ResizeObserver) new ResizeObserver(setOffset).observe(header);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setOffset);
})();
