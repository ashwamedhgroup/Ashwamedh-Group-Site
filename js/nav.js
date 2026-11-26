/* Close the phone menu after a real navigation link is chosen. */
(function () {
  function boot() {
    var root = document.getElementById("navbarCollapse");
    if (!root || !window.bootstrap || !window.bootstrap.Collapse) return;
    root.addEventListener("click", function (event) {
      var link = event.target.closest("a");
      if (!link || !root.contains(link)) return;
      if (link.classList.contains("dropdown-toggle")) return;
      if (link.getAttribute("data-bs-toggle") === "dropdown") return;
      var href = link.getAttribute("href") || "";
      if (!href || href.charAt(0) === "#") return;
      if (window.matchMedia("(min-width: 992px)").matches) return;
      var inst = window.bootstrap.Collapse.getInstance(root);
      if (!inst) inst = new window.bootstrap.Collapse(root, { toggle: false });
      inst.hide();
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
