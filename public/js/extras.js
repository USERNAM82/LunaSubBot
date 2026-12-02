(function () {
  "use strict";
  var RMq = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var fine = matchMedia("(pointer:fine)").matches;
  var root = document.documentElement;
  var body = document.body;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var ico = function (d, w) {
    return '<svg viewBox="0 0 24 24"' + (w ? ' style="stroke-width:' + w + '"' : "") + '><path d="' + d + '"/></svg>';
  };
  var P = {
    home: "M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z",
    bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
    play: "M7 4l13 8-13 8z",
    star: "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z",
    user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
    help: "M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.2a2.5 2.5 0 115 .3c0 1.6-2.5 1.9-2.5 3.5M12 16.8v.2",
    more: "M5 12h.01M12 12h.01M19 12h.01",
    down: "M6 8l6 6 6-6M6 13l6 6 6-6",
    copy: "M9 9h10v10H9zM5 15V5h10",
    chat: "M4 20l1.5-4A8 8 0 118 18.5z",
    send: "M21 3L3 11l7 3 3 7z",
    share: "M4 12v7h16v-7M12 3v12M8 7l4-4 4 4",
    snd: "M4 10v4h4l5 4V6L8 10H4z",
    top: "M12 19V5M5 12l7-7 7 7"
  };
  var feats = $(".feats");
  var SECS = [
    { id: "top", label: "الرئيسية", icon: P.home, el: $(".hero") },
    { id: "install", label: "التنصيب", icon: P.bolt, el: $("#pair") },
    { id: "demo", label: "الشرح", icon: P.play, el: $(".demo") },
    { id: "feat", label: "المميزات", icon: P.star, el: feats && feats.closest(".sec") },
    { id: "dev", label: "المطور", icon: P.user, el: $(".dev") },
    { id: "faq", label: "الأسئلة", icon: P.help, el: $(".faq") },
    { id: "hub", label: "المركز", icon: P.more, el: $("#hub") }
  ].filter(function (s) { return s.el; });
  SECS.forEach(function (s) { s.el.setAttribute("data-x", s.id); });
  function go(i) {
    var s = SECS[i];
    if (!s) return;
    if (s.id === "top") { scrollTo({ top: 0, behavior: RMq ? "auto" : "smooth" }); return; }
    s.el.scrollIntoView({ behavior: RMq ? "auto" : "smooth", block: "start" });
  }
  function buzz(n) { try { if (navigator.vibrate) navigator.vibrate(n || 8); } catch (e) {} }
  var stars = document.createElement("div");
  stars.className = "x-stars";
  stars.setAttribute("aria-hidden", "true");
  var groups = [];
  for (var g = 0; g < 4; g++) {
    var gd = document.createElement("div");
    gd.className = "x-sg";
    stars.appendChild(gd);
    groups.push(gd);
  }
  var COLS = ["#fff6dc", "#d4f6ff", "#d9f7ff", "#dcefff"];
  var STARS = innerWidth < 780 ? 36 : 96;
  for (var si = 0; si < STARS; si++) {
    var st = document.createElement("i");
    var ss = 1 + (si * 7) % 3;
    st.style.cssText = "left:" + (Math.random() * 100).toFixed(1) + "%;top:" + (Math.random() * 100).toFixed(1) + "%;width:" + ss + "px;height:" + ss + "px;opacity:" + (0.25 + Math.random() * 0.6).toFixed(2) + ";background:" + COLS[si % 4] + (ss >= 3 ? ";box-shadow:0 0 6px " + COLS[si % 4] + "99" : "");
    groups[si % 4].appendChild(st);
  }
  body.insertBefore(stars, body.firstChild);
  var dock = document.createElement("nav");
  dock.className = "x-dock";
  dock.setAttribute("aria-label", "التنقل السريع");
  var ind = document.createElement("span");
  ind.className = "x-ind";
  dock.appendChild(ind);
  var items = [];
  SECS.forEach(function (s, i) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "x-it" + (s.id === "install" ? " hot" : "");
    b.innerHTML = ico(s.icon) + "<span>" + s.label + "</span>";
    b.setAttribute("aria-label", s.label);
    b.addEventListener("click", function () { buzz(); go(i); });
    dock.appendChild(b);
    items.push(b);
  });
  var more = document.createElement("button");
  more.type = "button";
  more.className = "x-it";
  more.innerHTML = ico(P.more, 3) + "<span>المزيد</span>";
  more.setAttribute("aria-label", "المزيد");
  dock.appendChild(more);
  body.appendChild(dock);
  var cur = 0;
  function place(i) {
    var it = items[i];
    if (!it) return;
    ind.style.width = it.offsetWidth + "px";
    ind.style.transform = "translateX(" + it.offsetLeft + "px)";
  }
  function setActive(i) {
    if (i === cur && ind.style.transform) return;
    cur = i;
    items.forEach(function (b, k) { b.classList.toggle("on", k === i); });
    dots.forEach(function (d, k) { d.classList.toggle("on", k === i); });
    place(i);
  }
  if (fine && !RMq) {
    var all = items.concat([more]);
    dock.addEventListener("pointermove", function (e) {
      all.forEach(function (b) {
        var r = b.getBoundingClientRect();
        var d = Math.abs(e.clientX - (r.left + r.width / 2));
        var sc = Math.max(1, 1.38 - d / 90);
        b.firstChild.style.setProperty("--sc", sc.toFixed(2));
      });
    });
    dock.addEventListener("pointerleave", function () {
      all.forEach(function (b) { b.firstChild.style.setProperty("--sc", 1); });
    });
  }
  addEventListener("resize", function () { place(cur); });
  var dotsBox = document.createElement("div");
  dotsBox.className = "x-dots";
  var dots = SECS.map(function (s, i) {
    var d = document.createElement("button");
    d.type = "button";
    d.setAttribute("data-t", s.label);
    d.setAttribute("aria-label", s.label);
    d.addEventListener("click", function () { go(i); });
    dotsBox.appendChild(d);
    return d;
  });
  body.appendChild(dotsBox);
  var cue = document.createElement("button");
  cue.type = "button";
  cue.className = "x-cue";
  cue.innerHTML = "<span>اكتشف المزيد</span>" + ico(P.down);
  body.appendChild(cue);
  var cueLbl = cue.firstChild;
  function nextIdx() {
    var y = innerHeight * 0.35;
    for (var i = 0; i < SECS.length; i++) {
      if (SECS[i].el.getBoundingClientRect().top > y + 10) return i;
    }
    return -1;
  }
  function cueText() {
    var n = nextIdx();
    if (n < 0) { cueLbl.textContent = window.LT ? LT("cue_up") : "العودة للأعلى"; cue.classList.add("up"); return; }
    cue.classList.remove("up");
    cueLbl.textContent = scrollY < 80 ? (window.LT ? LT("cue_more") : "اكتشف المزيد") : (window.LT ? LT("cue_next") : "التالي: ") + items[n].textContent;
  }
  cue.addEventListener("click", function () {
    buzz();
    cue.classList.remove("show");
    var n = nextIdx();
    if (n < 0) { go(0); } else { go(n); }
  });
  var idleT = null, typing = false, sheetOpen = false;
  function armCue(ms) {
    clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (typing || sheetOpen || document.hidden) return;
      cueText();
      cue.classList.add("show");
    }, ms);
  }
  armCue(2200);
  var fab = document.createElement("button");
  fab.type = "button";
  fab.className = "x-fab";
  fab.innerHTML = ico(P.bolt) + "<span>ثبّت بوتك</span>";
  fab.addEventListener("click", function () {
    buzz();
    go(1);
    setTimeout(function () { var p = document.getElementById("phone"); if (p) p.focus({ preventScroll: true }); }, 700);
  });
  body.appendChild(fab);
  var up = document.getElementById("up");
  var tk = 0;
  function onScroll() {
    tk = 0;
    var m = root.scrollHeight - innerHeight;
    var p = m > 0 ? scrollY / m : 0;
    if (up) up.style.setProperty("--p", (p * 100).toFixed(1) + "%");
    var best = 0, y = innerHeight * 0.4;
    for (var i = 0; i < SECS.length; i++) {
      if (SECS[i].el.getBoundingClientRect().top <= y) best = i;
    }
    setActive(best);
    var pairR = SECS[1] ? SECS[1].el.getBoundingClientRect() : null;
    var offPair = pairR && (pairR.bottom < 0 || pairR.top > innerHeight);
    fab.classList.toggle("show", !!(offPair && scrollY > 600 && !typing && !sheetOpen));
    cue.classList.remove("show");
    armCue(scrollY < 80 ? 2600 : 7000);
  }
  addEventListener("scroll", function () { if (!tk) tk = requestAnimationFrame(onScroll); }, { passive: true });
  setActive(0);
  document.addEventListener("focusin", function (e) {
    if (e.target.matches && e.target.matches("input,textarea")) {
      typing = true;
      dock.classList.add("tuck");
      cue.classList.remove("show");
      fab.classList.remove("show");
      var h = items[1];
      if (h) h.classList.remove("hot");
    }
  });
  document.addEventListener("focusout", function (e) {
    if (e.target.matches && e.target.matches("input,textarea")) {
      typing = false;
      dock.classList.remove("tuck");
    }
  });
  var statsEl = $(".stats");
  var tickerEl = null;
  if (statsEl) {
    var words = ["تنصيب سريع", "كود اقتران من 8 خانات", "بدون QR", "حماية وتنبيهات", "أوامر متقدمة", "واجهة بسيطة وواضحة"];
    var seq = words.concat(words).concat(words).concat(words);
    var spans = seq.map(function (w) { return "<span>" + w + "</span>"; }).join("");
    tickerEl = document.createElement("div");
    tickerEl.className = "x-ticker rv";
    tickerEl.setAttribute("aria-hidden", "true");
    tickerEl.innerHTML = '<div class="x-track">' + spans + "</div>";
    statsEl.insertAdjacentElement("afterend", tickerEl);
    new IntersectionObserver(function (es) {
      tickerEl.classList.toggle("off", !es[0].isIntersecting);
    }).observe(tickerEl);
    var tips = [
      "لا تشارك كود الاقتران مع أي شخص.",
      "أبقِ واتساب مفتوحاً حتى يكتمل الربط.",
      "اكتب رقمك بدون الصفر الأول.",
      "تقدر تلصق الرقم كاملاً مع رمز الدولة وسيُقسَّم تلقائياً.",
      "انسخ الكود بضغطة واحدة ثم الصقه في واتساب."
    ];
    var tb = document.createElement("div");
    tb.className = "card x-tips rv";
    tb.innerHTML = "<b>نصيحة</b><p></p><i></i>";
    tickerEl.insertAdjacentElement("afterend", tb);
    var tp = $("p", tb), tc = $("i", tb), ti = 0;
    function tipShow() {
      tp.classList.add("out");
      setTimeout(function () {
        tp.textContent = tips[ti % tips.length];
        tc.textContent = (ti % tips.length + 1) + " / " + tips.length;
        tp.classList.remove("out");
        ti++;
      }, 500);
    }
    tipShow();
    var tipT = setInterval(function () { if (!document.hidden) tipShow(); }, 6500);
    tb.addEventListener("click", tipShow);
  }
  var kinds = ["l", "r", "z"];
  document.querySelectorAll(".rv").forEach(function (e, i) {
    if (e.classList.contains("in") || e.classList.contains("hero") || e.classList.contains("top")) return;
    if (e.classList.contains("x-ticker") || e.classList.contains("x-tips")) { e.setAttribute("data-v", "z"); return; }
    if (e.classList.contains("stats")) return;
    e.setAttribute("data-v", kinds[i % 3]);
  });
  var faq = $(".faq");
  if (faq) {
    var title = $(".st", faq);
    var sb = document.createElement("input");
    sb.type = "search";
    sb.className = "x-search";
    sb.placeholder = "ابحث في الأسئلة الشائعة";
    sb.setAttribute("aria-label", "بحث في الأسئلة");
    var emp = document.createElement("div");
    emp.className = "x-empty";
    emp.textContent = "لا توجد نتائج مطابقة";
    emp.hidden = true;
    if (title) { title.insertAdjacentElement("afterend", sb); }
    faq.appendChild(emp);
    sb.addEventListener("input", function () {
      var q = sb.value.trim().toLowerCase();
      var shown = 0;
      faq.querySelectorAll("details").forEach(function (d) {
        var ok = !q || d.textContent.toLowerCase().indexOf(q) > -1;
        d.hidden = !ok;
        if (ok) shown++;
      });
      emp.hidden = shown > 0;
    });
  }
  var back = document.createElement("div");
  back.className = "x-back";
  var sheet = document.createElement("div");
  sheet.className = "x-sheet";
  sheet.setAttribute("role", "dialog");
  sheet.setAttribute("aria-label", "القائمة");
  var ACT = [
    ["نسخ رقم واتساب", P.copy, function () { if (typeof copyText === "function") { copyText("+212779546318").then(function () { toast("تم نسخ الرقم"); }, function () {}); } }],
    ["مراسلة واتساب", P.chat, function () { open("https://wa.me/212779546318", "_blank", "noopener"); }],
    ["مراسلة تيليجرام", P.send, function () { open("https://t.me/mar-1Dev", "_blank", "noopener"); }],
    ["الأسئلة الشائعة", P.help, function () { var k = SECS.map(function (s) { return s.id; }).indexOf("faq"); if (k > -1) go(k); }],
    ["مشاركة الصفحة", P.share, function () {
      var u = location.href.split("#")[0];
      if (navigator.share) { navigator.share({ title: "LUNA BOT", url: u }).catch(function () {}); }
      else if (typeof copyText === "function") { copyText(u).then(function () { toast("تم نسخ رابط الصفحة"); }, function () {}); }
    }],
    ["تشغيل أو كتم الأصوات", P.snd, function () { var s = document.getElementById("snd"); if (s) s.click(); }],
    ["شاهد الشرح", P.play, function () { var k = SECS.map(function (s) { return s.id; }).indexOf("demo"); if (k > -1) go(k); }],
    ["العودة للأعلى", P.top, function () { go(0); }]
  ];
  var rows = ACT.map(function (a) {
    return '<button type="button" class="x-row">' + ico(a[1]) + "<span>" + a[0] + "</span></button>";
  }).join("");
  var PAL = [["سماوي", 192], ["جليدي", 205], ["أزرق", 222], ["فيروزي", 170], ["ذهبي", 40], ["قرمزي", 352]];
  var sw = PAL.map(function (p) {
    return '<b data-h="' + p[1] + '" title="' + p[0] + '" style="background:hsl(' + p[1] + ' 78% 62%)"></b>';
  }).join("");
  sheet.innerHTML = '<div class="x-grab"></div><h4>القائمة السريعة</h4><div class="x-grid">' + rows + '</div><div class="x-pal">' + sw + '</div><div class="x-cap">اختر لون الواجهة</div>';
  body.appendChild(back);
  body.appendChild(sheet);
  $(".x-grid", sheet).querySelectorAll(".x-row").forEach(function (b, i) {
    b.addEventListener("click", function () { buzz(); closeSheet(); setTimeout(ACT[i][2], 260); });
  });
  function openSheet() { sheetOpen = true; back.classList.add("open"); sheet.classList.add("open"); cue.classList.remove("show"); fab.classList.remove("show"); }
  function closeSheet() { sheetOpen = false; back.classList.remove("open"); sheet.classList.remove("open"); }
  more.addEventListener("click", function () { buzz(); sheetOpen ? closeSheet() : openSheet(); });
  back.addEventListener("pointerdown", closeSheet);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && sheetOpen) closeSheet(); });
  var sy = null;
  sheet.addEventListener("pointerdown", function (e) { if (e.target.closest(".x-row,.x-pal")) return; sy = e.clientY; });
  sheet.addEventListener("pointerup", function (e) { if (sy !== null && e.clientY - sy > 60) closeSheet(); sy = null; });
  var swEls = [].slice.call(sheet.querySelectorAll(".x-pal b"));
  function applyHue(h, save) {
    root.style.setProperty("--h", h);
    swEls.forEach(function (b) { b.classList.toggle("on", Number(b.getAttribute("data-h")) === Number(h)); });
    var m = document.querySelector("meta[name=theme-color]");
    if (m) m.content = "hsl(" + (((h - 56) % 360 + 360) % 360) + " 44% 4%)";
    if (save) { try { localStorage.setItem("luna_h", String(h)); } catch (e) {} }
  }
  swEls.forEach(function (b) {
    b.addEventListener("click", function () { buzz(); applyHue(Number(b.getAttribute("data-h")), true); });
  });
  var savedH = null;
  try { savedH = localStorage.getItem("luna_h"); } catch (e) {}
  applyHue(savedH !== null && !isNaN(Number(savedH)) && Number(savedH) !== 326 ? Number(savedH) : 268, false);
  [".steps .s", ".feats .f", ".stats .stat", ".faq details", ".infoc .chip", ".infoc li", ".x-sheet .x-row"].forEach(function (q) {
    document.querySelectorAll(q).forEach(function (e, i) { e.style.setProperty("--i", i + 1); });
  });
  var phoneEl = document.getElementById("phone");
  var ccEl = document.getElementById("cc");
  try {
    var dr = JSON.parse(localStorage.getItem("luna_draft") || "null");
    if (dr && dr.p) { phoneEl.value = dr.p; if (dr.c) ccEl.value = dr.c; phoneEl.dispatchEvent(new Event("input")); }
  } catch (e) {}
  function saveDraft() {
    try { localStorage.setItem("luna_draft", JSON.stringify({ c: ccEl.value, p: phoneEl.value })); } catch (e) {}
  }
  phoneEl.addEventListener("input", saveDraft);
  ccEl.addEventListener("input", saveDraft);
  document.addEventListener("keydown", function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey || typing) return;
    if (e.key === "/") { e.preventDefault(); phoneEl.focus(); }
    else if (e.key === "?") { sheetOpen ? closeSheet() : openSheet(); }
    else if (e.key >= "1" && e.key <= String(SECS.length)) { go(Number(e.key) - 1); }
  });
  var T0 = document.title;
  document.addEventListener("visibilitychange", function () {
    document.title = document.hidden ? "ارجع إلى LUNA BOT" : T0;
    if (!document.hidden) armCue(1200);
  });
})();
