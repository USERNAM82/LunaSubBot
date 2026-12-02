(function () {
'use strict'
var A = window.A = { views: {}, me: null, lang: 'ar' }
var safe = function (f, d) { try { return f() } catch (e) { return d } }
// ── i18n ──
var EN = { 'الرئيسية': 'Dashboard', 'البوتات': 'Bots', 'المحادثات': 'Chats', 'الملفات': 'Files', 'الإضافات': 'Plugins', 'الموقع': 'Site', 'الإحصاءات': 'Stats', 'السجلات': 'Logs', 'التدقيق': 'Audit', 'النسخ الاحتياطي': 'Backups', 'المهام': 'Cron', 'التنبيهات': 'Alerts', 'المستخدمون': 'Users', 'الحظر': 'Bans', 'التذاكر': 'Tickets', 'البث': 'Broadcast', 'قاعدة البيانات': 'Database', 'النظام': 'System', 'خروج': 'Logout', 'حفظ': 'Save', 'إلغاء': 'Cancel', 'تأكيد': 'Confirm', 'بحث': 'Search', 'إرسال': 'Send', 'دخول': 'Login' }
A.t = function (s) { return A.lang === 'en' && EN[s] ? EN[s] : s }
A.setLang = function (l) { A.lang = l; document.documentElement.lang = l; document.documentElement.dir = l === 'en' ? 'ltr' : 'rtl'; safe(function () { localStorage.setItem('la_lang', l) }) }
A.setTheme = function (t) { document.documentElement.dataset.theme = t; safe(function () { localStorage.setItem('la_theme', t) }) }
safe(function () { var l = localStorage.getItem('la_lang'); if (l) A.setLang(l); A.setTheme(localStorage.getItem('la_theme') || 'dark') })
// ── DOM ──
A.$ = function (s, r) { return (r || document).querySelector(s) }
A.el = function (tag, at) {
  var e = document.createElement(tag)
  if (at) for (var k in at) { var v = at[k]; if (v == null || v === false) continue
    if (k === 'class') e.className = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else if (k === 'text') e.textContent = v; else if (k === 'value') e.value = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v) }
  for (var i = 2; i < arguments.length; i++) A.add(e, arguments[i])
  return e
}
A.add = function (e, c) { if (c == null || c === false) return; if (Array.isArray(c)) c.forEach(function (x) { A.add(e, x) }); else e.appendChild(typeof c === 'object' ? c : document.createTextNode(String(c))) }
A.clear = function (e) { while (e.firstChild) e.removeChild(e.firstChild); return e }
var P = { home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', bot: 'M12 3v3M5 8h14v10H5zM9 13h.01M15 13h.01', chat: 'M4 5h16v11H9l-5 4z', file: 'M6 3h8l5 5v13H6zM14 3v5h5', plug: 'M9 3v5M15 3v5M6 8h12v4a6 6 0 0 1-12 0zM12 18v3', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2', log: 'M5 4h14v16H5zM8 9h8M8 13h8M8 17h5', shield: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', box: 'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-4 3-6 6-6s6 2 6 6M17 11a3 3 0 1 0 0-6M21 20c0-3-2-5-4-5.5', ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM6 6l12 12', ticket: 'M3 8a2 2 0 0 0 0 8v3h18v-3a2 2 0 0 1 0-8V5H3z', mega: 'M3 11v3h3l8 4V7L6 11zM18 9a4 4 0 0 1 0 6', db: 'M4 6c0-2 16-2 16 0v12c0 2-16 2-16 0zM4 12c0 2 16 2 16 0', cog: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2', send: 'M3 12l18-8-6 17-3-7z', clip: 'M20 11l-8 8a5 5 0 0 1-7-7l9-9a3.5 3.5 0 0 1 5 5l-9 9a2 2 0 0 1-3-3l8-8', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4', x: 'M6 6l12 12M18 6L6 18', menu: 'M4 7h16M4 12h16M4 17h16', moon: 'M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z', search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5', refresh: 'M20 5v5h-5M4 19v-5h5M5 9a8 8 0 0 1 14-2M19 15a8 8 0 0 1-14 2', lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3', back: 'M15 5l-7 7 7 7', dl: 'M12 4v11M7 11l5 5 5-5M5 20h14', trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13' }
A.icon = function (n) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); var p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', P[n] || P.cog); s.appendChild(p); return s }
// ── helpers ──
A.pend = function (x) { return Array.isArray(x) ? x.length > 0 : !!x }
A.can = function (p) { return !!(A.me && A.me.perms && A.me.perms.indexOf(p) >= 0) }
A.bytes = function (n) { n = +n || 0; var u = ['B', 'KB', 'MB', 'GB'], i = 0; while (n >= 1024 && i < 3) { n /= 1024; i++ } return n.toFixed(i ? 1 : 0) + ' ' + u[i] }
A.time = function (t) { if (!t) return '—'; var d = new Date(t); return d.toLocaleString(A.lang === 'en' ? 'en-GB' : 'ar-MA-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }) }
A.hm = function (t) { return new Date(t).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) }
A.ago = function (t) { if (!t) return '—'; var s = Math.max(0, (Date.now() - t) / 1000); return s < 60 ? 'الآن' : s < 3600 ? Math.floor(s / 60) + ' د' : s < 86400 ? Math.floor(s / 3600) + ' س' : Math.floor(s / 86400) + ' ي' }
A.dur = function (s) { s = +s || 0; var d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60); return (d ? d + 'ي ' : '') + (h ? h + 'س ' : '') + m + 'د' }
A.toast = function (m, err) { var t = A.el('div', { class: 'toast' + (err ? ' err' : ''), text: m }); A.$('#toasts').appendChild(t); setTimeout(function () { t.remove() }, err ? 6000 : 3000) }
var ERR = { unauthorized: 'انتهت الجلسة', forbidden: 'غير مسموح', readonly: 'وضع القراءة فقط مفعّل', rate_limited: 'محاولات كثيرة، انتظر قليلاً', locked: 'الحساب مقفل مؤقتاً', stepup_required: 'يلزم تأكيد الهوية', bot_offline: 'البوت غير متصل', chat_locked: 'افتح المحادثة أولاً', viewer_disabled: 'عارض المحادثات غير مفعّل لهذا الرقم', protected: 'ملف محمي', syntax: 'خطأ في الصياغة', conflict: 'تعارض: الملف تغيّر', csrf: 'أعد تحميل الصفحة', not_found: 'غير موجود', too_large: 'حجم كبير', bad_credentials: 'بيانات غير صحيحة', bad_code: 'رمز غير صحيح', not_configured: 'غير مُهيّأ' }
A.errText = function (r) { return (r && (ERR[r.code] || r.error || r.code)) || 'خطأ' }
// ── modal ──
A.modal = function (title, body, opts) {
  opts = opts || {}; var m = A.$('#modal'); A.clear(m)
  var d = A.el('div', { class: 'dlg' + (opts.wide ? ' wide' : ''), onclick: function (e) { e.stopPropagation() } }, A.el('h3', { text: title }), body)
  m.appendChild(d); var close = function () { A.clear(m); if (opts.onclose) opts.onclose() }
  m.onclick = opts.sticky ? null : close; return { close: close, el: d }
}
A.closeModal = function () { A.clear(A.$('#modal')) }
A.ask = function (title, fields, okLabel) {
  return new Promise(function (res) {
    var inputs = {}, form = A.el('div', { class: 'form' })
    fields.forEach(function (f) { var inp = f.type === 'textarea' ? A.el('textarea', { value: f.value || '' }) : f.type === 'select' ? A.el('select', null, f.options.map(function (o) { return A.el('option', { value: o, text: o }) })) : A.el('input', { type: f.type || 'text', value: f.value || '', autocomplete: 'off', placeholder: f.ph || '' }); if (f.type === 'select' && f.value) inp.value = f.value; inputs[f.k] = inp; form.appendChild(f.label ? A.el('label', { text: f.label }) : null); form.appendChild(inp) })
    var done = false, fin = function (v) { if (done) return; done = true; A.closeModal(); res(v) }
    var ok = A.el('button', { class: 'btn pri', text: okLabel || 'تأكيد', onclick: function () { var o = {}; for (var k in inputs) o[k] = inputs[k].value; fin(o) } })
    form.appendChild(A.el('div', { class: 'row', style: 'margin-top:12px' }, ok, A.el('button', { class: 'btn', text: 'إلغاء', onclick: function () { fin(null) } })))
    A.modal(title, form, { onclose: function () { fin(null) } }); var f0 = form.querySelector('input,textarea,select'); if (f0) f0.focus()
    form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') ok.click() })
  })
}
A.confirm = function (msg, danger) { return A.ask(msg, [], danger ? 'نعم، نفّذ' : 'تأكيد').then(function (v) { return !!v }) }
// ── API ──
function csrf() { var m = document.cookie.match(/(?:^|; )__Host-luna_acsrf=([^;]+)/); return m ? m[1] : '' }
A.raw = function (path, o) {
  o = o || {}; var q = o.query ? '?' + new URLSearchParams(o.query).toString() : ''
  var init = { method: o.body !== undefined ? 'POST' : 'GET', credentials: 'same-origin', headers: {}, signal: o.signal }
  if (o.body !== undefined) { init.headers['Content-Type'] = 'application/json'; init.headers['X-CSRF-Token'] = csrf(); init.body = JSON.stringify(o.body) }
  return fetch('/api/admin/' + path + q, init).then(function (r) { return r.json().catch(function () { return { success: false, code: 'bad_response' } }).then(function (j) { j._status = r.status; return j }) })
    .catch(function (e) { return { success: false, code: e && e.name === 'AbortError' ? 'abort' : 'network', error: 'تعذّر الاتصال' } })
}
// يضمن وجود كوكي CSRF (يُصدر عند أول GET)
A.api = function (path, o) {
  return A.raw(path, o).then(function (r) {
    if (r.code === 'csrf' && !(o && o._retried)) return A.raw('state').then(function () { return A.api(path, Object.assign({}, o, { _retried: true })) })
    if (r.code === 'unauthorized' && path !== 'me' && path !== 'login' && A.me) { A.me = null; A.onLogout && A.onLogout() }
    if (r.code === 'stepup_required' && !(o && o._stepped)) return A.stepup().then(function (ok) { return ok ? A.api(path, Object.assign({}, o, { _stepped: true })) : r })
    if (r.code === 'chat_locked' && o && o.chatId && !o._opened) return A.raw('chat/open', { body: { id: o.chatId } }).then(function (x) { if (x.success === false && x.code === 'stepup_required') return A.stepup().then(function (ok) { return ok ? A.api(path, Object.assign({}, o, { _opened: true })) : r }); return A.api(path, Object.assign({}, o, { _opened: true })) })
    return r
  })
}
A.call = function (path, o, okMsg) { return A.api(path, o).then(function (r) { if (r.success === false) { if (r.code !== 'abort') A.toast(A.errText(r), true) } else if (okMsg) A.toast(okMsg); return r }) }
A.stepup = function () {
  return new Promise(function (res) {
    var pw = A.el('input', { type: 'password', placeholder: 'كلمة المرور', autocomplete: 'current-password' }), code = A.el('input', { placeholder: 'رمز 2FA (إن وُجد)', inputmode: 'numeric', autocomplete: 'one-time-code' })
    var msg = A.el('div', { class: 'muted', text: 'عملية حساسة: أكّد هويتك (صالح 5 دقائق).' }), done = false
    var fin = function (v) { if (done) return; done = true; A.closeModal(); res(v) }
    var go = function () { A.raw('stepup', { body: { password: pw.value, code: code.value || undefined } }).then(function (r) { if (r.success !== false) { if (A.me) A.me.stepup = Date.now() + 300000; fin(true) } else if (r.code === 'need_code') { msg.textContent = 'أدخل رمز 2FA'; code.focus() } else msg.textContent = A.errText(r) }) }
    var wa = A.el('button', { class: 'btn sm', text: 'إرسال رمز واتساب', onclick: function () { A.raw('stepup', { body: { request: true } }).then(function (r) { msg.textContent = r.success === false ? A.errText(r) : 'أُرسل الرمز إلى واتساب'; }) } })
    var b = A.el('div', { class: 'form' }, msg, pw, A.el('div', { style: 'height:6px' }), code, A.el('div', { class: 'row', style: 'margin-top:12px' }, A.el('button', { class: 'btn pri', text: 'تأكيد', onclick: go }), wa, A.el('button', { class: 'btn', text: 'إلغاء', onclick: function () { fin(false) } })))
    b.addEventListener('keydown', function (e) { if (e.key === 'Enter') go() })
    A.modal('تأكيد الهوية', b, { sticky: true, onclose: function () { fin(false) } }); pw.focus()
  })
}
// ── UI builders ──
A.btn = function (text, fn, cls) { return A.el('button', { class: 'btn ' + (cls || ''), text: text, onclick: function (e) { var b = e.currentTarget; if (b.disabled) return; b.disabled = true; Promise.resolve(fn(e)).then(function () { b.disabled = false }, function () { b.disabled = false }) } }) }
A.table = function (cols, rows, onclick) {
  var t = A.el('table'), h = A.el('tr'); cols.forEach(function (c) { h.appendChild(A.el('th', { text: c.h })) }); t.appendChild(A.el('thead', null, h))
  var b = A.el('tbody'); rows.forEach(function (r) { var tr = A.el('tr', { class: onclick ? 'click' : '', onclick: onclick ? function () { onclick(r) } : null }); cols.forEach(function (c) { var v = c.f ? c.f(r) : r[c.k]; tr.appendChild(A.el('td', null, v == null ? '—' : v)) }); b.appendChild(tr) })
  if (!rows.length) b.appendChild(A.el('tr', null, A.el('td', { colspan: cols.length, class: 'muted', text: 'لا توجد بيانات' })))
  t.appendChild(b); return A.el('div', { class: 'tw' }, t)
}
A.tag = function (t, c) { return A.el('span', { class: 'tag ' + (c || ''), text: t }) }
A.stat = function (v, l) { return A.el('div', { class: 'stat' }, A.el('b', { text: String(v) }), A.el('span', { text: l })) }
A.tabs = function (items, cur, on) { var w = A.el('div', { class: 'tabs' }); items.forEach(function (it) { w.appendChild(A.el('button', { class: it[0] === cur ? 'on' : '', text: it[1], onclick: function () { on(it[0]) } })) }); return w }
// رسم بياني بسيط (canvas) — أعمدة أو خط
A.chart = function (labels, series, opt) {
  opt = opt || {}; var cv = A.el('canvas', { class: 'ch' }); var cs = getComputedStyle(document.documentElement)
  setTimeout(function () {
    var W = cv.clientWidth || 400, H = cv.clientHeight || 180, dpr = devicePixelRatio || 1; cv.width = W * dpr; cv.height = H * dpr
    var g = cv.getContext('2d'); g.scale(dpr, dpr); var max = 1; series.forEach(function (s) { s.data.forEach(function (v) { if (v > max) max = v }) })
    var pad = 24, cols = ['#25d366', '#53bdeb', '#e8a200', '#d93025']; g.font = '11px system-ui'; g.fillStyle = cs.getPropertyValue('--tx2'); g.strokeStyle = cs.getPropertyValue('--line')
    for (var i = 0; i <= 3; i++) { var y = pad + (H - pad * 2) * i / 3; g.beginPath(); g.moveTo(pad + 20, y); g.lineTo(W - 6, y); g.stroke(); g.fillText(Math.round(max * (3 - i) / 3), 0, y + 4) }
    var n = labels.length, bw = (W - pad - 26) / Math.max(n, 1)
    series.forEach(function (s, si) { g.strokeStyle = g.fillStyle = cols[si % 4]
      if (opt.bar) s.data.forEach(function (v, i) { var h = (H - pad * 2) * v / max; g.fillRect(pad + 20 + i * bw + bw * .15 + si * bw * .7 / series.length, H - pad - h, bw * .7 / series.length, h) })
      else { g.beginPath(); s.data.forEach(function (v, i) { var x = pad + 20 + i * bw + bw / 2, y = H - pad - (H - pad * 2) * v / max; i ? g.lineTo(x, y) : g.moveTo(x, y) }); g.lineWidth = 2; g.stroke() } })
    g.fillStyle = cs.getPropertyValue('--tx2'); var step = Math.ceil(n / 8); labels.forEach(function (l, i) { if (i % step === 0) g.fillText(String(l).slice(-5), pad + 20 + i * bw, H - 6) })
  }, 30); return cv
}
// ── download chunked ──
A.download = function (staged) {
  var parts = [], i = 0, name = staged.name
  var next = function () { return A.api('dl', { query: { id: staged.id, part: i } }).then(function (r) { if (r.success === false) { A.toast(A.errText(r), true); return } var bin = atob(r.data), u = new Uint8Array(bin.length); for (var k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); parts.push(u); if (++i < r.parts) return next(); var blob = new Blob(parts, { type: staged.mime || 'application/octet-stream' }), a = A.el('a', { href: URL.createObjectURL(blob), download: name }); document.body.appendChild(a); a.click(); a.remove() }) }
  return next()
}
// ── upload chunked ──
A.upload = function (file, purpose, onprog) {
  var uid = Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(12)), function (b) { return ('0' + b.toString(16)).slice(-2) }).join('')
  var size = ((A.me && A.me.chunk) || 24 * 1024), n = Math.max(1, Math.ceil(file.size / size)), i = 0
  var step = function () { return file.slice(i * size, (i + 1) * size).arrayBuffer().then(function (ab) { var u = new Uint8Array(ab), s = ''; for (var k = 0; k < u.length; k += 8192) s += String.fromCharCode.apply(null, u.subarray(k, k + 8192)); return A.api('upload', { body: { uid: uid, i: i, n: n, d: btoa(s), purpose: purpose || '' } }) }).then(function (r) { if (r.success === false) throw r; onprog && onprog((i + 1) / n); if (++i < n) return step(); return uid }) }
  return step().catch(function (r) { A.toast(A.errText(r), true); return null })
}
// ── router ──
A.go = function (h) { location.hash = h }
A.palette = function () {
  var items = []; A.nav.forEach(function (n) { items.push({ t: n.t, h: n.h }) })
  var inp = A.el('input', { placeholder: 'اذهب إلى… (Ctrl+K)' }), list = A.el('div'), sel = 0, cur = []
  var draw = function () { A.clear(list); var q = inp.value.trim().toLowerCase(); cur = items.filter(function (x) { return !q || A.t(x.t).toLowerCase().indexOf(q) >= 0 || x.t.indexOf(q) >= 0 }).slice(0, 12); sel = Math.min(sel, Math.max(cur.length - 1, 0)); cur.forEach(function (x, i) { list.appendChild(A.el('div', { class: 'it' + (i === sel ? ' on' : ''), text: A.t(x.t), onclick: function () { A.closeModal(); A.go(x.h) } })) }) }
  inp.addEventListener('input', draw); inp.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, cur.length - 1); draw(); e.preventDefault() } else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); draw(); e.preventDefault() } else if (e.key === 'Enter' && cur[sel]) { A.closeModal(); A.go(cur[sel].h) } else if (e.key === 'Escape') A.closeModal() })
  var m = A.$('#modal'); A.clear(m); var d = A.el('div', { class: 'dlg pal', onclick: function (e) { e.stopPropagation() } }, inp, list); m.appendChild(d); m.onclick = A.closeModal; draw(); inp.focus()
}
})()
