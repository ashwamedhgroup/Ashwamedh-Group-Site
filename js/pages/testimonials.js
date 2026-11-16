(function () {
  document.querySelectorAll(".yt").forEach(function (button) {
    button.addEventListener("click", function () {
      var frame = document.createElement("iframe");
      frame.className = "yt-frame";
      frame.src = "https://www.youtube.com/embed/" + button.getAttribute("data-yt") + "?autoplay=1";
      frame.title = button.getAttribute("data-title") || "Client testimonial";
      frame.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      frame.allowFullscreen = true;
      button.replaceWith(frame);
    });
  });
})();
