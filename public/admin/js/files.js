(function () {
'use strict'
var A = window.A, el = A.el
// ── مُلوِّن صياغة بسيط ──
var KW = /^(?:async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|void|while|yield|null|true|false|undefined)$/
A.highlight = function (code, lang) {
  var out = [], re = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|#[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d[\d._]*\b)|([A-Za-z_$][\w$]*)(\s*\()?|([\s\S])/g, m
  var hashC = lang === 'sh' || lang === 'yml' || lang === 'env'
  var add = function (c, t) { if (c) { var s = document.createElement('span'); s.className = c; s.textContent = t; out.push(s) } else out.push(document.createTextNode(t)) }
  while ((m = re.exec(code))) {
    if (m[1]) add((m[1][0] === '#' && !hashC) ? '' : 'tk-c', m[1]); else if (m[2]) add('tk-s', m[2]); else if (m[3]) add('tk-n', m[3]); else if (m[4]) add(KW.test(m[4]) && lang !== 'json' ? 'tk-k' : m[5] ? 'tk-f' : '', m[4] + (m[5] || '')); else add('', m[6])
  }
  return out
}
function langOf(p) { var e = (p.split('.').pop() || '').toLowerCase(); return e === 'json' ? 'json' : /^(js|mjs|cjs|ts)$/.test(e) ? 'js' : /^(sh|bash)$/.test(e) ? 'sh' : /^(yml|yaml)$/.test(e) ? 'yml' : e === 'env' ? 'env' : e }
// تباين بسيط بالأسطر (LCS) للمقارنة
A.diff = function (a, b) {
  var x = a.split('\n'), y = b.split('\n'), n = x.length, m = y.length; if (n * m > 4e6) return [{ t: 'a', s: '(الملف كبير جداً للمقارنة)' }]
  var L = []; for (var i = 0; i <= n; i++) L.push(new Uint16Array(m + 1))
  for (i = n - 1; i >= 0; i--) for (var j = m - 1; j >= 0; j--) L[i][j] = x[i] === y[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1])
  var out = []; i = 0; j = 0
  while (i < n && j < m) { if (x[i] === y[j]) { out.push({ t: '=', s: x[i] }); i++; j++ } else if (L[i + 1][j] >= L[i][j + 1]) out.push({ t: 'd', s: x[i++] }); else out.push({ t: 'a', s: y[j++] }) }
  while (i < n) out.push({ t: 'd', s: x[i++] }); while (j < m) out.push({ t: 'a', s: y[j++] }); return out
}
function diffView(a, b) { var w = el('div', { class: 'diff' }); var d = A.diff(a, b), shown = 0; d.forEach(function (r) { if (r.t === '=' ) return; if (shown++ > 600) return; w.appendChild(el('div', { class: r.t, text: (r.t === 'a' ? '+ ' : '- ') + r.s })) }); if (!shown) w.appendChild(el('div', { class: 'muted', text: 'لا فروقات' })); return w }

A.views.files = function (root, ctx) {
  var S = { cwd: '', open: null, orig: '', hash: '', dirty: false }
  var tree = el('div', { class: 'ft card tree' }), ed = el('div', { class: 'ed' }), wrap = el('div', { class: 'fm' }, tree, ed)
  var pend = el('div')
  root.appendChild(A.head('الملفات', pend)); root.appendChild(wrap)
  var showPending = function () { A.clear(pend); if (A.me && A.pend(A.me.pendingRestart)) pend.appendChild(el('span', null, A.tag('تغييرات تتطلب إعادة تشغيل', 'warn'), ' ', A.btn('إعادة التشغيل', function () { return A.confirm('إعادة تشغيل البوت؟', true).then(function (ok) { if (ok) return A.call('control', { body: { action: 'restart' } }, 'جارٍ الإعادة') }) }, 'sm dan'), ' ', A.btn('تجاهل', function () { return A.call('restart/clear', { body: {} }).then(function () { A.me.pendingRestart = false; showPending() }) }, 'sm'))) }
  showPending()
  function ls(path) {
    S.cwd = path; A.api('fs/list', { query: { path: path } }).then(function (r) {
      A.clear(tree); if (r.success === false) return tree.appendChild(el('div', { text: A.errText(r) }))
      var q = el('input', { placeholder: 'بحث في الملفات (Enter)', style: 'width:100%;margin-bottom:6px', onkeydown: function (e) { if (e.key === 'Enter') search(q.value) } }); tree.appendChild(q)
      tree.appendChild(el('div', { class: 'row' }, el('b', { class: 'mono', text: '/' + path }), el('span', { class: 'sp' }),
        A.can('files:write') ? A.btn('+', function () { return A.ask('جديد', [{ k: 'n', label: 'الاسم' }, { k: 't', label: 'النوع', type: 'select', options: ['file', 'dir'] }]).then(function (v) { if (v) return A.call('fs/create', { body: { path: (path ? path + '/' : '') + v.n, type: v.t } }).then(function () { ls(path) }) }) }, 'sm') : null,
        A.can('files:write') ? A.btn('⬆', function () { var f = el('input', { type: 'file', onchange: function () { up(f.files[0]) } }); f.click() }, 'sm') : null))
      if (path) tree.appendChild(el('div', { text: '📁 ..', onclick: function () { ls(path.split('/').slice(0, -1).join('/')) } }))
      ;(r.entries || []).forEach(function (e) {
        e.dir = e.type === 'dir'; var full = (path ? path + '/' : '') + e.name, row = el('div', { class: 'row', style: 'margin:0' }, el('span', { style: 'flex:1', text: (e.dir ? '📁 ' : '📄 ') + e.name, onclick: function () { e.dir ? ls(full) : openFile(full) } }), e.dir ? null : el('span', { class: 'muted', style: 'font-size:11px', text: A.bytes(e.size) }),
          A.btn('⋮', function () { return fileMenu(full, e) }, 'sm')); tree.appendChild(row)
      })
    })
  }
  function up(f) { if (!f) return; if (f.size > 2 * 1024 * 1024) return A.toast('أقصى حجم 2MB', true); A.upload(f, 'file').then(function (uid) { if (uid) A.call('fs/upload', { body: { path: (S.cwd ? S.cwd + '/' : '') + f.name, upload: uid } }, 'تم').then(function () { ls(S.cwd) }) }) }
  function search(qv) { if (!qv) return ls(S.cwd); A.api('fs/search', { query: { q: qv, mode: 'name' } }).then(function (r) { var rs = r.results || r.files || []; var d = A.modal('نتائج', el('div', null, rs.map(function (x) { var p = typeof x === 'string' ? x : x.path; return el('div', { class: 'ci', onclick: function () { A.closeModal(); openFile(p) } }, el('span', { class: 'mono', text: p })) }), rs.length ? null : el('div', { class: 'muted', text: 'لا نتائج' })), { wide: true }) }) }
  function fileMenu(full, e) {
    var it = [['dl', 'تنزيل', function () { return A.call('fs/download', { query: { path: full } }).then(function (r) { if (r.staged) A.download(r.staged) }) }]]
    if (A.can('files:write')) { it.push(['rn', 'إعادة تسمية', function () { return A.ask('اسم جديد', [{ k: 'n', value: full }]).then(function (v) { if (v) return A.call('fs/rename', { body: { from: full, to: v.n } }).then(function () { ls(S.cwd) }) }) }]); it.push(['cp', 'نسخ', function () { return A.ask('نسخ إلى', [{ k: 'n', value: full + '.copy' }]).then(function (v) { if (v) return A.call('fs/copy', { body: { from: full, to: v.n } }).then(function () { ls(S.cwd) }) }) }]) }
    if (A.can('files:critical')) it.push(['rm', 'حذف', function () { return A.confirm('حذف ' + full + '؟ (يُحفظ للاسترجاع)', true).then(function (ok) { if (ok) return A.call('fs/delete', { body: { path: full } }, 'تم').then(function () { ls(S.cwd) }) }) }])
    A.modal(full, el('div', null, it.map(function (x) { return el('div', { class: 'row' }, A.btn(x[1], function () { A.closeModal(); return x[2]() })) })))
  }
  function openFile(p) {
    if (S.dirty && !confirm('تغييرات غير محفوظة. متابعة؟')) return
    A.api('fs/read', { query: { path: p } }).then(function (r) {
      if (r.success === false) { if (r.code === 'binary') return A.toast('ملف ثنائي — استخدم التنزيل', true); return A.toast(A.errText(r), true) }
      S.open = p; S.orig = r.content; S.hash = r.hash; S.dirty = false; S.ro = !!r.readonly || !A.can('files:write'); drawEd(r)
    })
  }
  function drawEd(r) {
    A.clear(ed); var ta = el('textarea', { spellcheck: 'false', value: r.content, readonly: S.ro ? true : null }), pre = el('pre'), ln = el('div', { class: 'ln' }), st = el('span', { class: 'muted' })
    var lang = langOf(S.open), t
    var render = function () { A.clear(pre); A.highlight(ta.value + '\n', lang).forEach(function (n) { pre.appendChild(n) }); var c = ta.value.split('\n').length, s = ''; for (var i = 1; i <= c; i++) s += i + '\n'; ln.textContent = s; ln.scrollTop = ta.scrollTop; st.textContent = c + ' سطر · ' + A.bytes(ta.value.length) }
    ta.addEventListener('input', function () { S.dirty = ta.value !== S.orig; clearTimeout(t); t = setTimeout(function () { render(); if (S.dirty && !S.ro) A.api('fs/draft', { body: { path: S.open, content: ta.value } }) }, 80); render() })
    ta.addEventListener('scroll', function () { pre.scrollTop = ta.scrollTop; pre.scrollLeft = ta.scrollLeft; ln.scrollTop = ta.scrollTop })
    ta.addEventListener('keydown', function (e) { if (e.key === 'Tab') { e.preventDefault(); var s = ta.selectionStart; ta.setRangeText('  ', s, ta.selectionEnd, 'end'); ta.dispatchEvent(new Event('input')) } if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save() } })
    var save = function (force) {
      if (S.ro) return; return A.api('fs/save', { body: { path: S.open, content: ta.value, baseHash: S.hash, force: force || undefined } }).then(function (res) {
        if (res.success !== false) { S.orig = ta.value; S.hash = res.hash || S.hash; S.dirty = false; A.toast(res.reloaded ? 'حُفظ وأُعيد تحميله' : res.needsRestart ? 'حُفظ — يلزم إعادة تشغيل' : 'حُفظ'); if (res.needsRestart && A.me) { A.me.pendingRestart = true; showPending() } return }
        if (res.code === 'conflict') return A.confirm('الملف تغيّر على الخادم. استبدال بنسختك؟', true).then(function (ok) { if (ok) return save(true) })
        A.toast(A.errText(res) + (res.detail ? ' — ' + res.detail : '') + (res.rolledBack ? ' (تم التراجع تلقائياً)' : ''), true)
      })
    }
    ed.appendChild(el('div', { class: 'row' }, el('b', { class: 'mono', text: S.open }), S.ro ? A.tag('للقراءة فقط' + (r.protected ? ' (محمي/مُقنَّع)' : ''), 'warn') : null, el('span', { class: 'sp' }), st,
      S.ro ? null : A.btn('حفظ (Ctrl+S)', function () { return save() }, 'pri sm'), A.btn('فروقات', function () { A.modal('الفروقات', diffView(S.orig, ta.value), { wide: true }) }, 'sm'), A.btn('النسخ', function () { versions() }, 'sm')))
    ed.appendChild(el('div', { class: 'edw' }, pre, ta, ln)); render()
    if (r.drafts) A.api('fs/draft', { query: { path: S.open } }).then(function (d) { if (d.draft && d.draft.content !== ta.value) A.confirm('توجد مسودة غير محفوظة. استعادتها؟').then(function (ok) { if (ok) { ta.value = d.draft.content; ta.dispatchEvent(new Event('input')) } }) })
  }
  function versions() {
    A.api('fs/versions', { query: { path: S.open } }).then(function (r) {
      var vs = r.versions || []; A.modal('النسخ السابقة', A.table([{ h: 'الوقت', f: function (v) { return A.time(v.t || v.at) } }, { h: 'الحجم', f: function (v) { return A.bytes(v.size) } }, { h: 'ملاحظة', f: function (v) { return v.note || v.user || '' } }, { h: '', f: function (v) { return el('span', null, A.btn('مقارنة', function () { A.api('fs/version', { query: { path: S.open, v: v.id } }).then(function (x) { A.modal('مقارنة', diffView(x.content || '', S.orig), { wide: true }) }) }, 'sm'), ' ', A.can('files:write') && !S.ro ? A.btn('استعادة', function () { return A.confirm('استعادة هذه النسخة؟', true).then(function (ok) { if (ok) return A.call('fs/restore', { body: { path: S.open, v: v.id } }, 'تمت').then(function () { A.closeModal(); openFile(S.open) }) }) }, 'sm dan') : null) } }], vs), { wide: true })
    })
  }
  ls('')
  window.addEventListener('beforeunload', function (e) { if (S.dirty) { e.preventDefault(); e.returnValue = '' } })
}

// ── إضافات ──
A.views.plugins = function (root, ctx) {
  var box = el('div'), flt = el('select', { onchange: draw }, ['all', 'failed', 'slow', 'disabled'].map(function (x) { return el('option', { value: x, text: x }) })), q = el('input', { placeholder: 'بحث', oninput: draw }), data = null
  root.appendChild(A.head('الإضافات')); root.appendChild(el('div', { class: 'row' }, q, flt)); root.appendChild(box)
  function draw() {
    if (!data) return; A.clear(box); var s = data.summary || {}; box.appendChild(el('div', { class: 'row muted', text: 'الكل ' + s.total + ' · فاشل ' + s.failed + ' · بطيء ' + s.slow + ' · معطّل ' + s.disabled }))
    var qq = q.value.toLowerCase(), f = flt.value, rows = (data.plugins || []).filter(function (p) { return (!qq || String(p.name).toLowerCase().indexOf(qq) >= 0) && (f === 'all' || (f === 'failed' && p.failed) || (f === 'slow' && p.slow) || (f === 'disabled' && !p.enabled)) })
    box.appendChild(A.table([{ h: 'الإضافة', f: function (p) { return el('span', { class: 'mono', text: p.name }) } }, { h: 'الحالة', f: function (p) { return p.failed ? A.tag('فشل', 'bad') : p.enabled === false ? A.tag('معطّلة', 'warn') : A.tag('تعمل', 'ok') } }, { h: 'استخدام', f: function (p) { return p.uses7d } }, { h: 'تحميل ms', f: function (p) { return p.loadMs != null ? p.loadMs : '—' } },
      { h: '', f: function (p) { return !A.can('plugins:write') ? null : el('span', null, A.btn(p.enabled === false ? 'تفعيل' : 'تعطيل', function () { return A.confirm((p.enabled === false ? 'تفعيل ' : 'تعطيل ') + p.name + '؟', p.enabled !== false).then(function (ok) { if (ok) return A.call('plugins/toggle', { body: { name: p.name, enable: p.enabled === false } }, 'تم').then(load) }) }, 'sm'), ' ', A.btn('إعادة تحميل', function () { return A.call('plugins/reload', { body: { name: p.name } }, 'تم') }, 'sm'), ' ', A.btn('تحرير', function () { A.go('#/files') }, 'sm')) } }], rows))
  }
  function load() { A.api('plugins').then(function (r) { if (r.success === false) return box.appendChild(A.card('', A.errText(r))); data = r; draw() }) }
  load()
}
})()
