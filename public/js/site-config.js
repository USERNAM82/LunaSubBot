(function () {
  "use strict";
  // يطبّق إعدادات الموقع من لوحة الأدمن (نصوص/إعلان/صيانة/روابط). أي فشل = الموقع يعمل بإعداداته الأصلية.
  var cfg = null;
  function q(s) { return document.querySelector(s); }
  function setText(sel, v) { var e = q(sel); if (e && typeof v === "string" && v) e.textContent = v; }
  function bar(text, kind, id) {
    if (!text || q("#" + id)) return;
    var colors = { info: "#1e3a5f", warn: "#7a5b00", danger: "#7a1712", ok: "#14532d" };
    var d = document.createElement("div");
    d.id = id; d.setAttribute("role", "status"); d.textContent = text;
    d.style.cssText = "position:sticky;top:0;z-index:60;padding:8px 14px;text-align:center;font-weight:600;color:#fff;background:" + (colors[kind] || colors.info);
    document.body.insertBefore(d, document.body.firstChild);
  }
  function safeHref(u) { return typeof u === "string" && /^https:\/\//.test(u); }
  function links() {
    if (!cfg || !cfg.links) return;
    var wa = q("a.cta.wa"), tg = q("a.cta.tg");
    if (wa && safeHref(cfg.links.whatsapp)) wa.href = cfg.links.whatsapp;
    if (tg && safeHref(cfg.links.telegram)) tg.href = cfg.links.telegram;
  }
  function apply() {
    if (!cfg) return;
    var t = cfg.texts || {};
    setText(".hero .tag", t.tag); setText("#formView .h2", t.formTitle); setText("#formView .sub", t.formSub); setText("#go", t.goBtn);
    if (cfg.brand && cfg.brand.name) setText(".hero .brand", cfg.brand.name);
    var a = cfg.announcement; if (a && a.on) bar(a.text, a.type, "lunaAnn");
    var m = cfg.maintenance; if (m && m.on) bar(m.message || "الموقع في وضع الصيانة حالياً", "warn", "lunaMaint");
    if (cfg.installOpen === false) {
      bar("التنصيب مغلق مؤقتاً", "danger", "lunaClosed");
      var go = q("#go"); if (go) { go.disabled = true; go.setAttribute("aria-disabled", "true"); }
    }
    if (typeof cfg.defaultPrivate === "boolean") { var s = q("#privSel"); if (s && !s.__luna) { s.__luna = 1; if (s.options.length >= 2) s.value = cfg.defaultPrivate ? 'on' : 'off'; } }
    links();
  }
  function start() {
    fetch("/api/site-config", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (j) {
      if (!j || j.success === false || j.degraded) return;
      cfg = j; apply();
      // الروابط داخل العروض المحمَّلة لاحقاً
      new MutationObserver(function () { links(); }).observe(document.body, { childList: true, subtree: true });
    }).catch(function () {});
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.addEventListener("load", function () { setTimeout(apply, 800); });
})();
