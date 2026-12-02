(function () {
'use strict'
var A = window.A, el = A.el
var V = A.views
function head(t, extra) { return el('div', { class: 'row' }, el('h2', { text: t, style: 'margin:0' }), el('span', { class: 'sp' }), extra) }
function card(t, body) { return el('div', { class: 'card' }, t ? el('h3', { text: t }) : null, body) }
function kv(o) { var t = el('table'); Object.keys(o).forEach(function (k) { t.appendChild(el('tr', null, el('th', { text: k }), el('td', null, o[k] == null ? '—' : o[k]))) }); return t }
function statusTag(s) { return A.tag(s, s === 'connected' ? 'ok' : s === 'loggedout' ? 'bad' : 'warn') }
A.statusTag = statusTag; A.head = head; A.card = card; A.kv = kv

// ── dashboard ──
V.dashboard = function (root, ctx) {
  var box = el('div'); root.appendChild(box)
  var load = function () {
    A.api('overview').then(function (o) {
      if (ctx.dead) return; A.clear(box); if (o.success === false) return box.appendChild(el('div', { class: 'card', text: A.errText(o) }))
      var h = o.health || {}, sv = o.server || {}
      box.appendChild(head('الرئيسية', A.btn('تحديث', load)))
      box.appendChild(el('div', { class: 'grid' },
        A.stat(h.score != null ? h.score + '/100' : '—', 'صحة النظام'), A.stat(o.main && o.main.connected ? 'متصل' : 'غير متصل', 'الرقم الرئيسي'),
        A.stat(o.sessions.live + '/' + o.sessions.total, 'البوتات المتصلة'), A.stat(o.capacity.effective, 'السعة'), A.stat(o.capacity.waiting || 0, 'قائمة الانتظار'),
        A.stat(A.dur(o.main && o.main.uptimeSec), 'مدة التشغيل'), A.stat(o.plugins.loaded, 'إضافات محمّلة'), A.stat(o.relay && o.relay.connected ? (o.relay.rttMs != null ? o.relay.rttMs + 'ms' : 'متصل') : 'منقطع', 'الوسيط (Relay)')))
      if (h.issues && h.issues.length) box.appendChild(card('تنبيهات الصحة', el('ul', null, h.issues.map(function (i) { return el('li', { text: typeof i === 'string' ? i : (i.msg || JSON.stringify(i)) }) }))))
      box.appendChild(card('الخادم', kv({ 'الذاكرة': sv.memPct != null ? sv.memPct + '%' : JSON.stringify(sv.mem || ''), 'المعالج': sv.cpu != null ? String(sv.cpu) : '—', 'Node': sv.node || '—' })))
      box.appendChild(card('إعلام', el('div', { class: 'row' }, o.maintenance && o.maintenance.on ? A.tag('صيانة', 'warn') : A.tag('عادي', 'ok'), o.installOpen ? A.tag('التنصيب مفتوح', 'ok') : A.tag('التنصيب مغلق', 'bad'), o.readonly ? A.tag('قراءة فقط', 'warn') : null, A.pend(o.pendingRestart) ? A.tag('إعادة تشغيل معلّقة', 'warn') : null)))
      box.appendChild(card('آخر الأحداث', A.table([{ h: 'الوقت', f: function (e) { return A.time(e.t || e.ts) } }, { h: 'الحدث', f: function (e) { return e.type || e.ev || e.k || '' } }, { h: 'تفاصيل', f: function (e) { return String(e.msg || e.text || e.detail || '').slice(0, 100) } }], o.events || [])))
    })
  }
  load(); var iv = setInterval(function () { if (ctx.dead) clearInterval(iv); else load() }, 30000); ctx.cleanup.push(function () { clearInterval(iv) })
}

// ── bots list ──
V.bots = function (root, ctx) {
  var st = { q: '', status: 'all', sort: 'lastActivity', dir: 'desc', offset: 0, sel: {} }
  var list = el('div'), q = el('input', { placeholder: 'بحث: رقم/وسم/ملاحظة/دولة', oninput: function () { st.q = q.value; st.offset = 0; clearTimeout(q._t); q._t = setTimeout(load, 300) } })
  var fs = el('select', { onchange: function () { st.status = fs.value; st.offset = 0; load() } }, ['all', 'connected', 'disconnected', 'loggedout', 'expired', 'idle'].map(function (x) { return el('option', { value: x, text: x }) }))
  var so = el('select', { onchange: function () { st.sort = so.value; load() } }, ['lastActivity', 'installedAt', 'today', 'uptimeSec', 'attempts', 'status'].map(function (x) { return el('option', { value: x, text: x }) }))
  root.appendChild(head('البوتات', A.can('bots:write') ? A.btn('+ تنصيب رقم', installDlg, 'pri') : null))
  root.appendChild(el('div', { class: 'row' }, q, fs, so, el('span', { class: 'sp' }), bulkBar()))
  root.appendChild(list)
  function bulkBar() { var w = el('span'); ['reconnect', 'stop', 'start', 'ban'].forEach(function (a) { if (A.can('bots:write')) w.appendChild(A.btn('جماعي: ' + a, function () { return bulk(a) }, 'sm ' + (a === 'ban' ? 'dan' : ''))) }); return w }
  function bulk(a) { var ids = Object.keys(st.sel); if (!ids.length) { A.toast('حدد أرقاماً', true); return Promise.resolve() } return A.confirm(a + ' على ' + ids.length + ' رقم؟', a === 'ban').then(function (ok) { if (!ok) return; return A.call('number/bulk', { body: { ids: ids, action: a } }).then(function (r) { if (r.job) pollJob(r.job.id || r.job) }) }) }
  function pollJob(id) { var tick = function () { A.api('job', { query: { id: id } }).then(function (r) { var j = r.job || {}; A.toast('مهمة: ' + (j.done || 0) + '/' + (j.total || '?') + ' ' + (j.state || '')); if (j.state === 'running' || j.state === 'queued') setTimeout(tick, 2000); else load() }) }; tick() }
  function installDlg() { A.ask('تنصيب رقم', [{ k: 'phone', label: 'الرقم بصيغة دولية', ph: '2126...' }, { k: 'priv', label: 'خاص؟', type: 'select', options: ['نعم', 'لا'] }]).then(function (v) { if (!v) return; A.call('install', { body: { phone: v.phone.replace(/\D/g, ''), private: v.priv === 'نعم' } }).then(function (r) { if (r.success !== false && r.code) A.modal('رمز الربط', el('div', null, el('h1', { class: 'mono', text: r.code }), el('div', { class: 'muted', text: 'أدخله في واتساب → الأجهزة المرتبطة' }))) }) }) }
  function load() {
    A.api('numbers', { query: { q: st.q, status: st.status, sort: st.sort, dir: st.dir, offset: st.offset, limit: 50 } }).then(function (r) {
      if (ctx.dead) return; A.clear(list); if (r.success === false) return list.appendChild(card('', A.errText(r)))
      var s = r.summary || {}; list.appendChild(el('div', { class: 'row muted', text: 'الكل ' + s.all + ' · متصل ' + s.connected + ' · منقطع ' + s.disconnected + ' · خرج ' + s.loggedout }))
      list.appendChild(A.table([
        { h: '', f: function (n) { return el('input', { type: 'checkbox', checked: st.sel[n.id] ? true : null, onclick: function (e) { e.stopPropagation(); if (e.target.checked) st.sel[n.id] = 1; else delete st.sel[n.id] } }) } },
        { h: 'الرقم', f: function (n) { return el('span', null, (n.flag || '') + ' ' + n.phone, n.banned ? A.tag('محظور', 'bad') : null) } }, { h: 'الحالة', f: function (n) { return statusTag(n.status) } },
        { h: 'اليوم', k: 'today' }, { h: 'آخر نشاط', f: function (n) { return A.ago(n.lastActivity) } }, { h: 'التشغيل', f: function (n) { return A.dur(n.uptimeSec) } },
        { h: 'وسوم', f: function (n) { return (n.tags || []).map(function (t) { return A.tag(t) }) } }, { h: 'ينتهي', f: function (n) { return n.expiresAt ? A.time(n.expiresAt) : '—' } }], r.rows, function (n) { A.go('#/bot/' + n.id) }))
      var nav = el('div', { class: 'row' }); if (st.offset > 0) nav.appendChild(A.btn('السابق', function () { st.offset = Math.max(0, st.offset - 50); load() })); if (st.offset + 50 < r.total) nav.appendChild(A.btn('التالي', function () { st.offset += 50; load() })); list.appendChild(nav)
    })
  }
  load()
}

// ── bot detail ──
V.bot = function (root, ctx, id) {
  var tab = 'info', body = el('div'), data
  var draw = function () {
    A.clear(root); root.appendChild(head((id === 'main' ? 'الرقم الرئيسي' : 'رقم ' + (data ? data.phone : '')), el('span', null, A.btn('رجوع', function () { A.go('#/bots') }), ' ', A.btn('محادثات', function () { A.go('#/chat/' + id) }, 'pri'))))
    root.appendChild(A.tabs([['info', 'معلومات'], ['settings', 'الإعدادات'], ['limits', 'الحدود'], ['danger', 'إجراءات']], tab, function (t) { tab = t; draw() })); root.appendChild(body); render()
  }
  var load = function () { A.api('number', { query: { id: id } }).then(function (r) { if (ctx.dead) return; if (r.success === false) { A.clear(root); return root.appendChild(card('', A.errText(r))) } data = r; draw() }) }
  function render() {
    A.clear(body); var d = data, m = d.meta || {}
    if (tab === 'info') {
      body.appendChild(el('div', { class: 'grid' }, A.stat(d.status, 'الحالة'), A.stat(A.dur(d.uptimeSec), 'التشغيل'), A.stat((d.chatCount && d.chatCount.chats != null ? d.chatCount.chats : '—'), 'محادثات'), A.stat(m.viewer ? 'مفعّل' : 'معطّل', 'عارض المحادثات')))
      var det = {}; Object.keys(d).forEach(function (k) { var v = d[k]; if (v !== null && typeof v !== 'object' && ['success', 'id', 'main'].indexOf(k) < 0) det[k] = String(v) }); body.appendChild(card('تفاصيل', kv(det)))
      if (d.today) body.appendChild(card('اليوم', kv(d.today)))
      var note = el('textarea', { value: m.note || '' }), tags = el('input', { value: (m.tags || []).join(','), placeholder: 'وسوم مفصولة بفاصلة' })
      body.appendChild(card('وسوم وملاحظات', el('div', null, tags, note, el('div', { class: 'row' }, A.btn('حفظ', function () { return A.call('number/settings', { body: { id: id, meta: { tags: tags.value.split(',').map(function (x) { return x.trim() }).filter(Boolean), note: note.value } } }, 'تم') }, 'pri')))))
    }
    if (tab === 'settings') {
      var vw = el('input', { type: 'checkbox', checked: m.viewer ? true : null }), rr = el('input', { type: 'checkbox', checked: m.readReceipts ? true : null }), sh = el('input', { type: 'checkbox', checked: m.syncHistory ? true : null })
      var ex = el('input', { type: 'date', value: m.expiresAt ? new Date(m.expiresAt).toISOString().slice(0, 10) : '' })
      body.appendChild(card('الخصوصية والعارض', el('div', { class: 'form' }, el('label', null, vw, ' تفعيل عارض المحادثات (يتطلب تأكيد الهوية)'), el('label', null, rr, ' إرسال إشعارات القراءة'), el('label', null, sh, ' مزامنة السجل الكامل عند الاتصال'), el('label', { text: 'تاريخ الانتهاء' }), ex,
        el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('حفظ', function () { return A.call('number/settings', { body: { id: id, meta: { viewer: vw.checked, readReceipts: rr.checked, syncHistory: sh.checked, expiresAt: ex.value ? new Date(ex.value).getTime() : 0 } } }, 'تم').then(load) }, 'pri')))))
    }
    if (tab === 'limits') {
      var lm = m.limits || {}, allow = el('input', { value: (lm.allow || []).join(','), placeholder: 'أوامر مسموحة (فارغ=الكل)' }), deny = el('input', { value: (lm.deny || []).join(',') }), rpm = el('input', { type: 'number', value: lm.rpm || '' }), mode = el('select', null, ['all', 'private', 'groups', 'owner'].map(function (x) { return el('option', { value: x, text: x }) })); mode.value = lm.mode || 'all'
      var dis = el('input', { value: (lm.disabledPlugins || []).join(','), placeholder: 'إضافات معطّلة' })
      var sp = function (s) { return s.split(',').map(function (x) { return x.trim() }).filter(Boolean) }
      body.appendChild(card('حدود الاستخدام', el('div', { class: 'form' }, el('label', { text: 'السماح (أوامر)' }), allow, el('label', { text: 'المنع (أوامر)' }), deny, el('label', { text: 'معدل/دقيقة' }), rpm, el('label', { text: 'النمط' }), mode, el('label', { text: 'إضافات معطّلة' }), dis,
        el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('حفظ', function () { return A.call('number/settings', { body: { id: id, meta: { limits: { allow: sp(allow.value), deny: sp(deny.value), rpm: +rpm.value || 0, mode: mode.value, disabledPlugins: sp(dis.value) } } } }, 'تم') }, 'pri')))))
    }
    if (tab === 'danger' && id !== 'main') {
      var act = function (a, lab, cls, conf) { return A.btn(lab, function () { return Promise.resolve(conf ? A.ask('اكتب الرقم الكامل للتأكيد', [{ k: 'c' }]) : A.confirm(lab + '؟', cls === 'dan')).then(function (v) { if (!v) return; var b = { id: id, action: a }; if (conf) b.confirm = v.c; return A.call('number/action', { body: b }, 'تم').then(load) }) }, cls) }
      body.appendChild(card('إجراءات', el('div', { class: 'row' }, act('reconnect', 'إعادة اتصال'), act('start', 'تشغيل'), act('stop', 'إيقاف'), act('logout', 'تسجيل خروج', 'dan'), act('restore_creds', 'استعادة الاعتماد', 'dan'), act('unpair', 'حذف الجلسة', 'dan', true), act('ban', 'حظر', 'dan'))))
      body.appendChild(card('بيانات حساسة', el('div', { class: 'row' }, A.can('bots:critical') ? A.btn('إظهار الرقم الكامل', function () { return A.call('number/reveal', { body: { id: id } }).then(function (r) { if (r.phone) A.modal('الرقم', el('div', { class: 'mono', text: r.phone })) }) }) : null, A.can('creds:read') ? A.btn('تنزيل الاعتماد', function () { return A.call('number/creds', { query: { id: id } }).then(function (r) { if (r.staged) A.download(r.staged) }) }, 'dan') : null)))
    } else if (tab === 'danger') body.appendChild(card('', 'لا إجراءات للرقم الرئيسي من هنا (استخدم صفحة النظام)'))
  }
  load()
}

// ── system ──
V.system = function (root, ctx) {
  root.appendChild(head('النظام'))
  var flags = el('div'), ex = el('div')
  root.appendChild(flags)
  root.appendChild(card('تحكم', el('div', { class: 'row' }, [['reload_handler', 'إعادة تحميل المعالج'], ['main_reconnect', 'إعادة اتصال الرئيسي'], ['main_stop', 'إيقاف الرئيسي'], ['main_start', 'تشغيل الرئيسي'], ['restart', 'إعادة تشغيل البوت']].map(function (a) { return A.btn(a[1], function () { return A.confirm(a[1] + '؟', true).then(function (ok) { if (ok) return A.call('control', { body: { action: a[0] } }, 'تم') }) }, a[0] === 'restart' ? 'dan' : '') }))))
  var cap = el('div'); root.appendChild(cap); root.appendChild(ex)
  A.api('flags').then(function (r) {
    var f = r.flags || {}; flags.appendChild(card('أعلام التشغيل', el('div', null, [['jadibotmd', 'قبول تنصيب جديد (jadibot)'], ['installOpen', 'فتح التنصيب'], ['maintenance', 'وضع الصيانة'], ['readonly', 'قراءة فقط (للمالك)']].map(function (k) {
      var cb = el('input', { type: 'checkbox', checked: f[k[0]] ? true : null, onchange: function () { var done = function (r2) { if (r2.success === false) cb.checked = !cb.checked }; if (k[0] === 'readonly') A.call('readonly', { body: { value: cb.checked } }).then(function (r2) { done(r2); A.me.readonly = cb.checked }); else A.call('flags', { body: { key: k[0], value: cb.checked } }).then(done) } })
      return el('div', { class: 'row' }, cb, k[1]) }))))
  })
  A.api('capacity').then(function (r) {
    var c = r.capacity || {}, max = el('input', { type: 'number', value: c.max || '' }), pci = el('input', { type: 'number', value: c.perIpDay || '' }), dn = el('input', { type: 'number', value: c.dailyNew || '' }), pc = el('input', { value: JSON.stringify(c.perCountry || {}), style: 'width:100%' })
    cap.appendChild(card('السعة', el('div', { class: 'form' }, el('div', { class: 'muted', text: 'الحالي: ' + (c.count != null ? c.count : '?') + ' — قائمة الانتظار: ' + (c.waiting || 0) }), el('label', { text: 'الحد الأقصى' }), max, el('label', { text: 'لكل IP / يوم' }), pci, el('label', { text: 'جديد/يوم' }), dn, el('label', { text: 'لكل دولة (JSON مثل {"MA":50})' }), pc,
      el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('حفظ', function () { var pcv = {}; try { pcv = JSON.parse(pc.value || '{}') } catch (e) { A.toast('JSON غير صالح', true); return } return A.call('capacity', { body: { max: +max.value || undefined, perIpDay: +pci.value || 0, dailyNew: +dn.value || 0, perCountry: pcv } }, 'تم') }, 'pri')))))
  })
  if (A.can('exec:run')) A.api('exec/allow').then(function (r) { ex.appendChild(card('أوامر مسموحة (للمالك)', el('div', null, el('div', { class: 'row' }, [['npm_install', 'npm install'], ['git_pull', 'git pull'], ['clean_temp', 'تنظيف المؤقت']].map(function (c) { return A.btn(c[1], function () { var go = function (arg) { return A.call('exec', { body: { cmd: c[0], arg: arg } }).then(function (o) { if (o.success !== false) A.modal(c[1], el('pre', { class: 'log', text: String(o.output || o.out || JSON.stringify(o)) })) }) }; if (c[0] === 'npm_install') return A.ask('اسم الحزمة (من القائمة المسموحة)', [{ k: 'a' }]).then(function (v) { if (v) return go(v.a) }); return A.confirm(c[1] + '؟', true).then(function (ok) { if (ok) return go() }) }) })), el('div', { class: 'muted', text: 'القائمة المسموحة: ' + (r.allow || []).join(', ') })))) })
}

// ── bans ──
V.bans = function (root, ctx) {
  var box = el('div'); root.appendChild(head('الحظر', A.can('bans:write') ? A.btn('+ حظر', function () { A.ask('إضافة حظر', [{ k: 'type', label: 'النوع', type: 'select', options: ['number', 'prefix', 'ip'] }, { k: 'value', label: 'القيمة (رقم/بادئة/IP)' }, { k: 'reason', label: 'السبب' }]).then(function (v) { if (v) A.call('ban', { body: { type: v.type, value: v.value, reason: v.reason || undefined } }, 'تم').then(load) }) }, 'pri') : null)); root.appendChild(box)
  function load() { A.api('bans').then(function (r) {
    A.clear(box); if (r.success === false) return box.appendChild(card('', A.errText(r)))
    Object.keys(r).forEach(function (k) { var v = r[k]; if (k === 'success' || k.charAt(0) === '_' || !Array.isArray(v)) return
      box.appendChild(card(k, A.table([{ h: 'المفتاح', f: function (x) { return typeof x === 'string' ? x : (x.key || x.value || x.id || x.phone || JSON.stringify(x)) } }, { h: 'السبب', f: function (x) { return x && x.reason } }, { h: 'التاريخ', f: function (x) { return x && x.at ? A.time(x.at) : '' } }, { h: '', f: function (x) { var key = typeof x === 'string' ? x : (x.key || x.value || x.id); return A.can('bans:write') ? A.btn('رفع', function () { return A.call('unban', { body: { type: k.replace(/s$/, '').replace(/^(numbers|ids)$/, 'number'), key: String(key) } }, 'تم').then(load) }, 'sm') : null } }], v))) }) }) }
  load()
}

// ── tickets ──
V.tickets = function (root, ctx) {
  var box = el('div'); root.appendChild(head('التذاكر')); root.appendChild(box)
  function load() { A.api('tickets').then(function (r) { A.clear(box); var ts = r.tickets || []
    box.appendChild(A.table([{ h: '#', f: function (t) { return String(t.id).slice(0, 8) } }, { h: 'الحالة', f: function (t) { return A.tag(t.status || (t.closed ? 'closed' : 'open'), t.closed ? '' : 'warn') } }, { h: 'العنوان', f: function (t) { return t.subject || t.title || t.type || '' } }, { h: 'الوقت', f: function (t) { return A.time(t.at || t.ts || t.created) } }], ts, function (t) {
      var thread = (t.messages || t.thread || []).map(function (m) { return el('div', { class: 'card' }, el('b', { text: (m.from || m.by || '') + ' ' }), el('span', { class: 'muted', text: A.time(m.at || m.ts) }), el('div', { text: m.text || m.body || '' })) })
      var txt = el('textarea', { placeholder: 'رد…' }); thread.unshift(el('div', { text: t.text || t.body || '' }))
      var d = A.modal('تذكرة', el('div', null, thread, txt, el('div', { class: 'row' }, A.btn('رد', function () { return A.call('ticket', { body: { id: t.id, action: 'reply', text: txt.value } }, 'تم').then(function () { A.closeModal(); load() }) }, 'pri'), A.btn('إغلاق التذكرة', function () { return A.call('ticket', { body: { id: t.id, action: 'close' } }, 'تم').then(function () { A.closeModal(); load() }) }, 'dan'))), { wide: true }) })) }) }
  load()
}

// ── broadcast ──
V.broadcast = function (root, ctx) {
  var title = el('input', { placeholder: 'العنوان', style: 'width:100%' }), body = el('textarea', { placeholder: 'النص' }), wa = el('input', { type: 'checkbox' }), st = el('div')
  root.appendChild(head('البث')); root.appendChild(card('رسالة جديدة', el('div', { class: 'form' }, title, body, el('label', null, wa, ' إرسال عبر واتساب أيضاً'), el('div', { class: 'row', style: 'margin-top:10px' }, A.btn('إرسال', function () { return A.confirm('إرسال البث لجميع المستخدمين؟', true).then(function (ok) { if (ok) return A.call('broadcast', { body: { title: title.value, body: body.value, whatsapp: wa.checked } }, 'بدأ').then(poll) }) }, 'pri')))))
  root.appendChild(card('الحالة', st))
  function poll() { A.api('broadcast').then(function (r) { A.clear(st); var j = r.job; if (!j) return st.appendChild(el('span', { class: 'muted', text: 'لا يوجد بث' })); st.appendChild(kv({ 'الحالة': j.state || j.status, 'تم': (j.sent || j.done || 0) + '/' + (j.total || '?'), 'أخطاء': j.failed || 0 })); if (j.state === 'running') setTimeout(function () { if (!ctx.dead) poll() }, 3000) }) }
  poll()
}
})()
