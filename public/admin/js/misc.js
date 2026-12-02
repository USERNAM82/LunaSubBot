(function () {
'use strict'
var A = window.A, el = A.el, V = A.views
// ── site settings ──
V.site = function (root, ctx) {
  root.appendChild(A.head('إعدادات الموقع')); var box = el('div'); root.appendChild(box)
  A.api('site').then(function (r) {
    if (r.success === false) return box.appendChild(A.card('', A.errText(r))); var s = r.site, ro = !A.can('site:write'), F = {}
    var inp = function (k, v, ph) { var i = el('input', { value: v || '', placeholder: ph || '', style: 'width:100%', readonly: ro ? true : null }); F[k] = i; return i }
    var T = s.texts || {}, lab = function (t) { return el('label', { text: t }) }
    var an = el('input', { type: 'checkbox', checked: s.announcement && s.announcement.on ? true : null }), at = el('select', null, ['info', 'warn', 'danger', 'ok'].map(function (x) { return el('option', { value: x, text: x }) })); at.value = (s.announcement || {}).type || 'info'
    var cm = el('select', null, ['all', 'allow', 'deny'].map(function (x) { return el('option', { value: x, text: x }) })); cm.value = (s.countries || {}).mode || 'all'
    var dp = el('input', { type: 'checkbox', checked: s.defaultPrivate ? true : null }), faq = el('textarea', { value: (s.faq || []).map(function (f) { return f.q + ' || ' + f.a }).join('\n'), placeholder: 'سؤال || جواب (سطر لكل سؤال)', style: 'min-height:120px' })
    box.appendChild(A.card('الإعلان', el('div', { class: 'form' }, el('label', null, an, ' تفعيل شريط الإعلان'), inp('an_text', (s.announcement || {}).text, 'نص الإعلان'), at)))
    box.appendChild(A.card('نصوص', el('div', { class: 'form' }, lab('وسم الواجهة'), inp('tag', T.tag), lab('عنوان النموذج'), inp('formTitle', T.formTitle), lab('وصف النموذج'), inp('formSub', T.formSub), lab('زر البدء'), inp('goBtn', T.goBtn), lab('تذييل/تعليق'), inp('cap', T.cap))))
    box.appendChild(A.card('روابط المطور', el('div', { class: 'form' }, lab('واتساب (https://…)'), inp('wa', (s.links || {}).whatsapp), lab('تيليجرام'), inp('tg', (s.links || {}).telegram))))
    box.appendChild(A.card('الدول', el('div', { class: 'form' }, cm, lab('رموز الدول (مثل MA,DZ)'), inp('cl', ((s.countries || {}).list || []).join(',')))))
    box.appendChild(A.card('الهوية والخيارات', el('div', { class: 'form' }, lab('اسم العلامة'), inp('bn', (s.brand || {}).name), lab('اللون (#RRGGBB)'), inp('ba', (s.brand || {}).accent), el('label', null, dp, ' التنصيب خاص افتراضياً'))))
    box.appendChild(A.card('الأسئلة الشائعة', faq))
    if (!ro) box.appendChild(el('div', { class: 'row' }, A.btn('حفظ', function () {
      var v = function (k) { return F[k].value.trim() }
      return A.call('site', { body: { site: { announcement: { on: an.checked, text: v('an_text'), type: at.value }, texts: { tag: v('tag'), formTitle: v('formTitle'), formSub: v('formSub'), goBtn: v('goBtn'), cap: v('cap') }, links: { whatsapp: v('wa'), telegram: v('tg') }, countries: { mode: cm.value, list: v('cl').toUpperCase().split(/[,\s]+/).filter(Boolean) }, brand: { name: v('bn'), logo: (s.brand || {}).logo || '', accent: v('ba') }, defaultPrivate: dp.checked, faq: faq.value.split('\n').map(function (l) { var p = l.split('||'); return { q: (p[0] || '').trim(), a: (p[1] || '').trim() } }).filter(function (f) { return f.q && f.a }) } } }, 'حُفظ — يظهر في الموقع فوراً')
    }, 'pri')))
    if (A.can('site:write')) box.appendChild(A.card('ملفات الموقع (GitHub)', el('div', null, el('div', { class: 'muted', text: 'تحرير ملفات public/ عبر GitHub (يتطلب GITHUB_TOKEN و GITHUB_REPO في Vercel) — كل حفظ ينشئ commit ويعيد نشر الموقع.' }), A.btn('فتح المحرر', siteFiles))))
  })
  function siteFiles() {
    A.api('site-files/tree').then(function (r) {
      if (r.success === false) return A.toast(A.errText(r), true)
      var area = el('textarea', { style: 'min-height:320px;font-family:monospace;direction:ltr' }), cur = null, sel = el('select', { style: 'width:100%' }, el('option', { value: '', text: '— اختر ملفاً —' }), (r.files || []).map(function (f) { return el('option', { value: f.path, text: f.path }) }))
      sel.onchange = function () { if (!sel.value) return; A.api('site-files/file', { query: { path: sel.value } }).then(function (x) { if (x.success === false) return A.toast(A.errText(x), true); cur = x; area.value = x.content }) }
      A.modal('ملفات الموقع', el('div', null, sel, area, el('div', { class: 'row' }, A.btn('Commit', function () { if (!cur) return; return A.call('site-files/commit', { body: { path: cur.path, content: area.value, sha: cur.sha } }, 'تم الـ commit').then(function (x) { if (x.sha) cur.sha = x.sha }) }, 'pri'))), { wide: true, sticky: true })
    })
  }
}

// ── stats ──
V.stats = function (root, ctx) {
  root.appendChild(A.head('الإحصاءات')); var box = el('div'); root.appendChild(box)
  A.api('stats').then(function (r) {
    if (r.success === false) return box.appendChild(A.card('', A.errText(r))); var pd = r.perDay || [], lb = pd.map(function (d) { return d.day })
    box.appendChild(A.card('الرسائل والأوامر (30 يوم)', A.chart(lb, [{ data: pd.map(function (d) { return d.messages }) }, { data: pd.map(function (d) { return d.errors }) }])))
    box.appendChild(el('div', { class: 'grid' }, A.card('أكثر الأوامر', A.table([{ h: 'الأمر', k: 'name' }, { h: 'عدد', k: 'n' }], r.topCommands || [])), A.card('الدول', A.table([{ h: 'الدولة', f: function (c) { return c.cc || c.country || c.name } }, { h: 'عدد', f: function (c) { return c.n != null ? c.n : c.count } }], r.countries || []))))
    Object.keys(r).forEach(function (k) { var v = r[k]; if (['success', 'perDay', 'topCommands', 'countries'].indexOf(k) >= 0 || v == null) return; if (Array.isArray(v) && v.length && typeof v[0] === 'object') box.appendChild(A.card(k, A.table(Object.keys(v[0]).slice(0, 6).map(function (c) { return { h: c, f: function (x) { return typeof x[c] === 'object' ? JSON.stringify(x[c]) : x[c] } } }), v.slice(0, 50)))); else if (typeof v === 'object' && !Array.isArray(v)) box.appendChild(A.card(k, A.kv(Object.keys(v).reduce(function (o, c) { o[c] = typeof v[c] === 'object' ? JSON.stringify(v[c]) : v[c]; return o }, {})))) })
  })
}

// ── logs ──
V.logs = function (root, ctx) {
  var pre = el('pre', { class: 'log' }), lvl = el('select', null, ['', 'error', 'warn', 'info'].map(function (x) { return el('option', { value: x, text: x || 'كل المستويات' }) })), q = el('input', { placeholder: 'تصفية' }), auto = el('input', { type: 'checkbox', checked: true }), after = 0
  root.appendChild(A.head('السجلات')); root.appendChild(el('div', { class: 'row' }, lvl, q, el('label', null, auto, ' تحديث تلقائي'), A.btn('مسح العرض', function () { pre.textContent = ''; after = 0 })))
  root.appendChild(pre)
  function load(reset) { if (reset) { pre.textContent = ''; after = 0 } return A.api('logs', { query: { after: after, level: lvl.value, q: q.value, limit: 300 } }).then(function (r) { if (r.success === false || ctx.dead) return; var ls = r.lines || r.entries || []; if (ls.length) { var stick = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 40; pre.textContent += ls.map(function (l) { return typeof l === 'string' ? l : (A.time(l.t) + ' [' + (l.l || l.level || '') + '] ' + (l.m || l.msg || '')) }).join('\n') + '\n'; after = (ls[ls.length - 1].id) || r.cursor || after; if (r.cursor) after = r.cursor; if (stick) pre.scrollTop = pre.scrollHeight } }) }
  lvl.onchange = q.onchange = function () { load(true) }
  load(); var iv = setInterval(function () { if (ctx.dead) clearInterval(iv); else if (auto.checked) load() }, 3000); ctx.cleanup.push(function () { clearInterval(iv) })
}

// ── audit ──
V.audit = function (root, ctx) {
  var box = el('div'), u = el('input', { placeholder: 'مستخدم' }), e = el('input', { placeholder: 'حدث' })
  root.appendChild(A.head('سجل التدقيق')); root.appendChild(el('div', { class: 'row' }, u, e, A.btn('بحث', load))); root.appendChild(box)
  function load() { A.api('audit', { query: { limit: 300, user: u.value, ev: e.value } }).then(function (r) { A.clear(box); box.appendChild(A.table([{ h: 'الوقت', f: function (x) { return A.time(x.t) } }, { h: 'المستخدم', f: function (x) { return x.user } }, { h: 'الحدث', f: function (x) { return A.tag(x.ev, x.ok === false ? 'bad' : '') } }, { h: 'الهدف', f: function (x) { return x.target } }, { h: 'تفاصيل', f: function (x) { return String(x.note || (x.after != null ? JSON.stringify(x.after) : '')).slice(0, 120) } }, { h: 'IP', f: function (x) { return el('span', { class: 'mono', text: x.ip || '' }) } }], r.entries || [])) }) }
  load()
}

// ── backups ──
V.backups = function (root, ctx) {
  var box = el('div'); root.appendChild(A.head('النسخ الاحتياطي', A.can('backup:write') ? el('span', null, A.btn('نسخة جديدة', function () { return A.call('backup/create', { body: {} }, 'تم').then(load) }, 'pri'), ' ', A.btn('نسخة مع الاعتماد', function () { return A.confirm('النسخة ستحتوي بيانات اعتماد حساسة. متابعة؟', true).then(function (ok) { if (ok) return A.call('backup/create', { body: { creds: true } }, 'تم').then(load) }) }, 'dan')) : null)); root.appendChild(box)
  function load() { A.api('backups').then(function (r) { A.clear(box); box.appendChild(A.table([{ h: 'الاسم', f: function (b) { return el('span', { class: 'mono', text: b.name }) } }, { h: 'الحجم', f: function (b) { return A.bytes(b.size) } }, { h: 'الوقت', f: function (b) { return A.time(b.t) } }, { h: '', f: function (b) { return el('span', null, A.btn('تنزيل', function () { return A.call('backup/download', { query: { name: b.name } }).then(function (x) { if (x.staged) A.download(x.staged) }) }, 'sm'), ' ', A.btn('محتوى/استرجاع', function () { return entries(b) }, 'sm'), ' ', A.can('backup:write') ? A.btn('حذف', function () { return A.confirm('حذف؟', true).then(function (ok) { if (ok) return A.call('backup/delete', { body: { name: b.name } }).then(load) }) }, 'sm dan') : null) } }], r.backups || [])) }) }
  function entries(b) { A.api('backup/entries', { query: { name: b.name } }).then(function (r) { var sel = {}; var t = A.table([{ h: '', f: function (x) { return el('input', { type: 'checkbox', onchange: function (e) { if (e.target.checked) sel[x.name] = 1; else delete sel[x.name] } }) } }, { h: 'الملف', f: function (x) { return el('span', { class: 'mono', text: x.name }) } }, { h: 'الحجم', f: function (x) { return A.bytes(x.size) } }], r.entries || []); A.modal(b.name, el('div', null, t, A.can('backup:write') ? el('div', { class: 'row' }, A.btn('استرجاع المحدد', function () { var n = Object.keys(sel); if (!n.length) return A.toast('حدد ملفات', true); return A.confirm('استرجاع ' + n.length + ' ملف؟ الشيفرة تُفحص وتُطبَّق بأمان.', true).then(function (ok) { if (ok) return A.call('backup/restore', { body: { name: b.name, names: n } }, 'تم') }) }, 'dan')) : null), { wide: true }) }) }
  load()
}

// ── cron ──
V.cron = function (root, ctx) {
  var box = el('div'); root.appendChild(A.head('المهام المجدولة', A.can('cron:write') ? A.btn('+ مهمة', edit, 'pri') : null)); root.appendChild(box)
  function edit(t) { t = t && t.id ? t : null; var sch = t ? t.schedule : { kind: 'daily', time: '04:00' }
    A.ask(t ? 'تعديل مهمة' : 'مهمة جديدة', [{ k: 'name', label: 'الاسم', value: t ? t.name : '' }, { k: 'type', label: 'النوع', type: 'select', options: ['restart', 'clean_temp', 'broadcast', 'expire_check', 'backup'], value: t ? t.type : 'clean_temp' }, { k: 'kind', label: 'الجدولة', type: 'select', options: ['daily', 'every', 'once'], value: sch.kind }, { k: 'val', label: 'daily: HH:MM — every: دقائق — once: تاريخ YYYY-MM-DD HH:MM', value: sch.kind === 'daily' ? sch.time : sch.kind === 'every' ? sch.minutes : '' }]).then(function (v) { if (!v) return
      var s = v.kind === 'daily' ? { kind: 'daily', time: v.val } : v.kind === 'every' ? { kind: 'every', minutes: +v.val } : { kind: 'once', at: new Date(v.val.replace(' ', 'T')).getTime() }
      A.call('cron', { body: { action: 'save', task: { id: t && t.id, name: v.name, type: v.type, schedule: s, enabled: true, payload: v.type === 'broadcast' ? { title: v.name, body: '' } : undefined } } }, 'تم').then(load) }) }
  function load() { A.api('cron').then(function (r) { A.clear(box); box.appendChild(A.table([{ h: 'الاسم', k: 'name' }, { h: 'النوع', k: 'type' }, { h: 'الجدولة', f: function (t) { return JSON.stringify(t.schedule) } }, { h: 'آخر تشغيل', f: function (t) { return t.lastRun ? A.time(t.lastRun) + ' ' + (t.lastResult || '') : '—' } }, { h: '', f: function (t) { return !A.can('cron:write') ? null : el('span', null, A.btn(t.enabled ? 'إيقاف' : 'تفعيل', function () { return A.call('cron', { body: { action: 'save', task: Object.assign({}, t, { enabled: !t.enabled }) } }).then(load) }, 'sm'), ' ', A.btn('تعديل', function () { edit(t) }, 'sm'), ' ', A.btn('حذف', function () { return A.confirm('حذف؟', true).then(function (ok) { if (ok) return A.call('cron', { body: { action: 'delete', id: t.id } }).then(load) }) }, 'sm dan')) } }], r.tasks || [])) }) }
  load()
}

// ── alerts ──
V.alerts = function (root, ctx) {
  root.appendChild(A.head('التنبيهات')); var box = el('div'); root.appendChild(box)
  A.api('alerts').then(function (r) { var c = r.alerts || {}, F = {}, num = function (k, l) { F[k] = el('input', { type: 'number', value: c[k] != null ? c[k] : '' }); return [el('label', { text: l }), F[k]] }
    var en = el('input', { type: 'checkbox', checked: c.enabled ? true : null }), wa = el('input', { type: 'checkbox', checked: c.whatsapp ? true : null }), wh = el('input', { value: c.webhook || '', placeholder: 'https:// webhook', style: 'width:100%' })
    box.appendChild(A.card('', el('div', { class: 'form' }, el('label', null, en, ' تفعيل التنبيهات'), el('label', null, wa, ' إشعار واتساب للمالك'), num('memPct', 'ذاكرة % أعلى من'), num('capacityPct', 'سعة % أعلى من'), num('relayDownSec', 'انقطاع الوسيط (ثوانٍ)'), el('label', { text: 'Webhook' }), wh, A.can('alerts:write') ? el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('حفظ', function () { return A.call('alerts', { body: { enabled: en.checked, whatsapp: wa.checked, webhook: wh.value, memPct: +F.memPct.value || 0, capacityPct: +F.capacityPct.value || 0, relayDownSec: +F.relayDownSec.value || 0 } }, 'تم') }, 'pri')) : null))) })
}

// ── users / security ──
V.users = function (root, ctx) {
  var box = el('div'); root.appendChild(A.head('المستخدمون والأمان')); root.appendChild(box)
  function load() { A.clear(box)
    box.appendChild(A.card('حسابي (' + A.me.user + ' — ' + A.me.role + ')', el('div', { class: 'row' }, A.btn('تغيير كلمة المرور', function () { return A.ask('تغيير كلمة المرور', [{ k: 'o', label: 'الحالية', type: 'password' }, { k: 'n', label: 'الجديدة (12+ حرفاً، 3 أنواع)', type: 'password' }]).then(function (v) { if (v) return A.call('password', { body: { old: v.o, new: v.n } }, 'تم') }) }), A.me.totp ? A.btn('تعطيل TOTP', function () { return A.ask('تعطيل TOTP', [{ k: 'p', label: 'كلمة المرور', type: 'password' }]).then(function (v) { if (v) return A.call('totp', { body: { action: 'disable', password: v.p } }, 'تم').then(function () { A.me.totp = false; load() }) }) }, 'dan') : A.btn('تفعيل TOTP', totpSetup))))
    A.api('sessions').then(function (r) { box.appendChild(A.card('الجلسات', el('div', null, A.table([{ h: 'المستخدم', k: 'user' }, { h: 'الجهاز', f: function (s) { return s.ua || s.device || '' } }, { h: 'IP', f: function (s) { return el('span', { class: 'mono', text: s.ip || '' }) } }, { h: 'آخر نشاط', f: function (s) { return A.time(s.last || s.seen) } }, { h: '', f: function (s) { return s.current ? A.tag('هذه', 'ok') : A.btn('إنهاء', function () { return A.call('sessions/revoke', { body: { id: s.id } }).then(load) }, 'sm dan') } }], r.sessions || []), A.btn('إنهاء كل الجلسات الأخرى', function () { return A.call('sessions/revoke', { body: { all: true } }, 'تم').then(load) }, 'dan')))) })
    if (A.can('admins:read')) A.api('users').then(function (r) { box.appendChild(A.card('الحسابات', el('div', null, A.table([{ h: 'الاسم', k: 'name' }, { h: 'الدور', k: 'role' }, { h: 'هاتف', k: 'phone' }, { h: 'TOTP', f: function (u) { return u.totp ? '✓' : '—' } }, { h: 'الحالة', f: function (u) { return u.disabled ? A.tag('معطّل', 'bad') : A.tag('فعّال', 'ok') } }, { h: '', f: function (u) { return !A.can('admins:write') ? null : el('span', null, A.btn('الدور', function () { return A.ask('دور ' + u.name, [{ k: 'r', type: 'select', options: ['owner', 'admin', 'support', 'viewer'], value: u.role }]).then(function (v) { if (v) return A.call('users', { body: { action: 'update', username: u.name, role: v.r } }, 'تم').then(load) }) }, 'sm'), ' ', A.btn(u.disabled ? 'تفعيل' : 'تعطيل', function () { return A.call('users', { body: { action: 'update', username: u.name, disabled: !u.disabled } }).then(load) }, 'sm'), ' ', A.btn('كلمة مرور جديدة', function () { return A.confirm('إعادة تعيين كلمة مرور ' + u.name + '؟', true).then(function (ok) { if (ok) return A.call('users', { body: { action: 'reset', username: u.name } }).then(function (x) { if (x.password) A.modal('كلمة المرور المؤقتة', el('div', { class: 'mono', text: x.password })) }) }) }, 'sm'), ' ', A.btn('حذف', function () { return A.confirm('حذف ' + u.name + '؟', true).then(function (ok) { if (ok) return A.call('users', { body: { action: 'remove', username: u.name } }).then(load) }) }, 'sm dan')) } }], r.users || []), A.can('admins:write') ? A.btn('+ حساب', function () { return A.ask('حساب جديد', [{ k: 'u', label: 'الاسم' }, { k: 'r', label: 'الدور', type: 'select', options: ['admin', 'support', 'viewer', 'owner'] }, { k: 'p', label: 'كلمة المرور', type: 'password' }, { k: 'ph', label: 'رقم واتساب لرمز 2FA' }]).then(function (v) { if (v) return A.call('users', { body: { action: 'create', username: v.u, role: v.r, password: v.p, phone: v.ph || undefined } }, 'تم').then(load) }) }, 'pri') : null))) })
  }
  function totpSetup() { A.call('totp', { body: { action: 'begin' } }).then(function (r) { if (!r.secret) return; var c = el('input', { placeholder: 'الرمز من التطبيق', inputmode: 'numeric' }); A.modal('تفعيل TOTP', el('div', { class: 'form' }, el('div', { text: 'أضف هذا المفتاح في تطبيق المصادقة (Google Authenticator/Aegis):' }), el('div', { class: 'mono', style: 'word-break:break-all;margin:8px 0', text: r.secret }), c, el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('تفعيل', function () { return A.call('totp', { body: { action: 'enable', code: c.value } }, 'تم').then(function (x) { if (x.success !== false) { A.me.totp = true; A.closeModal(); load() } }) }, 'pri')))) }) }
  load()
}

// ── db (users/groups) ──
V.db = function (root, ctx) {
  var tab = 'users', box = el('div'), q = el('input', { placeholder: 'بحث', onkeydown: function (e) { if (e.key === 'Enter') load() } })
  root.appendChild(A.head('قاعدة البيانات')); root.appendChild(A.tabs([['users', 'المستخدمون'], ['groups', 'المجموعات']], 'users', function (t) { tab = t; q.value = ''; load() })); root.appendChild(el('div', { class: 'row' }, q, A.btn('بحث', load))); root.appendChild(box)
  function load() { A.api('db/' + tab, { query: { q: q.value, limit: 60 } }).then(function (r) { A.clear(box); if (r.success === false) return box.appendChild(A.card('', A.errText(r)))
    if (tab === 'users') box.appendChild(A.table([{ h: 'JID', f: function (u) { return el('span', { class: 'mono', text: u.jid.split('@')[0] } ) } }, { h: 'الاسم', k: 'name' }, { h: 'مستوى', k: 'level' }, { h: 'رصيد', k: 'money' }, { h: 'بريميوم', f: function (u) { return u.premium ? A.tag('✓', 'ok') : '' } }, { h: 'محظور', f: function (u) { return u.banned ? A.tag('محظور', 'bad') : '' } }, { h: '', f: function (u) { return !A.can('db:write') ? null : el('span', null, A.btn(u.banned ? 'رفع الحظر' : 'حظر', function () { return A.call('db/user', { body: { jid: u.jid, patch: { banned: !u.banned } } }).then(load) }, 'sm'), ' ', A.btn(u.premium ? 'إلغاء بريميوم' : 'بريميوم', function () { return A.call('db/user', { body: { jid: u.jid, patch: { premium: !u.premium } } }).then(load) }, 'sm')) } }], r.rows || []))
    else box.appendChild(A.table([{ h: 'المجموعة', f: function (g) { return g.name || g.subject || g.jid } }, { h: 'أعضاء', f: function (g) { return g.size || g.members } }, { h: 'محظورة', f: function (g) { return g.banned ? A.tag('محظورة', 'bad') : '' } }, { h: '', f: function (g) { return !A.can('db:write') ? null : el('span', null, A.btn(g.banned ? 'رفع الحظر' : 'حظر', function () { return A.call('db/group', { body: { jid: g.jid, action: g.banned ? 'unban' : 'ban' } }).then(load) }, 'sm'), ' ', A.btn('مغادرة', function () { return A.confirm('مغادرة المجموعة؟', true).then(function (ok) { if (ok) return A.call('db/group', { body: { jid: g.jid, action: 'leave' } }).then(load) }) }, 'sm dan')) } }], r.rows || r.groups || [])) }) }
  load()
}
})()
