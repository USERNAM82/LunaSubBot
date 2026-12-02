(function () {
  "use strict";
  var VIEWS = ["dashboard", "steps", "demo", "features", "developer", "hub", "about"];
  var SCRIPTS = ["site-config", "main", "lux", "demo", "extras", "features", "additions", "phone", "effects", "ux", "reveal-fix", "pro", "polish", "identity", "panel", "perf"];

  document.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG" && t.hasAttribute("data-hide-on-error")) t.style.visibility = "hidden";
  }, true);

  function fetchView(name) {
    return fetch("views/" + name + ".html", { credentials: "same-origin" }).then(function (r) {
      if (!r.ok) throw new Error(name + " " + r.status);
      if (new URL(r.url, location.href).origin !== location.origin) throw new Error(name + " origin");
      return r.text();
    }).then(function (t) {
      if (/^\s*<!doctype/i.test(t)) throw new Error(name + " fallback");
      return t;
    });
  }

  function mount(name, html) {
    var slot = document.querySelector('[data-view="' + name + '"]');
    if (!slot) return;
    var tpl = document.createElement("template");
    tpl.innerHTML = html;
    slot.replaceWith(tpl.content);
  }

  function loadScripts() {
    var i = 0;
    (function next() {
      if (i >= SCRIPTS.length) {
        document.documentElement.setAttribute("data-ready", "");
        return;
      }
      var s = document.createElement("script");
      s.src = "js/" + SCRIPTS[i++] + ".js";
      s.onload = next;
      s.onerror = next;
      document.body.appendChild(s);
    })();
  }

  var jobs = VIEWS.map(function (n) {
    return fetchView(n).then(function (h) { return [n, h]; }, function () { return [n, ""]; });
  });

  Promise.all(jobs).then(function (rs) {
    rs.forEach(function (r) { if (r[1]) mount(r[0], r[1]); });
    loadScripts();
  });
})();
