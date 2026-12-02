(function () {
"use strict";
var root = document.documentElement, body = document.body;
var $ = function (i) { return document.getElementById(i); };
function lang() { return /^(ar|en|fr)$/.test(root.lang) ? root.lang : "ar"; }
var T = { ar: {}, en: {}, fr: {} };
function add(l, o) { for (var k in o) T[l][k] = o[k]; }
function t(k) { var d = T[lang()]; return d[k] != null ? d[k] : T.ar[k] != null ? T.ar[k] : k; }
function nf(n) { try { return new Intl.NumberFormat(lang()).format(n); } catch (e) { return String(n); } }
function fmtTime(ms) { try { return new Date(ms).toLocaleString(lang(), { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return new Date(ms).toISOString().slice(0, 16); } }
function fmtDate(ms) { try { return new Date(ms).toLocaleDateString(lang()); } catch (e) { return new Date(ms).toISOString().slice(0, 10); } }
function h(tag, a, kids) {
  var e = document.createElement(tag);
  if (a) for (var k in a) { var v = a[k]; if (v == null || v === false) continue;
    if (k === "class") e.className = v; else if (k === "text") e.textContent = v;
    else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? "" : v); }
  (kids || []).forEach(function (c) { if (c != null && c !== false) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
  return e;
}
function api(method, url, data) {
  return fetch(url, { method: method, credentials: "same-origin", cache: "no-store", headers: data ? { "Content-Type": "application/json" } : {}, body: data ? JSON.stringify(data) : undefined })
    .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { d._status = r.status; return d; }); })
    .catch(function () { return { success: false, code: "net", _status: 0 }; });
}
function errText(d) { var k = "e_" + (d && d.code); var v = T[lang()][k] || T.ar[k]; return v || (d && d.error) || t("e_server_error"); }
function chip(kind, text) { return h("span", { class: "lp-chip " + kind, role: "status", text: text }); }
function btn(text, cls, fn, extra) { var a = { type: "button", class: "lp-b" + (cls ? " " + cls : ""), onclick: fn, text: text }; if (extra) for (var k in extra) a[k] = extra[k]; return h("button", a); }
function field(id, label, el, hint) { return [h("label", { class: "lp-l", for: id, text: label }), el, hint ? h("div", { class: "lp-hint", text: hint }) : null]; }
function sec(title, kids, id) { return h("section", { class: "lp-sec", id: id || null }, [title ? h("h4", { text: title }) : null].concat(kids || [])); }

var S = { view: "boot", tab: "home", phone: "", me: null, at: 0, confirm: false, resend: 0, busy: false, opener: null, devSub: "overview", cache: {} };
var ov = null, msgEl = null, bodyEl = null, titleEl = null, outBtn = null, closeBtn = null, openBtn = null, paneEl = null, tabsEl = null;
var pollT = 0, tickT = 0, resT = 0, paneT = 0;

function say(text, kind) { if (!msgEl) return; msgEl.className = "lp-msg" + (kind ? " " + kind : ""); msgEl.textContent = text || ""; }
function digitsOf(v) {
  var s = String(v || "").replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); });
  var d = s.replace(/\D/g, ""); if (/^00/.test(d)) d = d.slice(2); return d;
}
function fmtUp(sec) {
  var u = T[lang()].u, d = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60), p = [];
  if (d) p.push(nf(d) + " " + u.d); if (hh) p.push(nf(hh) + " " + u.h); if (m && p.length < 2) p.push(nf(m) + " " + u.m);
  if (!p.length) p.push(nf(sec) + " " + u.s);
  return p.slice(0, 2).join(" ");
}
function lastRecent() { try { var a = JSON.parse(localStorage.getItem("luna_recent") || "[]"); return a && a[0] ? "+" + a[0] : ""; } catch (e) { return ""; } }
function captureInputs() { var o = {}; if (!ov) return o; [].forEach.call(ov.querySelectorAll("[data-keep]"), function (e) { o[e.id] = e.type === "checkbox" ? e.checked : e.value; }); return o; }
function restoreInputs(o) { for (var id in o) { var e = $(id); if (!e) continue; if (e.type === "checkbox") e.checked = !!o[id]; else e.value = o[id]; var ev = document.createEvent("Event"); ev.initEvent("input", true, false); e.dispatchEvent(ev); } }

function ensure() {
  if (ov) return;
  titleEl = h("h3", { id: "lpT" });
  outBtn = h("button", { type: "button", class: "lp-x", onclick: doLogout }); closeBtn = h("button", { type: "button", class: "lp-x", onclick: closePanel });
  msgEl = h("div", { class: "lp-msg", role: "status", "aria-live": "polite" });
  bodyEl = h("div", { class: "lp-body" });
  ov = h("div", { class: "lp", id: "lp", hidden: true, role: "dialog", "aria-modal": "true", "aria-labelledby": "lpT" },
    [h("div", { class: "lp-sheet" }, [h("div", { class: "lp-hd" }, [titleEl, h("div", { class: "lp-hd-b" }, [outBtn, closeBtn])]), msgEl, bodyEl])]);
  ov.addEventListener("pointerdown", function (e) { if (e.target === ov) closePanel(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && ov && !ov.hidden) closePanel(); });
  ov.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    var f = [].slice.call(ov.querySelectorAll("button:not(:disabled),input,select,textarea,a[href]")).filter(function (x) { return x.offsetParent !== null; });
    if (!f.length) return; var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  body.appendChild(ov);
}
function openPanel() {
  ensure(); S.opener = document.activeElement; ov.hidden = false; root.classList.add("lp-lock"); say("");
  if (S.me) { S.view = "app"; render(); startTimers(); return; }
  S.view = "boot"; render(); startTimers();
  api("GET", "/api/me").then(function (d) {
    if (d && d.success) { S.me = d; S.at = Date.now(); S.view = "app"; S.tab = "home"; } else S.view = "login";
    render();
  });
}
function closePanel() {
  if (!ov) return; ov.hidden = true; root.classList.remove("lp-lock"); stopTimers();
  try { S.opener && S.opener.focus && S.opener.focus(); } catch (e) {}
}
function startTimers() {
  stopTimers();
  tickT = setInterval(tick, 1000);
  pollT = setInterval(function () { if (!document.hidden && S.view === "app") refresh(); }, 15000);
  paneT = setInterval(function () { if (!document.hidden && S.view === "app" && paneAuto[S.tab]) paneAuto[S.tab](); }, 10000);
}
function stopTimers() { clearInterval(tickT); clearInterval(pollT); clearInterval(resT); clearInterval(paneT); tickT = pollT = resT = paneT = 0; }
var paneAuto = {};

var PANES = {};
function render() {
  if (!ov) return;
  var kept = captureInputs();
  titleEl.textContent = t("title"); closeBtn.textContent = t("close"); outBtn.textContent = t("logout"); outBtn.hidden = S.view !== "app";
  if (openBtn) openBtn.lastChild.textContent = t("open");
  if (S.view === "login") viewLogin(); else if (S.view === "code") viewCode(); else if (S.view === "app") viewApp();
  else bodyEl.replaceChildren(h("p", { class: "lp-p", text: t("loading") }));
  restoreInputs(kept);
  var f = bodyEl.querySelector("input,select,textarea"); if (f && S.view !== "app") setTimeout(function () { try { f.focus(); } catch (e) {} }, 30);
}
function viewLogin() {
  var inp = h("input", { type: "tel", id: "lpPhone", inputmode: "numeric", dir: "ltr", autocomplete: "tel", placeholder: "+212 7XX XXX XXX", maxlength: "20", value: S.phone ? "+" + S.phone : lastRecent() });
  var b = btn(t("sendCode"), "", go);
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
  function go() {
    if (S.busy) return; var d = digitsOf(inp.value);
    if (d.length < 10 || d.length > 15) { say(t("e_invalid_phone"), "err"); return; }
    S.busy = true; b.disabled = true; b.textContent = t("sending"); say("");
    api("POST", "/api/auth/request", { phone: d }).then(function (r) {
      S.busy = false;
      if (r.success) { S.phone = d; S.view = "code"; startResend(r.resendIn || 60); render(); }
      else { b.disabled = false; b.textContent = t("sendCode"); say(errText(r), "err"); }
    });
  }
  bodyEl.replaceChildren(h("p", { class: "lp-p", text: t("loginHint") }), h("label", { class: "lp-l", for: "lpPhone", text: t("phoneLbl") }), inp, h("div", { class: "lp-row" }, [b]));
}
function startResend(sec) { S.resend = sec; clearInterval(resT); resT = setInterval(function () { if (S.resend > 0) S.resend--; var b = $("lpResend"); if (b) { b.disabled = S.resend > 0; b.textContent = S.resend > 0 ? t("resendIn")(S.resend) : t("resend"); } if (S.resend <= 0) clearInterval(resT); }, 1000); }
function viewCode() {
  var inp = h("input", { type: "text", id: "lpCode", class: "lp-code", inputmode: "numeric", dir: "ltr", autocomplete: "one-time-code", maxlength: "6", placeholder: "••••••" });
  var ok = btn(t("verify"), "", go);
  var rs = btn(S.resend > 0 ? t("resendIn")(S.resend) : t("resend"), "ghost", function () {
    if (S.busy || S.resend > 0) return; S.busy = true;
    api("POST", "/api/auth/request", { phone: S.phone }).then(function (r) { S.busy = false; if (r.success) { startResend(r.resendIn || 60); say(""); render(); } else say(errText(r), "err"); });
  }, { id: "lpResend", disabled: S.resend > 0 });
  var bk = btn(t("back"), "ghost", function () { S.view = "login"; say(""); render(); });
  inp.addEventListener("input", function () { inp.value = digitsOf(inp.value).slice(0, 6); });
  inp.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
  function go() {
    if (S.busy) return; var c = digitsOf(inp.value);
    if (c.length !== 6) { say(t("e_bad_code"), "err"); return; }
    S.busy = true; ok.disabled = true; say("");
    api("POST", "/api/auth/verify", { phone: S.phone, code: c }).then(function (r) {
      if (!r.success) { S.busy = false; ok.disabled = false; say(errText(r), "err"); inp.select(); return; }
      api("GET", "/api/me").then(function (d) {
        S.busy = false;
        if (d && d.success) { S.me = d; S.at = Date.now(); S.view = "app"; S.tab = "home"; S.cache = {}; render(); } else { ok.disabled = false; say(errText(d), "err"); }
      });
    });
  }
  bodyEl.replaceChildren(h("p", { class: "lp-p", text: t("codeHint") }), h("label", { class: "lp-l", for: "lpCode", text: t("codeLbl") }), inp, h("div", { class: "lp-row" }, [ok, rs, bk]));
}

function tabList() { var l = ["home", "notes", "help"]; if (S.me && S.me.isDev) l.push("dev"); return l; }
function viewApp() {
  var tabs = tabList(); if (tabs.indexOf(S.tab) < 0) S.tab = "home";
  tabsEl = h("div", { class: "lp-tabs", role: "tablist" }, tabs.map(function (k) {
    var kids = [h("span", { text: t("tab_" + k) })];
    if (k === "notes" && S.me && S.me.unread > 0) kids.push(h("i", { class: "lp-dot", text: nf(S.me.unread), "aria-label": t("unread") }));
    return h("button", { type: "button", role: "tab", class: "lp-tab", "aria-selected": k === S.tab ? "true" : "false", onclick: function () { setTab(k); } }, kids);
  }));
  paneEl = h("div", { class: "lp-pane", role: "tabpanel" });
  bodyEl.replaceChildren(tabsEl, paneEl);
  PANES[S.tab]();
}
function setTab(k) { S.tab = k; S.confirm = false; say(""); render(); }
function badgeUpdate() { if (S.view !== "app" || !tabsEl) return; var n = S.me ? S.me.unread : 0, i = tabsEl.querySelector(".lp-dot"); if ((n > 0) !== !!i) render(); else if (i) i.textContent = nf(n); }
function bot() { return S.me && S.me.bots && S.me.bots[0]; }
function handleAuthFail(d) { if (d && d._status === 401) { S.me = null; S.view = "login"; S.cache = {}; render(); say(t("e_unauthorized"), "err"); return true; } return false; }
function refresh() {
  api("GET", "/api/me").then(function (d) {
    if (d && d.success) { S.me = d; S.at = Date.now(); if (S.view === "app") { badgeUpdate(); if (S.tab === "home" && PANES.homeRefresh) PANES.homeRefresh(); } }
    else handleAuthFail(d);
  });
}
function tick() { if (S.tab === "home" && PANES.homeTick) PANES.homeTick(); }
function doLogout() { api("POST", "/api/auth/logout", {}).then(function () { S.me = null; S.view = "login"; S.confirm = false; S.cache = {}; say(""); render(); }); }
add("ar", { open: "لوحتي", title: "لوحة المستخدم", close: "إغلاق", logout: "تسجيل الخروج",
 tab_home: "الرئيسية", tab_notes: "الإشعارات", tab_help: "الدعم والنسخ", tab_dev: "المطوّر", unread: "غير مقروء",
 loginHint: "اكتب رقم واتساب الذي ركّبت عليه البوت، وسيصلك كود دخول على واتساب.", phoneLbl: "رقم الواتساب مع رمز الدولة", sendCode: "إرسال الكود", sending: "جارٍ الإرسال…",
 codeHint: "إن كان لهذا الرقم بوت منصّب فسيصله كود من 6 أرقام على واتساب خلال لحظات.", codeLbl: "كود الدخول", verify: "دخول", back: "رجوع", resend: "إعادة الإرسال", resendIn: function (s) { return "إعادة الإرسال بعد " + s + " ث"; }, loading: "جارٍ التحميل…",
 e_invalid_phone: "رقم الهاتف غير صحيح. اكتبه كاملاً مع رمز الدولة.", e_rate_limited: "محاولات كثيرة. انتظر بضع دقائق.", e_cooldown: "انتظر قليلاً قبل المحاولة مجدداً.", e_system_not_ready: "النظام غير جاهز حالياً، حاول بعد قليل.", e_send_failed: "تعذّر إرسال الكود. حاول بعد قليل.", e_bad_code: "الكود غير صحيح أو منتهي.", e_unauthorized: "انتهت جلستك. سجّل الدخول من جديد.", e_forbidden: "غير مسموح لك بهذا الإجراء.", e_bad_prefix: "البادئة يجب أن تكون من 1 إلى 3 رموز وليست حرفاً أو رقماً.", e_bad_welcome: "رسالة الترحيب أطول من 500 حرف.", e_bad_lang: "لغة غير مدعومة.", e_bad_request: "طلب أو قيمة غير صالحة.", e_loggedout: "الجلسة منتهية. أعد التنصيب.", e_already_connected: "البوت متصل بالفعل.", e_connecting: "البوت يحاول الاتصال الآن.", e_no_bot: "لا يوجد بوت منصّب لهذا الرقم.", e_server_error: "خطأ في الخادم.", e_net: "تعذّر الاتصال بالخادم.", e_bad_backup: "ملف النسخة الاحتياطية غير صالح أو معدَّل.", e_too_many: "لديك طلبات كثيرة مفتوحة. انتظر الرد أولاً.", e_busy: "يوجد بثّ جارٍ حالياً.", e_not_found: "العنصر غير موجود.", e_invalid_phone2: "رقم غير صحيح.",
 u: { d: "ي", h: "س", m: "د", s: "ث" } });
add("en", { open: "My panel", title: "User panel", close: "Close", logout: "Log out",
 tab_home: "Home", tab_notes: "Notifications", tab_help: "Support & backup", tab_dev: "Developer", unread: "unread",
 loginHint: "Enter the WhatsApp number your bot is installed on. A login code will be sent to it on WhatsApp.", phoneLbl: "WhatsApp number with country code", sendCode: "Send code", sending: "Sending…",
 codeHint: "If a bot is installed on this number, a 6-digit code will arrive on WhatsApp in a moment.", codeLbl: "Login code", verify: "Log in", back: "Back", resend: "Resend", resendIn: function (s) { return "Resend in " + s + " s"; }, loading: "Loading…",
 e_invalid_phone: "Invalid phone number. Enter it in full with the country code.", e_rate_limited: "Too many attempts. Wait a few minutes.", e_cooldown: "Please wait a moment before trying again.", e_system_not_ready: "The system is not ready yet, try again shortly.", e_send_failed: "Could not send the code. Try again shortly.", e_bad_code: "The code is wrong or expired.", e_unauthorized: "Your session expired. Log in again.", e_forbidden: "You are not allowed to do this.", e_bad_prefix: "The prefix must be 1 to 3 symbols, not letters or digits.", e_bad_welcome: "The welcome message is longer than 500 characters.", e_bad_lang: "Unsupported language.", e_bad_request: "Invalid request or value.", e_loggedout: "The session ended. Install again.", e_already_connected: "The bot is already connected.", e_connecting: "The bot is connecting now.", e_no_bot: "No bot is installed on this number.", e_server_error: "Server error.", e_net: "Cannot reach the server.", e_bad_backup: "The backup file is invalid or was modified.", e_too_many: "You have too many open requests. Wait for a reply first.", e_busy: "A broadcast is already running.", e_not_found: "Item not found.", e_invalid_phone2: "Invalid number.",
 u: { d: "d", h: "h", m: "m", s: "s" } });
add("fr", { open: "Mon espace", title: "Espace utilisateur", close: "Fermer", logout: "Se déconnecter",
 tab_home: "Accueil", tab_notes: "Notifications", tab_help: "Aide et sauvegarde", tab_dev: "Développeur", unread: "non lues",
 loginHint: "Saisissez le numéro WhatsApp sur lequel votre bot est installé. Un code de connexion y sera envoyé sur WhatsApp.", phoneLbl: "Numéro WhatsApp avec indicatif", sendCode: "Envoyer le code", sending: "Envoi…",
 codeHint: "Si un bot est installé sur ce numéro, un code à 6 chiffres arrivera sur WhatsApp dans un instant.", codeLbl: "Code de connexion", verify: "Se connecter", back: "Retour", resend: "Renvoyer", resendIn: function (s) { return "Renvoi dans " + s + " s"; }, loading: "Chargement…",
 e_invalid_phone: "Numéro invalide. Saisissez-le en entier avec l'indicatif.", e_rate_limited: "Trop de tentatives. Patientez quelques minutes.", e_cooldown: "Patientez un instant avant de réessayer.", e_system_not_ready: "Le système n'est pas prêt, réessayez bientôt.", e_send_failed: "Impossible d'envoyer le code. Réessayez bientôt.", e_bad_code: "Code incorrect ou expiré.", e_unauthorized: "Votre session a expiré. Reconnectez-vous.", e_forbidden: "Action non autorisée.", e_bad_prefix: "Le préfixe doit faire 1 à 3 symboles, ni lettres ni chiffres.", e_bad_welcome: "Le message de bienvenue dépasse 500 caractères.", e_bad_lang: "Langue non prise en charge.", e_bad_request: "Requête ou valeur invalide.", e_loggedout: "Session terminée. Réinstallez.", e_already_connected: "Le bot est déjà connecté.", e_connecting: "Le bot est en cours de connexion.", e_no_bot: "Aucun bot installé sur ce numéro.", e_server_error: "Erreur du serveur.", e_net: "Serveur injoignable.", e_bad_backup: "Le fichier de sauvegarde est invalide ou modifié.", e_too_many: "Vous avez trop de demandes ouvertes. Attendez une réponse.", e_busy: "Une diffusion est déjà en cours.", e_not_found: "Élément introuvable.", e_invalid_phone2: "Numéro invalide.",
 u: { d: "j", h: "h", m: "min", s: "s" } });
add("ar", { st_connected: "متصل", st_connecting: "جارٍ الاتصال", st_disconnected: "منقطع", st_loggedout: "انتهت الجلسة", st_none: "لا يوجد بوت",
 up: "مدة التشغيل منذ آخر اتصال", reconnect: "إعادة الاتصال", disconnect: "فصل البوت", confirmT: "سيُحذف ارتباط هذا الرقم بالبوت نهائياً وتحتاج إلى تنصيبه من جديد. هل أنت متأكد؟", confirmYes: "نعم، افصل", confirmNo: "تراجع",
 reconnectStarted: "بدأت محاولة إعادة الاتصال، سيتحدّث الحال خلال لحظات.", unpaired: "تم فصل البوت وحذف جلسته.", loggedoutHelp: "أنهيت الجلسة من واتساب. اذهب لنموذج التنصيب في الصفحة الرئيسية لربط جديد.", noBot: "لا يوجد بوت منصّب على هذا الرقم. استخدم نموذج التنصيب في الصفحة الرئيسية.",
 setT: "إعدادات البوت", prefix: "البادئة", prefixHint: "رمز من 1 إلى 3 خانات (ليس حرفاً أو رقماً). اتركه فارغاً للبادئة الافتراضية.", prefixPh: "مثال: !", language: "لغة البوت", langNote: "تُحفظ وتُمرَّر للإضافات التي تدعمها؛ رسائل الأوامر الحالية لا تتغيّر بها بعد.",
 commands: "تشغيل الأوامر", commandsHint: "عند الإيقاف يتجاهل البوت الأوامر من الجميع عدا حسابه نفسه.", welcome: "رسالة الترحيب", welcomeHint: "تُرسل عند انضمام عضو إلى مجموعة فعّلتَ فيها الترحيب. استخدم {user} لذكر العضو و{group} لاسم المجموعة. فارغة = الرسالة الافتراضية.", save: "حفظ الإعدادات", saved: "تم حفظ الإعدادات.",
 statsT: "إحصائيات البوت", msgToday: "رسائل اليوم", groupsToday: "مجموعات نشطة اليوم", msg7: "رسائل آخر 7 أيام", groups7: "مجموعات نشطة (7 أيام)", chartT: "الرسائل اليومية", topT: "أكثر الأوامر استخداماً (7 أيام)", noData: "لا توجد بيانات بعد.", since: "العدّ بدأ في", cmdN: "مرة" });
add("en", { st_connected: "Connected", st_connecting: "Connecting", st_disconnected: "Disconnected", st_loggedout: "Session ended", st_none: "No bot",
 up: "Uptime since last connection", reconnect: "Reconnect", disconnect: "Disconnect bot", confirmT: "This removes the number's link to the bot permanently and you will need to install it again. Are you sure?", confirmYes: "Yes, disconnect", confirmNo: "Cancel",
 reconnectStarted: "Reconnection started. The status will update shortly.", unpaired: "The bot was disconnected and its session deleted.", loggedoutHelp: "The session was ended from WhatsApp. Use the install form on the home page to link again.", noBot: "No bot is installed on this number. Use the install form on the home page.",
 setT: "Bot settings", prefix: "Prefix", prefixHint: "1 to 3 symbols (not letters or digits). Leave empty for the default prefix.", prefixPh: "e.g. !", language: "Bot language", langNote: "Saved and passed to plugins that support it; existing command replies are not translated by it yet.",
 commands: "Commands enabled", commandsHint: "When off, the bot ignores commands from everyone except its own account.", welcome: "Welcome message", welcomeHint: "Sent when a member joins a group where you enabled welcome. Use {user} to mention the member and {group} for the group name. Empty = default message.", save: "Save settings", saved: "Settings saved.",
 statsT: "Bot statistics", msgToday: "Messages today", groupsToday: "Active groups today", msg7: "Messages, last 7 days", groups7: "Active groups (7 days)", chartT: "Daily messages", topT: "Most used commands (7 days)", noData: "No data yet.", since: "Counting started", cmdN: "times" });
add("fr", { st_connected: "Connecté", st_connecting: "Connexion", st_disconnected: "Déconnecté", st_loggedout: "Session terminée", st_none: "Aucun bot",
 up: "Durée depuis la dernière connexion", reconnect: "Reconnecter", disconnect: "Déconnecter le bot", confirmT: "Cela supprime définitivement le lien du numéro avec le bot et il faudra le réinstaller. Êtes-vous sûr ?", confirmYes: "Oui, déconnecter", confirmNo: "Annuler",
 reconnectStarted: "Reconnexion lancée. L'état sera mis à jour sous peu.", unpaired: "Le bot a été déconnecté et sa session supprimée.", loggedoutHelp: "La session a été fermée depuis WhatsApp. Utilisez le formulaire d'installation de la page d'accueil pour relier à nouveau.", noBot: "Aucun bot n'est installé sur ce numéro. Utilisez le formulaire d'installation de la page d'accueil.",
 setT: "Paramètres du bot", prefix: "Préfixe", prefixHint: "1 à 3 symboles (ni lettres ni chiffres). Laissez vide pour le préfixe par défaut.", prefixPh: "ex. !", language: "Langue du bot", langNote: "Enregistrée et transmise aux plugins qui la gèrent ; les réponses actuelles des commandes ne changent pas encore.",
 commands: "Commandes activées", commandsHint: "Désactivées, le bot ignore les commandes de tout le monde sauf de son propre compte.", welcome: "Message de bienvenue", welcomeHint: "Envoyé quand un membre rejoint un groupe où vous avez activé l'accueil. Utilisez {user} pour mentionner le membre et {group} pour le nom du groupe. Vide = message par défaut.", save: "Enregistrer", saved: "Paramètres enregistrés.",
 statsT: "Statistiques du bot", msgToday: "Messages aujourd'hui", groupsToday: "Groupes actifs aujourd'hui", msg7: "Messages sur 7 jours", groups7: "Groupes actifs (7 jours)", chartT: "Messages par jour", topT: "Commandes les plus utilisées (7 jours)", noData: "Pas encore de données.", since: "Comptage commencé le", cmdN: "fois" });

PANES.home = function () {
  paneEl.replaceChildren(h("section", { class: "lp-sec", id: "lpCard" }), h("section", { class: "lp-sec", id: "lpForm" }), h("section", { class: "lp-sec", id: "lpStats" }));
  updateCard(); buildForm(); updateStats();
};
PANES.homeRefresh = function () { updateCard(); updateStats(); };
PANES.homeTick = function () { var e = $("lpUp"); if (e) e.textContent = fmtUp(upNow()); };
function updateCard() {
  var box = $("lpCard"); if (!box) return; var b = bot(); if (!b) return;
  var cls = { connected: "ok", connecting: "warn", disconnected: "err", loggedout: "err", none: "mut" }[b.status] || "mut";
  var head = [h("span", { class: "lp-num", text: "+" + b.phone })];
  var kids = [h("div", { class: "lp-top" }, [h("span", { class: "lp-who" }, head), chip(cls, t("st_" + b.status))])];
  if (b.status === "connected") kids.push(h("div", { class: "lp-kv" }, [h("span", { text: t("up") + ":" }), h("b", { id: "lpUp", text: b.uptimeSec != null ? fmtUp(upNow()) : "—" })]));
  if (b.status === "none") kids.push(h("p", { class: "lp-hint", text: t("noBot") }));
  if (b.status === "loggedout") kids.push(h("p", { class: "lp-hint", text: t("loggedoutHelp") }));
  if (S.confirm) {
    kids.push(h("p", { class: "lp-hint", text: t("confirmT") }));
    kids.push(h("div", { class: "lp-row" }, [btn(t("confirmYes"), "danger", doUnpair), btn(t("confirmNo"), "ghost", function () { S.confirm = false; updateCard(); })]));
  } else if (b.status !== "none") {
    kids.push(h("div", { class: "lp-row" }, [btn(t("reconnect"), "", doReconnect, { disabled: !b.canReconnect }), btn(t("disconnect"), "ghost", function () { S.confirm = true; updateCard(); }, { disabled: !b.canUnpair })]));
  }
  box.replaceChildren.apply(box, kids);
}
function upNow() { var b = bot(); return b && b.uptimeSec != null ? b.uptimeSec + Math.floor((Date.now() - S.at) / 1000) : 0; }
function buildForm() {
  var box = $("lpForm"); if (!box || !S.me) return; var s = S.me.settings;
  var prefix = h("input", { type: "text", id: "lpPrefix", "data-keep": "1", dir: "ltr", maxlength: "3", autocomplete: "off", placeholder: t("prefixPh"), value: s.prefix || "" });
  var sel = h("select", { id: "lpLang", "data-keep": "1" }, [["ar", "العربية"], ["en", "English"], ["fr", "Français"]].map(function (o) { return h("option", { value: o[0], selected: s.lang === o[0], text: o[1] }); }));
  var cmd = h("input", { type: "checkbox", id: "lpCmd", "data-keep": "1", checked: s.commandsEnabled !== false });
  var wel = h("textarea", { id: "lpWel", "data-keep": "1", maxlength: "500" }); wel.value = s.welcome || "";
  var cnt = h("div", { class: "lp-hint", id: "lpCnt", text: nf(wel.value.length) + "/500" });
  wel.addEventListener("input", function () { cnt.textContent = nf(wel.value.length) + "/500"; });
  box.replaceChildren.apply(box, [h("h4", { text: t("setT") })].concat(
    field("lpPrefix", t("prefix"), prefix, t("prefixHint")), field("lpLang", t("language"), sel, t("langNote")),
    [h("label", { class: "lp-sw", for: "lpCmd" }, [cmd, h("span", { text: t("commands") })]), h("div", { class: "lp-hint", text: t("commandsHint") })],
    field("lpWel", t("welcome"), wel, null), [cnt, h("div", { class: "lp-hint", text: t("welcomeHint") }), h("div", { class: "lp-row" }, [btn(t("save"), "", doSave)])]));
}
function updateStats() {
  var box = $("lpStats"); if (!box || !S.me) return; var st = S.me.stats, mx = Math.max.apply(null, st.week.map(function (x) { return x.messages; }).concat([1]));
  var empty = !st.weekMessages && !st.commands7;
  var tiles = h("div", { class: "lp-tiles" }, [[t("msgToday"), st.today.messages], [t("groupsToday"), st.today.groups], [t("msg7"), st.weekMessages], [t("groups7"), st.groups7]].map(function (x) {
    return h("div", { class: "lp-tile" }, [h("span", { text: x[0] }), h("b", { text: nf(x[1]) })]); }));
  var bars = h("div", { class: "lp-bars", role: "img", "aria-label": t("chartT") }, st.week.map(function (x) {
    var lb = ""; try { lb = new Date(x.day + "T12:00:00").toLocaleDateString(lang(), { weekday: "short" }); } catch (e) { lb = x.day.slice(5); }
    return h("div", { class: "lp-bar", title: x.day + ": " + nf(x.messages) }, [h("i", { style: "height:" + Math.max(3, Math.round(x.messages / mx * 100)) + "%" }), h("small", { text: lb })]); }));
  var top = st.top.length ? h("ul", { class: "lp-top-list" }, st.top.map(function (c) {
    return h("li", null, [h("em", { text: c.cmd }), h("s", { style: "width:" + Math.max(4, Math.round(c.count / st.top[0].count * 100)) + "%" }), h("span", { text: nf(c.count) + " " + t("cmdN") })]); }))
    : h("p", { class: "lp-empty", text: t("noData") });
  box.replaceChildren(h("h4", { text: t("statsT") }), tiles, h("h4", { text: t("chartT"), style: "margin-top:14px" }), empty ? h("p", { class: "lp-empty", text: t("noData") }) : bars,
    h("h4", { text: t("topT"), style: "margin-top:14px" }), top, h("p", { class: "lp-hint", text: t("since") + " " + fmtDate(st.since) }));
}
function readForm() { return { prefix: $("lpPrefix").value.trim(), lang: $("lpLang").value, commandsEnabled: $("lpCmd").checked, welcome: $("lpWel").value }; }
function doSave() {
  say(""); api("POST", "/api/me/settings", { settings: readForm() }).then(function (r) {
    if (r.success) { S.me.settings = r.settings; say(t("saved"), "ok"); } else if (!handleAuthFail(r)) say(errText(r), "err");
  });
}
function doReconnect() { say(""); api("POST", "/api/me/reconnect", {}).then(function (r) { if (r.success) { say(t("reconnectStarted"), "ok"); setTimeout(refresh, 3000); setTimeout(refresh, 10000); } else if (!handleAuthFail(r)) say(errText(r), "err"); }); }
function doUnpair() { say(""); api("POST", "/api/me/unpair", {}).then(function (r) { S.confirm = false; if (r.success) { say(t("unpaired"), "ok"); refresh(); } else if (!handleAuthFail(r)) { say(errText(r), "err"); updateCard(); } }); }
add("ar", { notesT: "مركز الإشعارات", markAll: "تعيين الكل كمقروء", noNotes: "لا توجد إشعارات.",
 nt_session_down: function (p) { return ["انقطع اتصال البوت", "محاولات إعادة الاتصال: " + nf(p.attempts || 0) + ". يمكنك استخدام زر إعادة الاتصال."]; },
 nt_session_up: function () { return ["عاد البوت للاتصال", "الجلسة متصلة الآن."]; },
 nt_session_ended: function () { return ["انتهت جلسة واتساب", "أعد تنصيب البوت من الصفحة الرئيسية."]; },
 nt_support_reply: function () { return ["ردّ الدعم الفني", ""]; },
 nt_announcement: function () { return ["إعلان", ""]; }, nt_update: function () { return ["تحديث جديد", ""]; } });
add("en", { notesT: "Notification center", markAll: "Mark all as read", noNotes: "No notifications.",
 nt_session_down: function (p) { return ["The bot lost its connection", "Reconnection attempts: " + nf(p.attempts || 0) + ". You can use the reconnect button."]; },
 nt_session_up: function () { return ["The bot is back online", "The session is connected again."]; },
 nt_session_ended: function () { return ["WhatsApp session ended", "Install the bot again from the home page."]; },
 nt_support_reply: function () { return ["Support reply", ""]; },
 nt_announcement: function () { return ["Announcement", ""]; }, nt_update: function () { return ["New update", ""]; } });
add("fr", { notesT: "Centre de notifications", markAll: "Tout marquer comme lu", noNotes: "Aucune notification.",
 nt_session_down: function (p) { return ["Le bot a perdu sa connexion", "Tentatives de reconnexion : " + nf(p.attempts || 0) + ". Vous pouvez utiliser le bouton Reconnecter."]; },
 nt_session_up: function () { return ["Le bot est de nouveau en ligne", "La session est reconnectée."]; },
 nt_session_ended: function () { return ["Session WhatsApp terminée", "Réinstallez le bot depuis la page d'accueil."]; },
 nt_support_reply: function () { return ["Réponse du support", ""]; },
 nt_announcement: function () { return ["Annonce", ""]; }, nt_update: function () { return ["Nouvelle mise à jour", ""]; } });

PANES.notes = function () {
  paneEl.replaceChildren(sec(t("notesT"), [h("div", { class: "lp-row", style: "margin-top:0" }, [btn(t("markAll"), "ghost sm", markAllRead)]), h("div", { id: "lpNotes" })]));
  if (S.cache.notes) renderNotes(); loadNotes();
};
paneAuto.notes = function () { loadNotes(); };
function loadNotes() { api("GET", "/api/me/notifications").then(function (r) { if (r.success) { S.cache.notes = r.notes; S.me.unread = r.unread; badgeUpdate(); if (S.tab === "notes") renderNotes(); } else handleAuthFail(r); }); }
function renderNotes() {
  var box = $("lpNotes"); if (!box) return; var list = S.cache.notes || [];
  box.replaceChildren.apply(box, list.length ? list.map(function (n) {
    var d = T[lang()]["nt_" + n.type] || T.ar["nt_" + n.type], tx = d ? d(n.p || {}) : [n.type, ""];
    var title = n.title || tx[0], text = n.body || tx[1];
    return h("div", { class: "lp-plug" + (n.read ? "" : " unread") }, [h("div", { class: "lp-top" }, [h("b", { text: title }), h("small", { class: "lp-mut", text: fmtTime(n.t) })]), text ? h("p", { class: "lp-note", text: text }) : null]);
  }) : [h("p", { class: "lp-empty", text: t("noNotes") })]);
}
function markAllRead() { api("POST", "/api/me/notifications/read", { all: true }).then(function (r) { if (r.success) { (S.cache.notes || []).forEach(function (n) { n.read = true; }); S.me.unread = 0; badgeUpdate(); renderNotes(); } else handleAuthFail(r); }); }
add("ar", { backupT: "النسخة الاحتياطية للإعدادات", backupHint: "تشمل البادئة واللغة وتشغيل الأوامر ورسالة الترحيب. لا تشمل رقمك.", backupDl: "تنزيل نسخة", backupRs: "استعادة من ملف", restored: "تمت استعادة الإعدادات.", badFile: "الملف ليس نسخة احتياطية صالحة.",
 supT: "الدعم الفني", supHint: "صف مشكلتك باختصار. سيطّلع المطوّر على رقمك ليتمكن من الرد.", supCat: "نوع المشكلة", sup_bug: "عطل في أمر", sup_install: "مشكلة في التنصيب", sup_other: "أخرى", supMsg: "رسالتك", supSend: "إرسال الطلب", supSent: "تم إرسال طلبك. سيصلك الرد في الإشعارات.", supDirect: "تواصل مباشر مع المطوّر", supMine: "طلباتي", st_open: "مفتوح", st_answered: "تم الرد", st_closed: "مغلق", supNone: "لا توجد طلبات سابقة." });
add("en", { backupT: "Settings backup", backupHint: "Includes prefix, language, commands on/off and welcome message. It does not include your number.", backupDl: "Download backup", backupRs: "Restore from file", restored: "Settings restored.", badFile: "The file is not a valid backup.",
 supT: "Support", supHint: "Describe your problem briefly. The developer will see your number so they can reply.", supCat: "Problem type", sup_bug: "A command is broken", sup_install: "Installation issue", sup_other: "Other", supMsg: "Your message", supSend: "Send request", supSent: "Request sent. The reply will arrive in your notifications.", supDirect: "Contact the developer directly", supMine: "My requests", st_open: "Open", st_answered: "Answered", st_closed: "Closed", supNone: "No previous requests." });
add("fr", { backupT: "Sauvegarde des paramètres", backupHint: "Inclut le préfixe, la langue, l'état des commandes et le message de bienvenue. N'inclut pas votre numéro.", backupDl: "Télécharger", backupRs: "Restaurer depuis un fichier", restored: "Paramètres restaurés.", badFile: "Ce fichier n'est pas une sauvegarde valide.",
 supT: "Assistance", supHint: "Décrivez brièvement votre problème. Le développeur verra votre numéro pour pouvoir répondre.", supCat: "Type de problème", sup_bug: "Une commande ne marche pas", sup_install: "Problème d'installation", sup_other: "Autre", supMsg: "Votre message", supSend: "Envoyer la demande", supSent: "Demande envoyée. La réponse arrivera dans vos notifications.", supDirect: "Contacter directement le développeur", supMine: "Mes demandes", st_open: "Ouverte", st_answered: "Répondue", st_closed: "Fermée", supNone: "Aucune demande précédente." });

PANES.help = function () {
  paneEl.replaceChildren(h("section", { class: "lp-sec", id: "lpBackup" }), h("section", { class: "lp-sec", id: "lpSupport" }));
  planBackup(); planSupport(); loadTickets();
};
function planBackup() {
  var file = h("input", { type: "file", id: "lpFile", accept: "application/json,.json", hidden: true });
  file.addEventListener("change", function () {
    var f = file.files && file.files[0]; if (!f) return; var fr = new FileReader();
    fr.onload = function () {
      var b; try { b = JSON.parse(String(fr.result)); } catch (e) { say(t("badFile"), "err"); return; }
      api("POST", "/api/me/restore", { backup: b }).then(function (r) { file.value = ""; if (r.success) { S.me.settings = r.settings; say(t("restored"), "ok"); } else if (!handleAuthFail(r)) say(errText(r), "err"); });
    };
    fr.readAsText(f);
  });
  $("lpBackup").replaceChildren(h("h4", { text: t("backupT") }), h("p", { class: "lp-hint", text: t("backupHint") }), h("div", { class: "lp-row" }, [btn(t("backupDl"), "ghost", function () {
    api("GET", "/api/me/backup").then(function (r) {
      if (!r.app) { say(errText(r), "err"); return; } delete r._status;
      var a = h("a", { href: URL.createObjectURL(new Blob([JSON.stringify(r, null, 2)], { type: "application/json" })), download: "luna-backup.json" }); body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    });
  }), btn(t("backupRs"), "ghost", function () { file.click(); }), file]));
}
function planSupport() {
  var sel = h("select", { id: "lpSupCat", "data-keep": "1" }, ["bug", "install", "other"].map(function (k) { return h("option", { value: k, text: t("sup_" + k) }); }));
  var msg = h("textarea", { id: "lpSupMsg", "data-keep": "1", maxlength: "1000" });
  var kids = [h("h4", { text: t("supT") }), h("p", { class: "lp-hint", text: t("supHint") })].concat(field("lpSupCat", t("supCat"), sel), field("lpSupMsg", t("supMsg"), msg));
  var row = [btn(t("supSend"), "", function () {
    api("POST", "/api/me/support", { category: sel.value, message: msg.value }).then(function (r) { if (r.success) { msg.value = ""; say(t("supSent"), "ok"); loadTickets(); } else if (!handleAuthFail(r)) say(errText(r), "err"); });
  })];
  if (S.me.supportUrl && /^https:\/\//.test(S.me.supportUrl)) row.push(h("a", { class: "lp-b ghost", href: S.me.supportUrl, target: "_blank", rel: "noopener noreferrer", text: t("supDirect") }));
  kids.push(h("div", { class: "lp-row" }, row), h("h4", { text: t("supMine"), style: "margin-top:16px" }), h("div", { id: "lpTickets" }));
  $("lpSupport").replaceChildren.apply($("lpSupport"), kids);
}
function loadTickets() {
  api("GET", "/api/me/support").then(function (r) {
    var box = $("lpTickets"); if (!box || !r.success) return;
    box.replaceChildren.apply(box, r.tickets.length ? r.tickets.map(function (k) {
      return h("div", { class: "lp-plug" }, [h("div", { class: "lp-top" }, [h("small", { class: "lp-mut", text: t("sup_" + k.category) + " · " + fmtTime(k.t) }), chip(k.status === "closed" ? "mut" : k.status === "answered" ? "ok" : "warn", t("st_" + k.status))]), h("p", { class: "lp-note", text: k.message })]
        .concat(k.replies.map(function (rp) { return h("p", { class: "lp-note lp-reply", text: "↪ " + rp.text }); })));
    }) : [h("p", { class: "lp-empty", text: t("supNone") })]);
  });
}
add("ar", { dv_overview: "نظرة عامة", dv_sessions: "الجلسات", dv_bans: "الحظر", dv_broadcast: "رسالة جماعية", dv_tickets: "الدعم",
 dv_uptime: "تشغيل الخادم", dv_cpu: "المعالج", dv_ram: "ذاكرة العملية", dv_heap: "Heap", dv_sysmem: "ذاكرة النظام", dv_load: "الحمل", dv_sess: "الجلسات (متصل/الكل)", dv_cap: "السعة القصوى للبوتات المتصلة", dv_capNow: "المطبّقة الآن", dv_capSet: "حفظ السعة", dv_capReset: "العودة للافتراضي", dv_capHint: "تؤثر على قبول تنصيبات جديدة فقط. الفارغ = الافتراضي.",
 dv_events: "أحداث الجلسات (انقطاع/عودة)", dv_audit: "سجل العمليات", dv_none: "لا شيء بعد.", dv_down: "انقطاع", dv_up: "عودة", dv_loggedout: "انتهاء جلسة", dv_att: "محاولات",
 dv_stop: "إيقاف", dv_delete: "حذف", dv_ban: "حظر", dv_sure: "تأكيد؟", dv_last: "آخر نشاط", dv_done: "تم التنفيذ.", dv_noSess: "لا توجد جلسات.", dv_days: "يوم",
 dv_banPhone: "رقم للحظر (مع رمز الدولة)", dv_banReason: "السبب (اختياري)", dv_banAdd: "حظر الرقم", dv_unban: "رفع الحظر", dv_noBans: "لا توجد أرقام محظورة.",
 dv_bcTitle: "العنوان", dv_bcBody: "نص الرسالة", dv_bcType: "النوع", dv_bcAnn: "إعلان", dv_bcUpd: "تحديث جديد", dv_bcWa: "أرسلها أيضاً على واتساب (ببطء: رسالة كل 2.5 ثانية)", dv_bcSend: "إرسال لكل المستخدمين", dv_bcJob: function (j) { return "تم إشعار " + nf(j.notified) + " مستخدماً" + (j.whatsapp ? " · واتساب: " + nf(j.sent) + "/" + nf(j.total) + (j.failed ? " (فشل " + nf(j.failed) + ")" : "") : "") + (j.done ? " · اكتمل" : " · جارٍ…"); },
 dv_tkReply: "رد على المستخدم", dv_tkSend: "إرسال الرد", dv_tkClose: "إغلاق الطلب", dv_tkContact: "فتح محادثة واتساب", dv_noTk: "لا توجد طلبات دعم." });
add("en", { dv_overview: "Overview", dv_sessions: "Sessions", dv_bans: "Bans", dv_broadcast: "Broadcast", dv_tickets: "Support",
 dv_uptime: "Server uptime", dv_cpu: "CPU", dv_ram: "Process memory", dv_heap: "Heap", dv_sysmem: "System memory", dv_load: "Load", dv_sess: "Sessions (online/all)", dv_cap: "Max connected bots", dv_capNow: "Currently applied", dv_capSet: "Save capacity", dv_capReset: "Back to default", dv_capHint: "Only affects accepting new installs. Empty = default.",
 dv_events: "Session events (down/up)", dv_audit: "Operations log", dv_none: "Nothing yet.", dv_down: "Down", dv_up: "Up", dv_loggedout: "Session ended", dv_att: "attempts",
 dv_stop: "Stop", dv_delete: "Delete", dv_ban: "Ban", dv_sure: "Confirm?", dv_last: "Last activity", dv_done: "Done.", dv_noSess: "No sessions.", dv_days: "days",
 dv_banPhone: "Number to ban (with country code)", dv_banReason: "Reason (optional)", dv_banAdd: "Ban number", dv_unban: "Unban", dv_noBans: "No banned numbers.",
 dv_bcTitle: "Title", dv_bcBody: "Message text", dv_bcType: "Type", dv_bcAnn: "Announcement", dv_bcUpd: "New update", dv_bcWa: "Also send on WhatsApp (slowly: one message every 2.5 s)", dv_bcSend: "Send to all users", dv_bcJob: function (j) { return "Notified " + nf(j.notified) + " users" + (j.whatsapp ? " · WhatsApp: " + nf(j.sent) + "/" + nf(j.total) + (j.failed ? " (" + nf(j.failed) + " failed)" : "") : "") + (j.done ? " · done" : " · running…"); },
 dv_tkReply: "Reply to the user", dv_tkSend: "Send reply", dv_tkClose: "Close request", dv_tkContact: "Open WhatsApp chat", dv_noTk: "No support requests." });
add("fr", { dv_overview: "Aperçu", dv_sessions: "Sessions", dv_bans: "Bannis", dv_broadcast: "Diffusion", dv_tickets: "Assistance",
 dv_uptime: "Disponibilité du serveur", dv_cpu: "Processeur", dv_ram: "Mémoire du processus", dv_heap: "Heap", dv_sysmem: "Mémoire système", dv_load: "Charge", dv_sess: "Sessions (en ligne/total)", dv_cap: "Capacité max. de bots connectés", dv_capNow: "Actuellement appliquée", dv_capSet: "Enregistrer", dv_capReset: "Valeur par défaut", dv_capHint: "N'affecte que l'acceptation de nouvelles installations. Vide = défaut.",
 dv_events: "Événements de sessions (coupure/retour)", dv_audit: "Journal des opérations", dv_none: "Rien pour l'instant.", dv_down: "Coupure", dv_up: "Retour", dv_loggedout: "Session terminée", dv_att: "tentatives",
 dv_stop: "Arrêter", dv_delete: "Supprimer", dv_ban: "Bannir", dv_sure: "Confirmer ?", dv_last: "Dernière activité", dv_done: "Fait.", dv_noSess: "Aucune session.", dv_days: "jours",
 dv_banPhone: "Numéro à bannir (avec indicatif)", dv_banReason: "Motif (facultatif)", dv_banAdd: "Bannir le numéro", dv_unban: "Débannir", dv_noBans: "Aucun numéro banni.",
 dv_bcTitle: "Titre", dv_bcBody: "Texte du message", dv_bcType: "Type", dv_bcAnn: "Annonce", dv_bcUpd: "Nouvelle mise à jour", dv_bcWa: "Envoyer aussi sur WhatsApp (lentement : un message toutes les 2,5 s)", dv_bcSend: "Envoyer à tous les utilisateurs", dv_bcJob: function (j) { return nf(j.notified) + " utilisateurs notifiés" + (j.whatsapp ? " · WhatsApp : " + nf(j.sent) + "/" + nf(j.total) + (j.failed ? " (" + nf(j.failed) + " échecs)" : "") : "") + (j.done ? " · terminé" : " · en cours…"); },
 dv_tkReply: "Répondre à l'utilisateur", dv_tkSend: "Envoyer la réponse", dv_tkClose: "Fermer la demande", dv_tkContact: "Ouvrir WhatsApp", dv_noTk: "Aucune demande d'assistance." });

var DEVSUBS = ["overview", "sessions", "bans", "broadcast", "tickets"], devJobT = 0;
function sureBtn(text, cls, fn) {
  var b = btn(text, cls + " sm", function () {
    if (b.getAttribute("data-arm")) { clearTimeout(b._t); fn(); return; }
    b.setAttribute("data-arm", "1"); b.textContent = t("dv_sure"); b._t = setTimeout(function () { b.removeAttribute("data-arm"); b.textContent = text; }, 4000);
  }); return b;
}
function devCall(method, url, data, okMsg, after) {
  return api(method, url, data).then(function (r) {
    if (r.success) { if (okMsg) say(okMsg, "ok"); if (after) after(r); } else if (!handleAuthFail(r)) say(errText(r), "err");
    return r;
  });
}
PANES.dev = function () {
  var bar = h("div", { class: "lp-seg", role: "tablist" }, DEVSUBS.map(function (k) { return h("button", { type: "button", role: "tab", class: "lp-segb", "aria-selected": k === S.devSub ? "true" : "false", onclick: function () { S.devSub = k; render(); } }, [h("span", { text: t("dv_" + k) })]); }));
  paneEl.replaceChildren(bar, h("div", { id: "lpDev" }));
  clearTimeout(devJobT); DEVVIEWS[S.devSub]();
};
paneAuto.dev = function () { if (S.devSub === "overview") devOverview(); else if (S.devSub === "sessions") devSessions(); };
var DEVVIEWS = { overview: devOverview, sessions: devSessions, bans: devBans, broadcast: devBroadcast, tickets: devTickets };
function dv(kids) { var b = $("lpDev"); if (b) b.replaceChildren.apply(b, kids); }
function tile(l, v) { return h("div", { class: "lp-tile" }, [h("span", { text: l }), h("b", { text: v, dir: "auto" })]); }
function devOverview() {
  api("GET", "/api/dev/overview").then(function (r) {
    if (!r.success) { if (!handleAuthFail(r)) say(errText(r), "err"); return; } if (S.tab !== "dev" || S.devSub !== "overview") return;
    var s = r.server, usedPct = s.sysTotalMB ? Math.round((s.sysTotalMB - s.sysFreeMB) / s.sysTotalMB * 100) : 0;
    var capIn = $("lpCap") ? $("lpCap").value : (r.capacity.override || "");
    var cap = h("input", { type: "text", id: "lpCap", inputmode: "numeric", dir: "ltr", "data-keep": "1", maxlength: "4", placeholder: String(r.capacity.effective), value: capIn });
    var evs = r.events.length ? r.events.map(function (e) { return h("div", { class: "lp-li" }, [chip(e.type === "up" ? "ok" : "err", t("dv_" + e.type)), h("code", { text: e.phone }), e.attempts != null && e.type !== "up" ? h("small", { class: "lp-mut", text: nf(e.attempts) + " " + t("dv_att") }) : null, h("small", { class: "lp-mut", text: fmtTime(e.t) })]); }) : [h("p", { class: "lp-empty", text: t("dv_none") })];
    var aud = r.audit.length ? r.audit.map(function (a) { return h("div", { class: "lp-li" }, [h("code", { text: a.e }), a.n ? h("code", { text: a.n }) : null, h("small", { class: "lp-mut", text: fmtTime(Date.parse(a.t)) })]); }) : [h("p", { class: "lp-empty", text: t("dv_none") })];
    dv([h("div", { class: "lp-tiles" }, [tile(t("dv_uptime"), fmtUp(s.uptimeSec)), tile(t("dv_cpu"), nf(s.cpuPct) + "% · " + nf(s.cores) + " cores"), tile(t("dv_ram"), nf(s.rssMB) + " MB"), tile(t("dv_heap"), nf(s.heapUsedMB) + "/" + nf(s.heapTotalMB) + " MB"), tile(t("dv_sysmem"), nf(usedPct) + "% (" + nf(s.sysTotalMB - s.sysFreeMB) + "/" + nf(s.sysTotalMB) + " MB)"), tile(t("dv_load"), s.load.join(" / ")), tile(t("dv_sess"), nf(r.sessions.live) + " / " + nf(r.sessions.total)), tile("Node", s.node)]),
      sec(t("dv_cap"), [h("div", { class: "lp-kv" }, [h("span", { text: t("dv_capNow") + ":" }), h("b", { text: nf(r.capacity.effective) })])].concat(field("lpCap", t("dv_cap"), cap, t("dv_capHint")), [h("div", { class: "lp-row" }, [
        btn(t("dv_capSet"), "", function () { devCall("POST", "/api/dev/capacity", { max: cap.value.trim() === "" ? null : Number(cap.value) }, t("dv_done"), devOverview); }),
        btn(t("dv_capReset"), "ghost", function () { cap.value = ""; devCall("POST", "/api/dev/capacity", { max: null }, t("dv_done"), devOverview); })])])),
      sec(t("dv_events"), evs), sec(t("dv_audit"), aud)]);
  });
}
function devSessions() {
  api("GET", "/api/dev/sessions").then(function (r) {
    if (!r.success) { if (!handleAuthFail(r)) say(errText(r), "err"); return; } if (S.tab !== "dev" || S.devSub !== "sessions") return;
    if (document.activeElement && /SELECT/.test(document.activeElement.tagName) && $("lpDev").contains(document.activeElement)) return;
    dv(r.sessions.length ? r.sessions.map(function (s) {
      var act = function (a) { return function () { devCall("POST", "/api/dev/session", { id: s.id, action: a }, t("dv_done"), devSessions); }; };
      return h("section", { class: "lp-sec" }, [h("div", { class: "lp-top" }, [h("code", { class: "lp-num", text: "+" + s.phone }), h("span", { class: "lp-who" }, [chip({ connected: "ok", connecting: "warn" }[s.status] || "err", t("st_" + s.status))])]),
        h("div", { class: "lp-kv" }, [h("span", { text: (s.uptimeSec != null ? t("up") + ": " + fmtUp(s.uptimeSec) + " · " : "") + t("dv_last") + ": " + fmtTime(s.lastActivity) })]),
        h("div", { class: "lp-row" }, [sureBtn(t("dv_stop"), "ghost", act("stop")), sureBtn(t("dv_delete"), "ghost", act("delete")), sureBtn(t("dv_ban"), "danger", act("ban")) ])]);
    }) : [h("p", { class: "lp-empty", text: t("dv_noSess") })]);
  });
}
function devBans() {
  var ph = h("input", { type: "tel", id: "lpBanPh", "data-keep": "1", dir: "ltr", placeholder: "+212 7XX XXX XXX", maxlength: "20" }), why = h("input", { type: "text", id: "lpBanWhy", "data-keep": "1", maxlength: "80" });
  dv([sec(null, [].concat(field("lpBanPh", t("dv_banPhone"), ph), field("lpBanWhy", t("dv_banReason"), why), [h("div", { class: "lp-row" }, [sureBtn(t("dv_banAdd"), "danger", function () {
    devCall("POST", "/api/dev/ban", { phone: digitsOf(ph.value), reason: why.value }, t("dv_done"), function () { ph.value = ""; why.value = ""; loadBans(); });
  })])])), h("div", { id: "lpBanList" })]);
  loadBans();
}
function loadBans() {
  api("GET", "/api/dev/bans").then(function (r) {
    var box = $("lpBanList"); if (!box || !r.success) return;
    box.replaceChildren.apply(box, r.bans.length ? r.bans.map(function (b) { return h("div", { class: "lp-li" }, [h("code", { text: "+" + b.label }), b.reason ? h("small", { class: "lp-mut", text: b.reason }) : null, h("small", { class: "lp-mut", text: fmtTime(b.at) }), btn(t("dv_unban"), "ghost sm", function () { devCall("POST", "/api/dev/unban", { id: b.id }, t("dv_done"), loadBans); })]); }) : [h("p", { class: "lp-empty", text: t("dv_noBans") })]);
  });
}
function devBroadcast() {
  var ti = h("input", { type: "text", id: "lpBcT", "data-keep": "1", maxlength: "80" }), tx = h("textarea", { id: "lpBcB", "data-keep": "1", maxlength: "1000" });
  var ty = h("select", { id: "lpBcY", "data-keep": "1" }, [["announcement", t("dv_bcAnn")], ["update", t("dv_bcUpd")]].map(function (o) { return h("option", { value: o[0], text: o[1] }); }));
  var wa = h("input", { type: "checkbox", id: "lpBcW", "data-keep": "1" });
  var send = sureBtn(t("dv_bcSend"), "", function () {
    devCall("POST", "/api/dev/broadcast", { title: ti.value, body: tx.value, type: ty.value, whatsapp: wa.checked }, null, function () { ti.value = ""; tx.value = ""; pollJob(); });
  });
  dv([sec(null, [].concat(field("lpBcT", t("dv_bcTitle"), ti), field("lpBcB", t("dv_bcBody"), tx), field("lpBcY", t("dv_bcType"), ty),
    [h("label", { class: "lp-sw", for: "lpBcW" }, [wa, h("span", { text: t("dv_bcWa") })]), h("div", { class: "lp-row" }, [send]), h("p", { class: "lp-hint", id: "lpJob" })]))]);
  pollJob();
}
function pollJob() {
  clearTimeout(devJobT);
  api("GET", "/api/dev/broadcast").then(function (r) {
    var e = $("lpJob"); if (!e || !r.success || !r.job) return; e.textContent = t("dv_bcJob")(r.job);
    if (!r.job.done && S.tab === "dev" && S.devSub === "broadcast") devJobT = setTimeout(pollJob, 3000);
  });
}
function devTickets() {
  api("GET", "/api/dev/tickets").then(function (r) {
    if (!r.success) { if (!handleAuthFail(r)) say(errText(r), "err"); return; } if (S.tab !== "dev" || S.devSub !== "tickets") return;
    dv(r.tickets.length ? r.tickets.map(function (k) {
      var rep = h("textarea", { id: "lpRp_" + k.id, "data-keep": "1", maxlength: "1000" });
      var kids = [h("div", { class: "lp-top" }, [h("small", { class: "lp-mut", text: t("sup_" + k.category) + " · " + k.phone + " · " + fmtTime(k.t) }), chip(k.status === "closed" ? "mut" : k.status === "answered" ? "ok" : "warn", t("st_" + k.status))]), h("p", { class: "lp-note", text: k.message })]
        .concat(k.replies.map(function (rp) { return h("p", { class: "lp-note lp-reply", text: "↪ " + rp.text }); }));
      if (k.status !== "closed") {
        kids.push(h("label", { class: "lp-l", for: rep.id, text: t("dv_tkReply") }), rep, h("div", { class: "lp-row" }, [
          btn(t("dv_tkSend"), "sm", function () { devCall("POST", "/api/dev/tickets", { id: k.id, action: "reply", text: rep.value }, t("dv_done"), devTickets); }),
          h("a", { class: "lp-b ghost sm", href: "https://wa.me/" + k.contact, target: "_blank", rel: "noopener noreferrer", text: t("dv_tkContact") }),
          btn(t("dv_tkClose"), "ghost sm", function () { devCall("POST", "/api/dev/tickets", { id: k.id, action: "close" }, t("dv_done"), devTickets); })]));
      }
      return h("section", { class: "lp-sec" }, kids);
    }) : [h("p", { class: "lp-empty", text: t("dv_noTk") })]);
  });
}
(function mount() {
  var snd = $("snd"); if (!snd || !snd.parentNode) return;
  openBtn = h("button", { type: "button", class: "lp-open", "aria-haspopup": "dialog", onclick: openPanel }, [
    (function () { var s = document.createElementNS("http://www.w3.org/2000/svg", "svg"); s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
      var p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", "M4 20v-1a5 5 0 015-5h6a5 5 0 015 5v1M12 11a4 4 0 100-8 4 4 0 000 8z"); s.appendChild(p); return s; })(),
    document.createTextNode(t("open"))]);
  var tools = h("div", { class: "lp-tools" }); snd.parentNode.insertBefore(tools, snd); tools.appendChild(openBtn); tools.appendChild(snd);
})();
new MutationObserver(function () { if (ov && !ov.hidden) render(); else if (openBtn) openBtn.lastChild.textContent = t("open"); }).observe(root, { attributes: true, attributeFilter: ["lang"] });
})();
