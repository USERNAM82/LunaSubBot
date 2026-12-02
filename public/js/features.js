(function () {
  "use strict";
  var RMq = matchMedia("(prefers-reduced-motion:reduce)").matches;
  var root = document.documentElement;
  var $ = function (s) { return document.querySelector(s); };
  var DICT = {
    ar: {
      tag: "بوت واتساب خاص بك. رقم واحد، كود واحد، وتبدأ.",
      ftitle: "ابدأ تنصيب بوتك",
      fsub: "اكتب رقمك وسنرسل لك كود الربط في ثوانٍ.",
      lbl: "رقم واتساب",
      hint: "اكتب رمز الدولة ثم الرقم <strong>من دون الصفر الأول</strong>، أو الصق الرقم كاملاً وسنفصله لك.",
      go: "ثبّت البوت",
      st1: "الرقم",
      st2: "الكود",
      st3: "الربط",
      ititle: "قبل أن تبدأ",
      chip1: "الكود ينتهي بعد دقائق قليلة",
      chip2: "اضغط على الكود لنسخه",
      ih4: "كيف تربط جهازك",
      ol1: "افتح واتساب.",
      ol2: "اختر «الأجهزة المرتبطة».",
      ol3: "اضغط «ربط جهاز».",
      ol4: "اختر «الربط برقم الهاتف».",
      ol5: "اكتب الكود الذي ظهر لك.",
      sl1: "بوتات تعمل الآن",
      sl2: "سرعة الخادم",
      sl3: "حالة الخدمة",
      h_steps: "أربع خطوات فقط",
      h_demo: "شاهد الربط خطوة بخطوة",
      h_why: "ما الذي يميّزنا",
      h_faq: "أسئلة شائعة",
      s1t: "أدخل رقمك",
      s2t: "اطلب الكود",
      s3t: "اربط جهازك",
      s4t: "جاهز",
      s1p: "اكتب رمز دولتك ثم رقم الواتساب الذي سيصبح بوتاً.",
      s2p: "اضغط «ثبّت البوت» وسيظهر لك كود من 8 خانات.",
      s3p: "من «الأجهزة المرتبطة» اختر الربط برقم الهاتف وأدخل الكود.",
      s4p: "بمجرد اكتمال الربط يبدأ البوت بالعمل.",
      d0: "اضغط ⋮ ثم «الأجهزة المرتبطة»",
      d1: "اضغط «ربط جهاز»",
      d2: "اختر «الربط برقم الهاتف»",
      d3: "اكتب كود الاقتران المكوّن من 8 خانات",
      d4: "تم الربط، والبوت يعمل الآن",
      k_home: "الرئيسية",
      k_install: "التنصيب",
      k_demo: "الشرح",
      k_feat: "المميزات",
      k_dev: "المطور",
      k_hub: "المركز",
      k_faq: "الأسئلة",
      k_more: "المزيد",
      cue_more: "تابع للأسفل",
      cue_up: "العودة للأعلى",
      cue_next: "التالي: ",
      pick: "اختيار الدولة من القائمة",
      faq_ph: "ابحث في الأسئلة الشائعة",
      dash_title: "لوحة الحالة المباشرة",
      dash_ping: "زمن الاستجابة بالمللي ثانية",
      dash_min: "الأقل",
      dash_avg: "المتوسط",
      dash_max: "الأعلى",
      dash_bots: "البوتات المتصلة",
      dash_time: "مدة بقائك هنا",
      off_msg: "لا يوجد اتصال بالإنترنت",
      on_msg: "عاد الاتصال",
    },
    en: {
      tag: "Your own WhatsApp bot. One number, one code, done.",
      ftitle: "Set up your bot",
      fsub: "Enter your number and we'll send your pairing code in seconds.",
      lbl: "WhatsApp number",
      hint: "Type the country code, then your number <strong>without the leading zero</strong>, or paste the full number and we will split it for you.",
      go: "Install my bot",
      st1: "Number",
      st2: "Code",
      st3: "Link",
      ititle: "Before you start",
      chip1: "The code expires in a few minutes",
      chip2: "Tap the code to copy it",
      ih4: "How to link your device",
      ol1: "Open WhatsApp.",
      ol2: "Choose “Linked devices”.",
      ol3: "Tap “Link a device”.",
      ol4: "Choose “Link with phone number”.",
      ol5: "Type the code you received.",
      sl1: "Bots running now",
      sl2: "Server speed",
      sl3: "Service status",
      h_steps: "Just four steps",
      h_demo: "Watch the linking, step by step",
      h_why: "What sets us apart",
      h_faq: "FAQ",
      s1t: "Enter your number",
      s2t: "Get your code",
      s3t: "Link your device",
      s4t: "Ready",
      s1p: "Type your country code, then the WhatsApp number that will become a bot.",
      s2p: "Tap “Install my bot” and an 8-character code appears.",
      s3p: "In “Linked devices” choose phone-number linking and enter the code.",
      s4p: "As soon as linking completes, your bot starts working.",
      d0: "Tap ⋮ then “Linked devices”",
      d1: "Tap “Link a device”",
      d2: "Choose “Link with phone number”",
      d3: "Enter the 8-character pairing code",
      d4: "Linked. Your bot is now running",
      k_home: "Home",
      k_install: "Install",
      k_demo: "Demo",
      k_feat: "Features",
      k_dev: "Dev",
      k_hub: "Info",
      k_faq: "FAQ",
      k_more: "More",
      cue_more: "Keep scrolling",
      cue_up: "Back to top",
      cue_next: "Next: ",
      pick: "Choose country from the list",
      faq_ph: "Search the FAQ",
      dash_title: "Live status board",
      dash_ping: "Response time (ms)",
      dash_min: "Min",
      dash_avg: "Average",
      dash_max: "Max",
      dash_bots: "Connected bots",
      dash_time: "Time on page",
      off_msg: "You are offline",
      on_msg: "Back online",
    },
    fr: {
      tag: "Votre propre bot WhatsApp. Un numéro, un code, et c’est parti.",
      ftitle: "Installez votre bot",
      fsub: "Saisissez votre numéro, votre code de jumelage arrive en quelques secondes.",
      lbl: "Numéro WhatsApp",
      hint: "Saisissez l’indicatif puis votre numéro <strong>sans le zéro initial</strong>, ou collez le numéro complet et nous le séparerons.",
      go: "Installer mon bot",
      st1: "Numéro",
      st2: "Code",
      st3: "Liaison",
      ititle: "Avant de commencer",
      chip1: "Le code expire en quelques minutes",
      chip2: "Touchez le code pour le copier",
      ih4: "Comment lier votre appareil",
      ol1: "Ouvrez WhatsApp.",
      ol2: "Choisissez « Appareils connectés ».",
      ol3: "Touchez « Connecter un appareil ».",
      ol4: "Choisissez « Associer avec le numéro de téléphone ».",
      ol5: "Saisissez le code reçu.",
      sl1: "Bots actifs",
      sl2: "Vitesse du serveur",
      sl3: "État du service",
      h_steps: "Seulement quatre étapes",
      h_demo: "La liaison, pas à pas",
      h_why: "Ce qui nous distingue",
      h_faq: "Questions fréquentes",
      s1t: "Saisissez votre numéro",
      s2t: "Obtenez le code",
      s3t: "Liez l’appareil",
      s4t: "Prêt",
      s1p: "L’indicatif puis le numéro WhatsApp qui deviendra un bot.",
      s2p: "Touchez « Installer mon bot » : un code à 8 caractères apparaît.",
      s3p: "Dans « Appareils connectés », choisissez le numéro de téléphone et saisissez le code.",
      s4p: "Dès que la liaison est terminée, votre bot fonctionne.",
      d0: "Touchez ⋮ puis « Appareils connectés »",
      d1: "Touchez « Connecter un appareil »",
      d2: "Choisissez « Associer avec le numéro de téléphone »",
      d3: "Saisissez le code de 8 caractères",
      d4: "Lié. Votre bot fonctionne",
      k_home: "Accueil",
      k_install: "Installer",
      k_demo: "Démo",
      k_feat: "Atouts",
      k_dev: "Dév",
      k_hub: "Infos",
      k_faq: "FAQ",
      k_more: "Plus",
      cue_more: "Continuer",
      cue_up: "Haut de page",
      cue_next: "Suivant : ",
      pick: "Choisir le pays dans la liste",
      faq_ph: "Rechercher dans la FAQ",
      dash_title: "Tableau d'état en direct",
      dash_ping: "Temps de réponse (ms)",
      dash_min: "Min",
      dash_avg: "Moyenne",
      dash_max: "Max",
      dash_bots: "Bots connectés",
      dash_time: "Temps sur la page",
      off_msg: "Vous êtes hors ligne",
      on_msg: "De retour en ligne",
    },
  };
  var MAP = [
    ["tag", ".tag", 0, ""],
    ["ftitle", "#pair .h2", 0, ""],
    ["fsub", "#pair .sub", 0, ""],
    ["lbl", ".lbl", 0, ""],
    ["hint", ".hint", 0, "html"],
    ["go", "#go", 0, ""],
    ["ititle", ".infoc .st", 0, ""],
    ["chip1", ".infoc .chip", 0, ""],
    ["chip2", ".infoc .chip", 1, ""],
    ["ih4", ".infoc h4", 0, ""],
    ["h_steps", ".stepsec h3", 0, ""],
    ["h_demo", ".demo h3", 0, ""],
    ["h_why", ".whysec h3", 0, ""],
    ["h_faq", ".faq .st", 0, ""],
    ["pick", ".x-pick", 0, ""],
    ["faq_ph", ".x-search", 0, "ph"],
    ["st1", "#stepper .sp", 0, ""],
    ["st2", "#stepper .sp", 1, ""],
    ["st3", "#stepper .sp", 2, ""],
    ["ol1", ".infoc li", 0, ""],
    ["ol2", ".infoc li", 1, ""],
    ["ol3", ".infoc li", 2, ""],
    ["ol4", ".infoc li", 3, ""],
    ["ol5", ".infoc li", 4, ""],
    ["sl1", ".stat .l", 0, ""],
    ["sl2", ".stat .l", 1, ""],
    ["sl3", ".stat .l", 2, ""],
    ["s1t", ".s h4", 0, ""],
    ["s1p", ".s p", 0, ""],
    ["d0", ".dsteps li", 0, ""],
    ["d1", ".dsteps li", 1, ""],
    ["s2t", ".s h4", 1, ""],
    ["s2p", ".s p", 1, ""],
    ["d2", ".dsteps li", 2, ""],
    ["s3t", ".s h4", 2, ""],
    ["s3p", ".s p", 2, ""],
    ["d3", ".dsteps li", 3, ""],
    ["s4t", ".s h4", 3, ""],
    ["s4p", ".s p", 3, ""],
    ["d4", ".dsteps li", 4, ""],
    ["k_home", ".x-dock .x-it span", 0, ""],
    ["k_install", ".x-dock .x-it span", 1, ""],
    ["k_demo", ".x-dock .x-it span", 2, ""],
    ["k_feat", ".x-dock .x-it span", 3, ""],
    ["k_dev", ".x-dock .x-it span", 4, ""],
    ["k_hub", ".x-dock .x-it span", 6, ""],
    ["k_faq", ".x-dock .x-it span", 5, ""],
    ["k_more", ".x-dock .x-it span", 7, ""],
  ];
  var LANG = "ar";
  window.LT = function (k, d) {
    var v = DICT[LANG] && DICT[LANG][k];
    if (v == null) { v = DICT.ar[k]; }
    return v == null ? d : v;
  };
  function setText(el, v) {
    for (var c = el.lastChild; c; c = c.previousSibling) {
      if (c.nodeType === 3 && c.nodeValue.trim()) { c.nodeValue = v; return; }
    }
    el.textContent = v;
  }
  function applyLang(l, save) {
    LANG = l;
    root.lang = l;
    root.dir = l === "ar" ? "rtl" : "ltr";
    MAP.forEach(function (m) {
      var el = document.querySelectorAll(m[1])[m[2]];
      var v = DICT[l][m[0]];
      if (!el || v == null) { return; }
      if (m[3] === "html") { el.innerHTML = v; }
      else if (m[3] === "ph") { el.placeholder = v; }
      else { setText(el, v); }
    });
    document.querySelectorAll("[data-k]").forEach(function (e) {
      var v = DICT[l][e.getAttribute("data-k")];
      if (v != null) { setText(e, v); }
    });
    langBtns.forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-l") === l); });
    if (save) { try { localStorage.setItem("luna_lang", l); } catch (e) {} }
  }
  var top = $(".top"), snd = $("#snd");
  var tools = document.createElement("div");
  tools.className = "tools";
  var langBox = document.createElement("div");
  langBox.className = "lang";
  var langBtns = ["ar", "en", "fr"].map(function (l) {
    var b = document.createElement("button");
    b.type = "button";
    b.setAttribute("data-l", l);
    b.textContent = l.toUpperCase();
    b.addEventListener("click", function () { applyLang(l, true); });
    langBox.appendChild(b);
    return b;
  });
  var mode = document.createElement("button");
  mode.type = "button";
  mode.className = "snd mode";
  mode.setAttribute("aria-label", "الوضع الفاتح أو الداكن");
  var SUN = '<svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" width="16" height="16"><path d="M20 14.5A8.5 8.5 0 019.5 4 8.5 8.5 0 1020 14.5z"/></svg>';
  function applyMode(md, save) {
    if (md === "light") { root.setAttribute("data-mode", "light"); } else { root.removeAttribute("data-mode"); }
    mode.innerHTML = md === "light" ? MOON : SUN;
    mode.style.opacity = 1;
    mode.style.textDecoration = "none";
    var m = document.querySelector("meta[name=theme-color]");
    if (m) { m.content = md === "light" ? "#f1f6f7" : "#070c10"; }
    if (save) { try { localStorage.setItem("luna_mode", md); } catch (e) {} }
  }
  mode.addEventListener("click", function () { applyMode(root.getAttribute("data-mode") === "light" ? "dark" : "light", true); });
  if (top) {
    top.appendChild(tools);
    tools.appendChild(langBox);
    tools.appendChild(mode);
    if (snd) { tools.appendChild(snd); }
  }
  var anchor = $(".x-tips") || $(".stats");
  var MAXP = 30, H = [], seen = 0, shown = true;
  if (anchor) {
    var dash = document.createElement("section");
    dash.className = "card x-dash rv";
    dash.innerHTML =
      '<h3 data-k="dash_title">لوحة الحالة المباشرة</h3>' +
      '<div class="xd-grid">' +
      '<div class="xd-ring"><svg viewBox="0 0 80 80"><defs><linearGradient id="xdg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a8ecff"/><stop offset="1" stop-color="#89d4e7"/></linearGradient></defs><circle class="bg" cx="40" cy="40" r="34"/><circle class="fg2" id="xdRing" cx="40" cy="40" r="34"/></svg><div><b id="xdBots">—</b><small data-k="dash_bots">البوتات المتصلة</small></div></div>' +
      '<div class="xd-chart"><div class="xd-cap" data-k="dash_ping">زمن الاستجابة بالمللي ثانية</div>' +
      '<svg viewBox="0 0 300 90" preserveAspectRatio="none"><defs><linearGradient id="xda" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#89d4e7" stop-opacity=".35"/><stop offset="1" stop-color="#89d4e7" stop-opacity="0"/></linearGradient></defs>' +
      '<path class="xd-grid2" d="M0 22H300M0 45H300M0 68H300"/><path class="xd-area" id="xdArea" d=""/><path class="xd-line" id="xdLine" d=""/><circle class="xd-dot" id="xdDot" r="3.5" cx="-10" cy="-10"/></svg>' +
      '<div class="xd-meta"><span><b id="xdMin">—</b><i data-k="dash_min" style="font-style:normal">الأقل</i></span><span><b id="xdAvg">—</b><i data-k="dash_avg" style="font-style:normal">المتوسط</i></span><span><b id="xdMax">—</b><i data-k="dash_max" style="font-style:normal">الأعلى</i></span><span><b id="xdTime">0:00</b><i data-k="dash_time" style="font-style:normal">مدة بقائك هنا</i></span></div></div>' +
      '</div>';
    anchor.insertAdjacentElement("afterend", dash);
    new IntersectionObserver(function (es) { shown = es[0].isIntersecting; }).observe(dash);
    var xL = $("#xdLine"), xA = $("#xdArea"), xD = $("#xdDot");
    var draw = function () {
      var vals = H.filter(function (v) { return v != null; });
      if (!vals.length) { return; }
      var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), avg = vals.reduce(function (a, b) { return a + b; }, 0) / vals.length;
      var span = mx === mn ? 1 : mx - mn;
      var pts = [];
      H.forEach(function (v, i) {
        if (v == null) { return; }
        pts.push([6 + i * 288 / (MAXP - 1), 80 - (v - mn) / span * 56 - (mx === mn ? 20 : 0)]);
      });
      var d = pts.map(function (p, i) { return (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1); }).join("");
      xL.setAttribute("d", d);
      xA.setAttribute("d", d + "L" + pts[pts.length - 1][0].toFixed(1) + " 90L" + pts[0][0].toFixed(1) + " 90Z");
      xD.setAttribute("cx", pts[pts.length - 1][0]);
      xD.setAttribute("cy", pts[pts.length - 1][1]);
      $("#xdMin").textContent = Math.round(mn);
      $("#xdAvg").textContent = Math.round(avg);
      $("#xdMax").textContent = Math.round(mx);
    };
    var push = function (v) { H.push(v); if (H.length > MAXP) { H.shift(); } draw(); };
    var poll = async function () {
      var t0 = performance.now();
      try {
        var r = await fetch("/api/status", { cache: "no-store" });
        if (!r.ok) { throw new Error("status"); }
        var ms = Math.round(performance.now() - t0);
        var d = await r.json().catch(function () { return {}; });
        push(ms);
        if (d.count != null) {
          $("#xdBots").textContent = d.max ? d.count + "/" + d.max : d.count;
          var f = d.max ? Math.min(1, d.count / d.max) : 1;
          $("#xdRing").style.strokeDasharray = (f * 213.6).toFixed(1) + " 214";
        }
      } catch (e) { push(null); }
    };
    setTimeout(poll, 1500);
    setInterval(function () { if (!document.hidden && shown) { poll(); } }, 15000);
    setInterval(function () {
      if (document.hidden || !shown) { return; }
      seen++;
      $("#xdTime").textContent = Math.floor(seen / 60) + ":" + (seen % 60 < 10 ? "0" : "") + (seen % 60);
    }, 1000);
  }
  var net = document.createElement("div");
  net.className = "x-net";
  net.setAttribute("role", "status");
  document.body.appendChild(net);
  var netT = null;
  addEventListener("offline", function () {
    net.className = "x-net show";
    net.textContent = LT("off_msg");
  });
  addEventListener("online", function () {
    net.className = "x-net show ok";
    net.textContent = LT("on_msg");
    clearTimeout(netT);
    netT = setTimeout(function () { net.classList.remove("show"); }, 2400);
  });
  var hw = function () {
    var a = [].slice.call(arguments), tot = a.reduce(function (s, p) { return s + p[1]; }, 0), y = 0;
    return a.map(function (p) { var h = 20 * p[1] / tot, o = '<rect y="' + y.toFixed(2) + '" width="30" height="' + (h + 0.2).toFixed(2) + '" fill="' + p[0] + '"/>'; y += h; return o; }).join("");
  };
  var grid = function (n, a, b, w, h) {
    var o = "";
    for (var i = 0; i < n; i++) { o += rct(0, i * h / n, w, h / n + 0.1, i % 2 ? b : a); }
    return o;
  };
  Object.assign(FLAGS, {
    GR: grid(9, "#0d5eaf", "#fff", 30, 20) + rct(0, 0, 11.2, 11.2, "#0d5eaf") + rct(4.5, 0, 2.2, 11.2, "#fff") + rct(0, 4.5, 11.2, 2.2, "#fff"),
    MY: grid(14, "#cc0001", "#fff", 30, 20) + rct(0, 0, 15, 10.8, "#010066") + cir(6, 5.4, 3.4, "#fc0") + cir(7, 5.4, 2.8, "#010066") + star(10.4, 5.4, 2.2, "#fc0"),
    SG: hs("#ef3340", "#fff") + cir(6, 5, 3.4, "#fff") + cir(7.3, 5, 3, "#ef3340") + star(10, 5, 1.2, "#fff"),
    TH: hw(["#a51931", 1], ["#f4f5f8", 1], ["#2d2a4a", 2], ["#f4f5f8", 1], ["#a51931", 1]),
    PH: hs("#0038a8", "#ce1126") + tri("0 0L17 10L0 20", "#fff") + star(5, 10, 2.6, "#fcd116"),
    KH: hw(["#032ea1", 1], ["#e00025", 2], ["#032ea1", 1]) + rct(10, 7.5, 10, 5, "#fff"),
    LA: hw(["#ce1126", 1], ["#002868", 2], ["#ce1126", 1]) + cir(15, 10, 3.6, "#fff"),
    MM: hs("#fecb00", "#34b233", "#ea2839") + star(15, 10.6, 6, "#fff"),
    AF: vs("#000", "#d32011", "#007a36") + cir(15, 10, 3.2, "#fff"),
    IR: hs("#239f40", "#fff", "#da0000") + cir(15, 10, 2.2, "#da0000"),
    KZ: bgc("#00afca") + cir(15, 9, 4, "#fec50c") + rct(6, 16, 18, 1.2, "#fec50c"),
    UZ: hw(["#0099b5", 6], ["#ce1126", 0.5], ["#fff", 5], ["#ce1126", 0.5], ["#1eb53a", 6]),
    AZ: hs("#00b5e2", "#ef3340", "#509e2f") + cir(14, 10, 2.8, "#fff") + cir(14.8, 10, 2.3, "#ef3340"),
    GE: bgc("#fff") + rct(13.2, 0, 3.6, 20, "#f00") + rct(0, 8.2, 30, 3.6, "#f00"),
    AM: hs("#d90012", "#0033a0", "#f2a800"),
    LT: hs("#fdb913", "#006a44", "#c1272d"), LV: bgc("#9e3039") + rct(0, 8, 30, 4, "#fff"), EE: hs("#0072ce", "#000", "#fff"),
    BG: hs("#fff", "#00966e", "#d62612"), RS: hs("#c6363c", "#0c4076", "#fff"), HR: hs("#f00", "#fff", "#171796"),
    SI: hs("#fff", "#005da4", "#ed1c24"), SK: hs("#fff", "#0b4ea2", "#ee1c25"),
    CZ: hs("#fff", "#d7141a") + tri("0 0L13 10L0 20", "#11457e"), LU: hs("#ed2939", "#fff", "#00a1de"),
    IS: nordic("#02529c", "#fff", 8, 3, "#dc1e35"), MD: vs("#003da5", "#ffd200", "#cc092f"),
    ET: hs("#078930", "#fcdd09", "#da121a") + cir(15, 10, 4, "#0f47af"),
    GH: hs("#ce1126", "#fcd116", "#006b3f") + star(15, 10.3, 3.6, "#000"),
    UG: hs("#000", "#fcdc04", "#d90000", "#000", "#fcdc04", "#d90000") + cir(15, 10, 3.6, "#fff"),
    TZ: bgc("#1eb53a") + '<path d="M30 0V20H0Z" fill="#00a3dd"/><path d="M0 20L30 0" stroke="#fcd116" stroke-width="7"/><path d="M0 20L30 0" stroke="#000" stroke-width="5"/>',
    AO: hs("#cc092f", "#000") + cir(15, 10, 3.2, "#ffcb00"),
    BF: hs("#ef2b2d", "#009e49") + star(15, 10, 3.6, "#fcd116"),
    CI: vs("#f77f00", "#fff", "#009e60"), CM: vs("#007a5e", "#ce1126", "#fcd116") + star(15, 10, 3, "#fcd116"),
    TD: vs("#002664", "#fecb00", "#c60c30"), NE: hs("#e05206", "#fff", "#0db02b") + cir(15, 10, 2.4, "#e05206"),
    SL: hs("#1eb53a", "#fff", "#0072c6"), MU: hs("#ea2839", "#1a206d", "#ffd500", "#00a551"),
    CL: hs("#fff", "#d52b1e") + rct(0, 0, 10, 10, "#0039a6") + star(5, 5, 3, "#fff"),
    CO: hw(["#fcd116", 2], ["#003893", 1], ["#ce1126", 1]), PE: vs("#d91023", "#fff", "#d91023"),
    VE: hs("#ffcc00", "#00247d", "#cf142b"), EC: hw(["#ffdd00", 2], ["#034ea2", 1], ["#ed1c24", 1]),
    CU: hs("#002a8f", "#fff", "#002a8f", "#fff", "#002a8f") + tri("0 0L13 10L0 20", "#cb1515"),
    BO: hs("#d52b1e", "#f9e300", "#007934"), PY: hs("#d52b1e", "#fff", "#0038a8"),
    GT: vs("#4997d0", "#fff", "#4997d0"), HN: hs("#0073cf", "#fff", "#0073cf"), SV: hs("#0f47af", "#fff", "#0f47af"),
    NI: hs("#0067c6", "#fff", "#0067c6"), HT: hs("#00209f", "#d21034"), CR: hw(["#002b7f", 1], ["#fff", 1], ["#ce1126", 2], ["#fff", 1], ["#002b7f", 1]),
    NZ: bgc("#00247d") + star(22, 5, 1.6, "#cc142b") + star(18, 9.5, 1.6, "#cc142b") + star(26, 9.5, 1.6, "#cc142b") + star(22, 15, 1.6, "#cc142b"),
    AU: bgc("#00008b") + star(8, 14, 2.6, "#fff") + star(22, 6, 1.5, "#fff") + star(24, 14, 1.5, "#fff") + star(19, 10, 1.5, "#fff")
  });
  var sl = null, sm = null;
  try { sl = localStorage.getItem("luna_lang"); sm = localStorage.getItem("luna_mode"); } catch (e) {}
  applyMode(sm === "light" ? "light" : "dark", false);
  applyLang(sl === "en" || sl === "fr" ? sl : "ar", false);
})();
