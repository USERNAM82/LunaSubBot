(function () {
  "use strict";
  var CSRF_COOKIE = "__Host-luna_csrf";
  var orig = window.fetch.bind(window);

  function cookie(name) {
    var parts = document.cookie ? document.cookie.split("; ") : [];
    for (var i = 0; i < parts.length; i++) {
      var k = parts[i].indexOf("=");
      if (k > 0 && parts[i].slice(0, k) === name) return parts[i].slice(k + 1);
    }
    return "";
  }

  function withHeaders(init, extra) {
    var h = new Headers((init && init.headers) || {});
    Object.keys(extra).forEach(function (k) { if (extra[k]) h.set(k, extra[k]); });
    var next = {};
    for (var k in init) if (Object.prototype.hasOwnProperty.call(init, k)) next[k] = init[k];
    next.headers = h;
    return next;
  }

  function isCsrfFail(r) {
    if (r.status !== 403) return Promise.resolve(false);
    return r.clone().json().then(function (d) { return !!d && d.code === "csrf"; }, function () { return false; });
  }

  function attempt(input, init) {
    return orig(input, withHeaders(init, { "X-CSRF-Token": cookie(CSRF_COOKIE) }));
  }

  window.fetch = function (input, init) {
    var url;
    try { url = new URL(typeof input === "string" ? input : input.url, location.href); } catch (e) { return orig(input, init); }
    var method = String((init && init.method) || (typeof input !== "string" && input.method) || "GET").toUpperCase();
    if (typeof input !== "string" || url.origin !== location.origin || url.pathname.indexOf("/api/") !== 0 || method !== "POST") return orig(input, init);
    init = init || {};
    return attempt(input, init).then(function (r) {
      return isCsrfFail(r).then(function (bad) {
        if (!bad) return r;
        return orig("/api/status", { cache: "no-store", credentials: "same-origin" }).catch(function () {}).then(function () {
          return attempt(input, init);
        });
      });
    });
  };
})();
