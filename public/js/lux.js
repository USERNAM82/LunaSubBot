(function () {
  "use strict";
  var RMq = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var finePtr = matchMedia("(pointer:fine)").matches;
  var body = document.body;
  if (finePtr && !RMq) {
    var cg = document.createElement("div");
    cg.id = "cglow";
    body.appendChild(cg);
    var tx = 0, ty = 0, cx = 0, cy = 0, run = false;
    addEventListener("pointermove", function (e) {
      tx = e.clientX;
      ty = e.clientY;
      cg.classList.add("on");
      if (!run) { run = true; requestAnimationFrame(loop); }
    }, { passive: true });
    document.addEventListener("pointerleave", function () { cg.classList.remove("on"); });
    function loop() {
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      cg.style.transform = "translate3d(" + cx + "px," + cy + "px,0)";
      if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5) { requestAnimationFrame(loop); } else { run = false; }
    }
  }
  var hero = document.querySelector(".hero");
  var ticking = false;
  function parallax() {
    ticking = false;
    var y = scrollY;
    if (hero && y < 900) {
      hero.style.transition = "none";
      hero.style.transform = "translate3d(0," + (y * 0.12) + "px,0)";
    }
  }
  if (!RMq) {
    addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(parallax); }
    }, { passive: true });
  }
  var mainBtn = document.getElementById("go");
  if (mainBtn && finePtr && !RMq) {
    mainBtn.addEventListener("pointermove", function (e) {
      var r = mainBtn.getBoundingClientRect();
      var dx = (e.clientX - r.left - r.width / 2) / r.width;
      var dy = (e.clientY - r.top - r.height / 2) / r.height;
      mainBtn.style.transform = "translate(" + dx * 8 + "px," + dy * 6 + "px)";
    });
    mainBtn.addEventListener("pointerleave", function () { mainBtn.style.transform = ""; });
  }
  var tilt = document.querySelectorAll(".s, .f");
  if (finePtr && !RMq) {
    tilt.forEach(function (el) {
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width - 0.5;
        var y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = "translateY(-6px) perspective(700px) rotateY(" + x * 7 + "deg) rotateX(" + -y * 7 + "deg)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }
})();

/* مفتاح «البوت في الخاص»: يعرض اختياراً مرئياً ويُبقي #privSel هو مصدر القيمة */
(function () {
  "use strict";
  var seg = document.getElementById("privSeg"), sel = document.getElementById("privSel");
  if (!seg || !sel) return;
  var btns = [].slice.call(seg.querySelectorAll("button"));
  function paint() { btns.forEach(function (b) { var on = b.getAttribute("data-v") === sel.value; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); }); }
  btns.forEach(function (b) { b.addEventListener("click", function () { sel.value = b.getAttribute("data-v"); sel.dispatchEvent(new Event("change", { bubbles: true })); paint(); }); });
  sel.addEventListener("change", paint);
  paint(); setTimeout(paint, 700); setTimeout(paint, 2500);
})();
