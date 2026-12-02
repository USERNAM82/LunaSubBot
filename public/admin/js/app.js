(function () {
'use strict'
var A = window.A, el = A.el
A.nav = [
  { h: '#/', t: 'الرئيسية', i: 'home', p: 'dash:read' }, { h: '#/bots', t: 'البوتات', i: 'bot', p: 'bots:read' }, { h: '#/chat/main', t: 'المحادثات', i: 'chat', p: 'chats:read' },
  { h: '#/files', t: 'الملفات', i: 'file', p: 'files:read' }, { h: '#/plugins', t: 'الإضافات', i: 'plug', p: 'plugins:read' }, { h: '#/site', t: 'الموقع', i: 'globe', p: 'site:read' },
  { h: '#/stats', t: 'الإحصاءات', i: 'chart', p: 'stats:read' }, { h: '#/logs', t: 'السجلات', i: 'log', p: 'logs:read' }, { h: '#/audit', t: 'التدقيق', i: 'shield', p: 'audit:read' },
  { h: '#/backups', t: 'النسخ الاحتياطي', i: 'box', p: 'backup:read' }, { h: '#/cron', t: 'المهام', i: 'clock', p: 'cron:read' }, { h: '#/alerts', t: 'التنبيهات', i: 'bell', p: 'alerts:read' },
  { h: '#/bans', t: 'الحظر', i: 'ban', p: 'bans:read' }, { h: '#/tickets', t: 'التذاكر', i: 'ticket', p: 'tickets:read' }, { h: '#/broadcast', t: 'البث', i: 'mega', p: 'broadcast:write' },
  { h: '#/db', t: 'قاعدة البيانات', i: 'db', p: 'db:read' }, { h: '#/users', t: 'المستخدمون', i: 'users', p: 'dash:read' }, { h: '#/system', t: 'النظام', i: 'cog', p: 'system:control' }
]
var app = A.$('#app'), ctx = null, content = null
A.nav = A.nav.slice(); var allNav = A.nav
function boot() {
  A.raw('state').then(function (s) {
    if (s.success === false && s.code !== 'bad_response') { return screen(el('div', { class: 'login' }, A.card('', 'تعذّر الاتصال بالخادم: ' + A.errText(s)), A.btn('إعادة', boot))) }
    A.raw('me').then(function (m) { if (m.success !== false && m.user) { A.me = m; return shell() } s.needsSetup ? setup() : login() })
  })
}
function screen(n) { A.clear(app); app.appendChild(n) }
function field(l, t, ph, ac) { var i = el('input', { type: t || 'text', placeholder: ph || '', autocomplete: ac || 'off', style: 'width:100%' }); return { i: i, row: [el('label', { text: l }), i] } }
function lgHead(sub) { return el('div', { class: 'lg-head' }, el('div', { class: 'lg-moon' }), el('div', { class: 'lg-brand', text: 'LUNA' }), el('div', { class: 'lg-sub', text: sub })) }
function login() {
  var u = field('اسم المستخدم', 'text', '', 'username'), p = field('كلمة المرور', 'password', '', 'current-password'), msg = el('div', { class: 'muted', style: 'min-height:20px' })
  var go = function () { msg.textContent = ''; return A.raw('login', { body: { username: u.i.value, password: p.i.value } }).then(function (r) { if (r.success === false) { msg.textContent = A.errText(r) + (r.retry ? ' (' + r.retry + 'ث)' : ''); return } if (r.step === '2fa' || r.challenge) return twofa(r); fin() }) }
  var card = el('div', { class: 'card form' }, el('h2', { text: 'تسجيل الدخول' }), u.row, p.row, msg, el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('دخول', go, 'pri')))
  card.addEventListener('keydown', function (e) { if (e.key === 'Enter') go() }); screen(el('div', { class: 'login' }, lgHead('لوحة التحكم'), card)); u.i.focus()
}
function twofa(r) {
  var c = field(r.method === 'totp' ? 'رمز تطبيق المصادقة' : 'رمز واتساب (6 أرقام)', 'text', '', 'one-time-code'), msg = el('div', { class: 'muted' })
  c.i.inputMode = 'numeric'
  var go = function () { return A.raw('login/verify', { body: { challenge: r.challenge, code: c.i.value.trim() } }).then(function (x) { if (x.success === false) { msg.textContent = A.errText(x); if (x.code === 'bad_challenge' || x.code === 'expired') login(); return } fin() }) }
  var card = el('div', { class: 'card form' }, el('h3', { text: 'التحقق بخطوتين' }), c.row, msg, el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('تأكيد', go, 'pri'), A.btn('رجوع', login)))
  card.addEventListener('keydown', function (e) { if (e.key === 'Enter') go() }); screen(el('div', { class: 'login' }, lgHead('التحقق بخطوتين'), card)); c.i.focus()
}
function setup() {
  var code = field('رمز الإعداد (واتساب المطوّر)', 'text'), u = field('اسم المالك'), p = field('كلمة المرور (12+ حرفاً، 3 أنواع)', 'password', '', 'new-password'), msg = el('div', { class: 'muted' })
  var req = A.btn('إرسال الرمز إلى واتساب المطوّر', function () { return A.raw('setup/request', { body: {} }).then(function (r) { msg.textContent = r.success === false ? A.errText(r) : 'أُرسل الرمز (صالح لدقائق)' }) })
  var go = function () { return A.raw('setup/finish', { body: { code: code.i.value.trim(), username: u.i.value, password: p.i.value } }).then(function (r) { if (r.success === false) { msg.textContent = A.errText(r); return } login() }) }
  screen(el('div', { class: 'login' }, lgHead('إعداد أول حساب'), el('div', { class: 'card form' }, el('h3', { text: 'إعداد أول حساب (مالك)' }), req, code.row, u.row, p.row, msg, el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('إنشاء', go, 'pri')))))
}
function fin() { A.raw('me').then(function (m) { if (m.success === false) return login(); A.me = m; shell() }) }
A.onLogout = function () { login() }
function shell() {
  var nav = el('div', { class: 'nav' }), side = el('div', { class: 'side' }, el('div', { class: 'brand' }, el('i', { text: 'L' }), el('span', { text: 'LUNA' })), nav), banner = el('div')
  var items = allNav.filter(function (n) { return A.can(n.p) }); A.nav = items
  items.forEach(function (n) { var a = el('a', { href: n.h, 'data-h': n.h }, A.icon(n.i), el('span', { text: A.t(n.t) })); a.addEventListener('click', function () { side.classList.remove('open') }); nav.appendChild(a) })
  var top = el('div', { class: 'top' }, el('button', { class: 'btn menu-btn', onclick: function () { side.classList.toggle('open') } }, A.icon('menu')), el('span', { class: 'muted', text: A.me.user + ' · ' + A.me.role }), el('span', { class: 'sp' }),
    el('button', { class: 'btn', title: 'Ctrl+K', onclick: A.palette }, A.icon('search')),
    el('button', { class: 'btn', onclick: function () { A.setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark') } }, A.icon('moon')),
    el('button', { class: 'btn', text: A.lang === 'en' ? 'عربي' : 'EN', onclick: function () { A.setLang(A.lang === 'en' ? 'ar' : 'en'); shell(); route() } }),
    A.btn(A.t('خروج'), function () { return A.raw('logout', { body: {} }).then(function () { A.me = null; login() }) }))
  content = el('div', { class: 'content' }); var main = el('div', { class: 'main' }, top, banner, content)
  A.clear(app); app.appendChild(el('div', { class: 'shell' }, side, main))
  var drawBanner = function () { A.clear(banner); if (A.me && A.me.readonly) banner.appendChild(el('div', { class: 'banner ro', text: 'وضع القراءة فقط مفعّل — التعديلات معطّلة' })) }
  drawBanner(); var iv = setInterval(function () { if (!A.me) return clearInterval(iv); A.api('me').then(function (m) { if (m.success !== false && A.me) { A.me.readonly = m.readonly; A.me.pendingRestart = m.pendingRestart; if (m.stepup != null) A.me.stepup = m.stepup; drawBanner() } }) }, 60000)
  route()
}
function route() {
  if (!A.me || !content) return
  if (ctx) { ctx.dead = true; ctx.cleanup.forEach(function (f) { try { f() } catch (e) {} }) }
  ctx = { dead: false, cleanup: [] }; A.clear(content)
  var h = location.hash || '#/', parts = h.replace(/^#\/?/, '').split('/'), name = parts[0] || 'dashboard', arg = parts[1]
  Array.prototype.forEach.call(document.querySelectorAll('.nav a'), function (a) { var k = a.getAttribute('data-h').replace(/^#\//, '').split('/')[0] || 'dashboard'; a.classList.toggle('on', k === name || (k === 'bots' && name === 'bot')) })
  var v = A.views[name]; if (!v) return content.appendChild(A.card('', 'الصفحة غير موجودة'))
  try { v(content, ctx, arg) } catch (e) { content.appendChild(A.card('', 'خطأ في العرض: ' + e.message)) }
}
window.addEventListener('hashchange', route)
document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && A.me) { e.preventDefault(); A.palette() } else if (e.key === 'Escape') A.closeModal() })
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/admin/sw.js', { scope: '/admin/' }).catch(function () {})
boot()
})()
