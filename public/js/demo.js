(function () {
  "use strict";
  var demo = document.querySelector(".demo");
  if (!demo || window.__lunaSim) return;
  window.__lunaSim = 1;
  var root = document.documentElement;
  var RMq = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var scr = $(".screen", demo), ph = $(".phone", demo), grid = $(".demo-grid", demo);
  var fng = document.getElementById("fng"), kb = document.getElementById("kb"), snack = document.getElementById("snack");
  var cb = document.getElementById("cb"), devs = document.getElementById("devs");
  var dLink = document.getElementById("dLink"), dPhone = document.getElementById("dPhone");
  var dDots = document.getElementById("dDots"), zLinked = document.getElementById("zLinked"), zMenu = document.getElementById("zMenu");
  fng.innerHTML = '<b class="ft"></b>';
  var li = [].slice.call(demo.querySelectorAll(".dsteps li"));
  var ORDER = ["vz", "va", "vb", "vc", "vd"], V = {};
  ORDER.forEach(function (k) { V[k] = document.getElementById(k); });
  var CODE = "LN4A7B9T", EMPTY = devs.innerHTML;
  var LAPTOP = '<svg viewBox="0 0 32 32"><rect x="5" y="7" width="22" height="14" rx="2"/><path d="M2 25h28"/></svg>';

  function clock() {
    var d = new Date(), m = d.getMinutes();
    document.getElementById("wclk").textContent = d.getHours() + ":" + (m < 10 ? "0" + m : m);
  }
  clock();
  setInterval(function () { if (!document.hidden) clock(); }, 20000);
  ["1234567890", "QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].forEach(function (row) {
    var r = document.createElement("div");
    row.split("").forEach(function (c) {
      var k = document.createElement("i");
      k.textContent = c; k.setAttribute("data-k", c); r.appendChild(k);
    });
    kb.appendChild(r);
  });
  var boxes = [].slice.call(cb.querySelectorAll("i"));
  var ok = document.createElement("div");
  ok.className = "simok";
  ok.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>';
  scr.appendChild(ok);
  var cam = document.createElement("div");
  cam.className = "pcam";
  ph.parentNode.insertBefore(cam, ph);
  cam.appendChild(ph);

  var O = 3600, INTRO = 1200, END = 17800 + O;
  var T = { menuOn: 2300, menuOff: 3900, va: 4100, vb: 2650 + O, vc: 5750 + O, kbUp: 6300 + O, kbDown: 11900 + O, vd: 12150 + O, vaBack: 14150 + O, dev: 14650 + O, snackEnd: 16950 + O, okEnd: 16300 + O, fade: 17300 + O, fingerOff: 11700 + O };
  var STEP = [0, 4100, 4100 + O, 6200 + O, 12000 + O];
  var KEY0 = 7500 + O, KGAP = 520;
  function kp(n) { return KEY0 + n * KGAP; }
  var PRESS = [{ t: 2200, el: dDots }, { t: 3800, el: zLinked }, { t: 2400 + O, el: dLink }, { t: 5500 + O, el: dPhone }];
  CODE.split("").forEach(function (c, n) { PRESS.push({ t: kp(n), key: c }); });
  var CAM = [[0, -10, 4, 1, 0], [1200, -7, 3, 1.02, 0], [2300, -5, 2, 1.05, 10], [3900, -6, 3, 1.02, 0], [4100 + O, -4, 2, 1.01, 0], [6000 + O, 0, 1, 1, 0], [6900 + O, 0, -2, 1.08, -40],
    [11300 + O, 0, -2, 1.08, -40], [12300 + O, -6, 3, 1.02, 0], [14400 + O, 0, 0, 1.05, 0], [16900 + O, -8, 4, 1, 0], [END, -10, 4, 1, 0]];

  var TX = {
    ar: { intro: ["مقدمة", "جاري تجهيز الهاتف…"], s: [["القائمة", "في واتساب اضغط النقاط الثلاث ⋮ ثم اختر «الأجهزة المرتبطة»."], ["ربط جهاز", "من «الأجهزة المرتبطة» اضغط «ربط جهاز»."], ["الربط برقم الهاتف", "اختر «الربط برقم الهاتف بدلاً من ذلك» بدل مسح رمز QR."], ["إدخال الكود", "اكتب كود الاقتران المكوّن من 8 خانات حرفاً بحرف."], ["اكتمال الربط", "يظهر الجهاز في القائمة ويبدأ البوت العمل."]],
      play: "تشغيل", pause: "إيقاف مؤقت", prev: "المشهد السابق", next: "المشهد التالي", rst: "إعادة التشغيل", skip: "تخطي المقدمة", fs: "ملء الشاشة", seek: "شريط تقدم المحاكاة", spd: "سرعة التشغيل", note: "محاكاة تعليمية فقط، لا تُنفّذ أي تنصيب حقيقي." },
    en: { intro: ["Intro", "Getting the phone ready…"], s: [["Menu", "In WhatsApp tap the three dots ⋮, then choose Linked devices."], ["Link a device", "In Linked devices, tap Link a device."], ["Link with phone number", "Choose “Link with phone number instead” rather than scanning a QR."], ["Enter the code", "Type the 8-character pairing code, one character at a time."], ["Linking complete", "The device shows up in the list and the bot starts working."]],
      play: "Play", pause: "Pause", prev: "Previous scene", next: "Next scene", rst: "Restart", skip: "Skip intro", fs: "Fullscreen", seek: "Simulation progress", spd: "Playback speed", note: "Educational simulation only. No real installation is performed." },
    fr: { intro: ["Introduction", "Préparation du téléphone…"], s: [["Menu", "Dans WhatsApp, touchez les trois points ⋮ puis Appareils liés."], ["Lier un appareil", "Dans Appareils liés, touchez Lier un appareil."], ["Lier avec le numéro", "Choisissez « Lier avec le numéro de téléphone » au lieu du QR."], ["Saisir le code", "Tapez le code de 8 caractères, un caractère à la fois."], ["Liaison terminée", "L'appareil apparaît dans la liste et le bot démarre."]],
      play: "Lecture", pause: "Pause", prev: "Scène précédente", next: "Scène suivante", rst: "Recommencer", skip: "Passer l'intro", fs: "Plein écran", seek: "Progression de la simulation", spd: "Vitesse de lecture", note: "Simulation pédagogique uniquement. Aucune installation réelle n'est effectuée." }
  };
  function tx() { return TX[root.lang] || TX.ar; }

  var IC = {
    play: '<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 5v14M19 5l-9 7 9 7z"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M18 5v14M5 5l9 7-9 7z"/></svg>',
    rst: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 108-8M4 4v5h5"/></svg>',
    fs: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>'
  };
  var ui = document.createElement("div");
  ui.className = "sim";
  ui.innerHTML = '<div class="sim-cap" aria-live="polite"><b class="sim-n"></b><span class="sim-d"></span></div>' +
    '<div class="sim-bar" tabindex="0" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="sim-tr"><i class="sim-f"></i><i class="sim-k"></i></div></div>' +
    '<div class="sim-row"><div class="sim-g"><button type="button" data-a="prev">' + IC.prev + '</button><button type="button" class="main" data-a="play">' + IC.play + '</button><button type="button" data-a="next">' + IC.next + '</button><button type="button" data-a="rst">' + IC.rst + '</button></div>' +
    '<span class="sim-t" dir="ltr">0:00 / 0:18</span><div class="sim-g"><button type="button" data-a="skip"></button></div>' +
    '<div class="sim-g" role="group" data-g="spd"><button type="button" data-s="0.5">0.5x</button><button type="button" data-s="1" class="on">1x</button><button type="button" data-s="1.5">1.5x</button><button type="button" data-s="2">2x</button></div>' +
    '<button type="button" data-a="fs">' + IC.fs + '</button></div><p class="sim-note"></p>';
  grid.insertAdjacentElement("afterend", ui);
  var bar = $(".sim-bar", ui), fill = $(".sim-f", ui), knob = $(".sim-k", ui), tr = $(".sim-tr", ui);
  var nEl = $(".sim-n", ui), dEl = $(".sim-d", ui), tEl = $(".sim-t", ui), playB = $('[data-a="play"]', ui), skipB = $('[data-a="skip"]', ui);
  STEP.slice(1).forEach(function (s) { var m = document.createElement("s"); m.style.left = (s / END * 100) + "%"; tr.appendChild(m); });
  function labels() {
    var d = tx();
    $('[data-a="prev"]', ui).setAttribute("aria-label", d.prev); $('[data-a="next"]', ui).setAttribute("aria-label", d.next);
    $('[data-a="rst"]', ui).setAttribute("aria-label", d.rst); $('[data-a="fs"]', ui).setAttribute("aria-label", d.fs);
    $('[data-a="prev"]', ui).title = d.prev; $('[data-a="next"]', ui).title = d.next; $('[data-a="rst"]', ui).title = d.rst; $('[data-a="fs"]', ui).title = d.fs;
    skipB.textContent = d.skip; bar.setAttribute("aria-label", d.seek); $('[data-g="spd"]', ui).setAttribute("aria-label", d.spd);
    $(".sim-note", ui).textContent = d.note; playLabel(); S.step = -2; paintText();
  }
  function playLabel() { var d = tx(); playB.innerHTML = playing ? IC.pause : IC.play; playB.setAttribute("aria-label", playing ? d.pause : d.play); playB.title = playing ? d.pause : d.play; }

  var segs = null;
  function ctr(el) {
    var x = 0, y = 0, e = el;
    while (e && e !== scr) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 };
  }
  function build() {
    var s0 = { x: scr.offsetWidth * 0.82, y: scr.offsetHeight * 0.9 };
    var p1 = ctr(dLink), p2 = ctr(dPhone);
    var pd = ctr(dDots), pl = ctr(zLinked);
    segs = [{ a: 1200, b: 2200, f: s0, t: pd, d: -1 }, { a: 2800, b: 3800, f: pd, t: pl, d: 1 },
      { a: 1200 + O, b: 2400 + O, f: pl, t: p1, d: -1 }, { a: 4300 + O, b: 5500 + O, f: p1, t: p2, d: 1 }];
    var prev = p2;
    CODE.split("").forEach(function (c, n) {
      var k = ctr(kb.querySelector('[data-k="' + c + '"]'));
      segs.push({ a: n ? kp(n) - 240 : 6500 + O, b: kp(n), f: prev, t: k, d: n % 2 ? 1 : -1 });
      prev = k;
    });
    segs.s0 = s0;
  }
  function bez(s, e) {
    var dx = s.t.x - s.f.x, dy = s.t.y - s.f.y, len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len, ny = dx / len, bend = Math.min(42, len * 0.24) * s.d;
    var c1x = s.f.x + dx * 0.28 + nx * bend, c1y = s.f.y + dy * 0.28 + ny * bend;
    var c2x = s.f.x + dx * 0.78 + nx * bend * 0.55, c2y = s.f.y + dy * 0.78 + ny * bend * 0.55;
    var u = 1 - e, a = u * u * u, b = 3 * u * u * e, c = 3 * u * e * e, d = e * e * e;
    return { x: a * s.f.x + b * c1x + c * c2x + d * s.t.x, y: a * s.f.y + b * c1y + c * c2y + d * s.t.y };
  }
  function ease(e) { return e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; }
  function fpos(t) {
    var cur = null;
    for (var i = 0; i < segs.length; i++) if (segs[i].a <= t) cur = segs[i];
    if (!cur) return segs.s0;
    if (t >= cur.b) return cur.t;
    return bez(cur, ease((t - cur.a) / (cur.b - cur.a)));
  }
  function camAt(t) {
    var i = 0;
    while (i < CAM.length - 2 && t > CAM[i + 1][0]) i++;
    var a = CAM[i], b = CAM[i + 1], k = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))); k = k * k * (3 - 2 * k);
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, a[3] + (b[3] - a[3]) * k, a[4] + (b[4] - a[4]) * k];
  }

  var t = 0, playing = false, speed = 1, raf = 0, last = 0, userPaused = false, inView = false;
  var S = { menu: null, view: "", kb: null, filled: -1, dev: null, snack: null, fvis: null, fdn: null, step: -1, fade: null, ok: null, sec: -1 };
  var fxT = [];
  function later(fn, ms) { var id = setTimeout(function () { var i = fxT.indexOf(id); if (i > -1) fxT.splice(i, 1); fn(); }, ms); fxT.push(id); }
  function clearFx() {
    fxT.forEach(clearTimeout); fxT.length = 0;
    [].forEach.call(kb.querySelectorAll(".prs"), function (k) { k.classList.remove("prs"); });
  }
  function ripple(el) {
    var r = el.getBoundingClientRect(), s = document.createElement("span"), z = Math.max(el.offsetWidth, el.offsetHeight) * 1.5;
    s.className = "rp";
    s.style.cssText = "width:" + z + "px;height:" + z + "px;left:" + (el.offsetWidth / 2 - z / 2) + "px;top:" + (el.offsetHeight / 2 - z / 2) + "px";
    el.appendChild(s); later(function () { s.remove(); }, 600);
  }
  function fx(p) {
    var el = p.key ? kb.querySelector('[data-k="' + p.key + '"]') : p.el;
    if (!el) return;
    el.classList.add("prs");
    if (!p.key) { ripple(el); try { if (typeof tone === "function") tone(640, .06, .02); } catch (e) {} }
    later(function () { el.classList.remove("prs"); }, 190);
  }
  function setView(id) {
    if (S.view === id) return; S.view = id;
    var idx = ORDER.indexOf(id);
    ORDER.forEach(function (k, i) { V[k].classList.toggle("in", i === idx); V[k].classList.toggle("back", i < idx); });
  }
  function fmt(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + (s % 60); }
  function paintText() {
    var d = tx(), i = 0; for (var k = 0; k < STEP.length; k++) if (STEP[k] <= t) i = k;
    var key = t < INTRO ? -1 : i;
    if (S.step === key) return; S.step = key;
    var c = key < 0 ? d.intro : d.s[key];
    nEl.textContent = c[0]; dEl.textContent = c[1];
    li.forEach(function (l, n) { l.classList.toggle("on", n === i && key >= 0 || (key < 0 && n === 0)); });
    skipB.hidden = t >= INTRO;
  }
  function render(prev, play) {
    if (!segs) build();
    var vid = t < T.va ? "vz" : t < T.vb ? "va" : t < T.vc ? "vb" : t < T.vd ? "vc" : t < T.vaBack ? "vd" : "va";
    var mo = t >= T.menuOn && t < T.menuOff; if (S.menu !== mo) { S.menu = mo; zMenu.classList.toggle("open", mo); }
    setView(vid);
    var up = t >= T.kbUp && t < T.kbDown;
    if (S.kb !== up) { S.kb = up; kb.classList.toggle("up", up); }
    var n = 0; for (var i = 0; i < CODE.length; i++) if (kp(i) <= t) n++;
    if (S.filled !== n) {
      S.filled = n;
      boxes.forEach(function (b, k) { if (k < n) { b.textContent = CODE[k]; b.classList.add("f"); } else { b.textContent = ""; b.classList.remove("f"); } });
    }
    var dv = t >= T.dev; if (S.dev !== dv) { S.dev = dv; devs.innerHTML = dv ? '<div class="wa-dev new">' + LAPTOP + '<div><b>LUNA BOT</b><small>' + (root.lang === "en" ? "Last active: now" : root.lang === "fr" ? "Dernière activité : maintenant" : "آخر نشاط: الآن") + '</small></div></div>' : EMPTY; }
    var sn = t >= T.dev && t < T.snackEnd; if (S.snack !== sn) { S.snack = sn; snack.classList.toggle("show", sn); }
    var okOn = t >= T.dev && t < T.okEnd; if (S.ok !== okOn) { S.ok = okOn; ok.classList.toggle("on", okOn); }
    var fv = t >= INTRO && t < T.fingerOff; if (S.fvis !== fv) { S.fvis = fv; fng.classList.toggle("vis", fv); }
    var dn = false; for (var j = 0; j < PRESS.length; j++) if (t - PRESS[j].t >= 0 && t - PRESS[j].t < 180) dn = true;
    if (S.fdn !== dn) { S.fdn = dn; fng.classList.toggle("dn", dn); }
    if (fv || S.fvis !== null) { var p = fpos(t); fng.style.transform = "translate3d(" + (p.x - 17).toFixed(1) + "px," + (p.y - 17).toFixed(1) + "px,0)"; }
    var fd = t >= T.fade; if (S.fade !== fd) { S.fade = fd; scr.classList.toggle("simfade", fd); }
    if (play) for (var q = 0; q < PRESS.length; q++) if (prev < PRESS[q].t && t >= PRESS[q].t) fx(PRESS[q]);
    if (!RMq && root.dataset.q !== "eco") { var c = camAt(t); cam.style.transform = "perspective(1000px) rotateX(" + c[1].toFixed(2) + "deg) rotateY(" + c[0].toFixed(2) + "deg) translate3d(0," + c[3].toFixed(1) + "px,0) scale(" + c[2].toFixed(3) + ")"; }
    else cam.style.transform = "";
    var r = t / END; fill.style.transform = "scaleX(" + r.toFixed(4) + ")"; knob.style.transform = "translateX(" + (r * 100).toFixed(3) + "%)";
    var sec = Math.floor(t / 1000);
    if (sec !== S.sec) { S.sec = sec; tEl.textContent = fmt(t) + " / " + fmt(END); bar.setAttribute("aria-valuenow", Math.round(r * 100)); bar.setAttribute("aria-valuetext", fmt(t)); }
    paintText();
  }
  function setT(nt, fromPlay) {
    var prev = t; t = Math.max(0, Math.min(END, nt));
    if (!fromPlay) clearFx();
    render(prev, !!fromPlay && t > prev);
  }
  function frame(now) {
    if (!playing) return;
    var dt = Math.min(64, now - last) * speed; last = now;
    var nt = t + dt;
    if (nt >= END) { setT(END, true); setT(0, false); } else setT(nt, true);
    raf = requestAnimationFrame(frame);
  }
  function setPlaying(b) {
    if (b === playing) return;
    playing = b; cancelAnimationFrame(raf);
    demo.classList.toggle("live", b); playLabel();
    if (b) { last = performance.now(); raf = requestAnimationFrame(frame); }
  }
  function user(b) { userPaused = !b; if (b && t >= END) setT(0, false); setPlaying(b && inView ? true : b); }

  function stepIdx() { var i = 0; for (var k = 0; k < STEP.length; k++) if (STEP[k] <= t) i = k; return i; }
  ui.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    var a = b.getAttribute("data-a"), s = b.getAttribute("data-s");
    if (s) { speed = parseFloat(s); [].forEach.call(ui.querySelectorAll("[data-s]"), function (x) { x.classList.toggle("on", x === b); }); return; }
    if (a === "play") user(!playing);
    else if (a === "rst") { setT(0, false); user(true); }
    else if (a === "prev") { var i = stepIdx(); setT(t - STEP[i] > 1500 ? STEP[i] : STEP[Math.max(0, i - 1)], false); }
    else if (a === "next") { var n = stepIdx() + 1; setT(n < STEP.length ? STEP[n] : END - 1, false); }
    else if (a === "skip") setT(INTRO, false);
    else if (a === "fs") toggleFs();
  });
  function seekFrom(ev) { var r = tr.getBoundingClientRect(); setT(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * END, false); }
  var drag = false;
  bar.addEventListener("pointerdown", function (e) { drag = true; try { bar.setPointerCapture(e.pointerId); } catch (x) {} seekFrom(e); });
  bar.addEventListener("pointermove", function (e) { if (drag) seekFrom(e); });
  bar.addEventListener("pointerup", function () { drag = false; });
  bar.addEventListener("pointercancel", function () { drag = false; });
  bar.addEventListener("keydown", function (e) {
    var k = e.key, h = { ArrowRight: 1000, ArrowUp: 1000, ArrowLeft: -1000, ArrowDown: -1000 };
    if (h[k] !== undefined) { setT(t + h[k], false); e.preventDefault(); }
    else if (k === "Home") { setT(0, false); e.preventDefault(); } else if (k === "End") { setT(END - 1, false); e.preventDefault(); }
  });
  li.forEach(function (l, k) { l.addEventListener("click", function () { setT(STEP[k] + (k ? 0 : INTRO), false); user(true); }); });
  function fsEl() { return document.fullscreenElement || document.webkitFullscreenElement; }
  function toggleFs() {
    if (demo.classList.contains("sim-full")) { demo.classList.remove("sim-full"); segs = null; render(t, false); return; }
    if (fsEl()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    var f = demo.requestFullscreen || demo.webkitRequestFullscreen;
    if (f) { var p = f.call(demo); if (p && p.catch) p.catch(function () { demo.classList.add("sim-full"); }); }
    else demo.classList.add("sim-full");
  }
  function onFs() { segs = null; render(t, false); }
  document.addEventListener("fullscreenchange", onFs);
  document.addEventListener("webkitfullscreenchange", onFs);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && demo.classList.contains("sim-full")) toggleFs(); });
  var rz = 0; addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { segs = null; render(t, false); }, 150); }, { passive: true });
  new MutationObserver(function () { labels(); }).observe(root, { attributes: true, attributeFilter: ["lang"] });
  new MutationObserver(function () { render(t, false); }).observe(root, { attributes: true, attributeFilter: ["data-q"] });

  new IntersectionObserver(function (es) {
    inView = es[0].isIntersecting;
    if (inView && !document.hidden && !userPaused && !RMq) setPlaying(true); else setPlaying(false);
  }, { threshold: 0.35 }).observe(demo);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) setPlaying(false); else if (inView && !userPaused && !RMq) setPlaying(true);
  });
  window.LunaSim = { seek: function (ms) { setT(ms, false); }, play: function () { user(true); }, pause: function () { user(false); }, time: function () { return t; }, speed: function () { return speed; }, playing: function () { return playing; } };
  labels(); setT(RMq ? STEP[4] + 2500 : 0, false);
  if (RMq) { userPaused = true; }
})();
