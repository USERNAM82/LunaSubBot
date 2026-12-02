(function () {
  "use strict";
  var d = document.documentElement;
  var nav = navigator;
  var mq = function (q) { try { return matchMedia(q).matches; } catch (e) { return false; } };
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var put = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };

  var conn = nav.connection || {};
  var mem = nav.deviceMemory || 4;
  var cores = nav.hardwareConcurrency || 4;
  var coarse = mq("(pointer:coarse)") || mq("(hover:none)");
  var slowNet = /(^|-)2g$|^3g$/.test(conn.effectiveType || "");

  var tier = "high";
  if (conn.saveData || mem <= 2 || cores <= 2 || slowNet) tier = "low";
  else if (coarse || mem <= 4 || cores <= 4) tier = "mid";

  d.setAttribute("data-tier", tier);
  d.setAttribute("data-input", coarse ? "touch" : "mouse");

  if (!get("luna_q_auto")) {
    if (tier === "low") put("luna_q_auto", "eco");
    else if (tier === "mid") put("luna_q_auto", "bal");
  }

  var frame = 0;
  var last = "";

  function apply() {
    frame = 0;
    var w = innerWidth;
    var h = innerHeight;
    var short = Math.min(w, h);
    var land = w > h;
    var device;
    if (coarse) device = short < 600 ? "phone" : "tablet";
    else device = w < 600 ? "phone" : w < 1024 ? "tablet" : "desktop";
    var size = w < 340 ? "xxs" : w < 400 ? "xs" : w < 600 ? "sm" : w < 900 ? "md" : w < 1280 ? "lg" : w < 1800 ? "xl" : "xxl";
    var key = device + "|" + size + "|" + (land ? "l" : "p");
    d.style.setProperty("--vh", h * 0.01 + "px");
    d.style.setProperty("--vw", w * 0.01 + "px");
    if (key === last) return;
    last = key;
    d.setAttribute("data-device", device);
    d.setAttribute("data-size", size);
    d.setAttribute("data-orient", land ? "landscape" : "portrait");
    d.setAttribute("data-short", h < 500 ? "yes" : "no");
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(apply);
  }

  apply();
  addEventListener("resize", schedule, { passive: true });
  addEventListener("orientationchange", schedule, { passive: true });
  if (window.visualViewport) visualViewport.addEventListener("resize", schedule, { passive: true });
})();
