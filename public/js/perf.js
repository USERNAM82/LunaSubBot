(function () {
  "use strict";
  if (!("IntersectionObserver" in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) e.target.removeAttribute("data-off");
      else e.target.setAttribute("data-off", "");
    });
  }, { rootMargin: "120px 0px" });
  document.querySelectorAll(".hero, main.wrap > section, main.wrap > div.grid, main.wrap > div.bot, main.wrap > div.stats, main.wrap > .top, .x-ticker").forEach(function (el) {
    io.observe(el);
  });
})();
