(function () {
'use strict'
var A = window.A, el = A.el
var MEDIA = { image: 1, video: 1, audio: 1, ptt: 1, sticker: 1, document: 1 }
var ICON = { image: '🖼', video: '🎬', audio: '🎵', ptt: '🎤', sticker: '🏷', document: '📄', location: '📍', contact: '👤', poll: '📊' }
function initials(n) { n = String(n || '?').replace(/^\+/, ''); return n.slice(0, 1).toUpperCase() }
function dayLabel(t) { var d = new Date(t), n = new Date(), y = new Date(Date.now() - 864e5); return d.toDateString() === n.toDateString() ? 'اليوم' : d.toDateString() === y.toDateString() ? 'أمس' : d.toLocaleDateString('en-GB') }
function tick(s) { return s === 'read' || s === 'played' ? '✓✓' : s === 'delivered' ? '✓✓' : s === 'sent' ? '✓' : s === 'pending' ? '…' : '' }

A.views.chat = function (root, ctx, id) {
  if (!id) id = 'main'
  var S = { id: id, chats: [], cur: null, filter: 'all', q: '', msgs: [], names: {}, av: {}, cursor: 0, replyTo: null, more: false, loading: false }
  var wrap = el('div', { class: 'chat' }), cl = el('div', { class: 'cl' }), cm = el('div', { class: 'cm' })
  cm.appendChild(el('div', { class: 'empty', text: 'اختر محادثة لعرضها' }))
  wrap.appendChild(cl); wrap.appendChild(cm)
  root.appendChild(A.head('المحادثات — ' + (id === 'main' ? 'الرقم الرئيسي' : 'رقم'), el('span', null, A.btn('رجوع', function () { A.go('#/bot/' + id) }))))
  var gate = el('div'); root.appendChild(gate)
  var q = el('input', { placeholder: 'بحث', style: 'flex:1;min-width:100px', oninput: function () { clearTimeout(q._t); q._t = setTimeout(function () { S.q = q.value; loadChats() }, 300) } })
  var fl = el('select', { onchange: function () { S.filter = fl.value; loadChats() } }, [['all', 'الكل'], ['unread', 'غير مقروء'], ['fav', 'المفضلة'], ['groups', 'مجموعات'], ['archived', 'الأرشيف']].map(function (x) { return el('option', { value: x[0], text: x[1] }) }))
  var lst = el('div', { class: 'lst' }), stat = el('div', { class: 'muted', style: 'padding:4px 10px;font-size:12px' })
  cl.appendChild(el('div', { class: 'hd' }, q, fl)); cl.appendChild(lst); cl.appendChild(stat)
  // فتح الوصول (تأكيد الهوية) ثم تحميل
  var open = function () {
    return A.api('chat/open', { body: { id: id } }).then(function (r) {
      if (r.success === false) { A.clear(gate); gate.appendChild(A.card('', el('div', null, A.errText(r), el('div', { class: 'muted', text: r.code === 'viewer_disabled' ? 'فعّل العارض من إعدادات الرقم (الرئيسي مفعّل افتراضياً).' : '' })))); return false }
      A.clear(gate); root.appendChild(wrap); S.rr = r.readReceipts; return true
    })
  }
  var visible = function () { return !ctx.dead }
  function loadChats() {
    return A.api('chats', { chatId: id, query: { id: id, q: S.q, filter: S.filter, limit: 80 } }).then(function (r) {
      if (!visible()) return; if (r.success === false) { stat.textContent = A.errText(r); return }
      S.chats = r.chats || []; stat.textContent = (r.counts ? r.counts.chats + ' محادثة · ' + r.counts.messages + ' رسالة' : '') + (r.online ? '' : ' · البوت غير متصل'); drawChats(); loadAvatars(S.chats.map(function (c) { return c.jid }))
    })
  }
  function loadAvatars(jids) {
    var need = jids.filter(function (j) { return !(j in S.av) }).slice(0, 30); if (!need.length) return; need.forEach(function (j) { S.av[j] = null })
    A.api('chat/avatars', { chatId: id, body: { id: id, jids: need } }).then(function (r) { if (r.avatars) { for (var j in r.avatars) S.av[j] = r.avatars[j]; drawChats() } })
  }
  function avatar(jid, name) { var a = el('div', { class: 'av' }); if (S.av[jid]) a.appendChild(el('img', { src: S.av[jid], alt: '' })); else a.textContent = initials(name); return a }
  function drawChats() {
    A.clear(lst); S.chats.forEach(function (c) {
      lst.appendChild(el('div', { class: 'ci' + (S.cur && S.cur.jid === c.jid ? ' on' : ''), onclick: function () { select(c) } }, avatar(c.jid, c.name),
        el('div', { class: 'm' }, el('div', { class: 'n' }, el('span', { text: (c.pinned ? '📌 ' : '') + (c.name || c.jid) }), el('span', { class: 'muted', style: 'font-size:11px', text: A.hm(c.ts) })),
          el('div', { class: 'l' }, el('span', { text: (c.last && c.last.fromMe ? '✓ ' : '') + ((ICON[c.last && c.last.type] || '') + ' ' + ((c.last && c.last.text) || '')).trim() }), c.unread ? el('span', { class: 'ub', text: c.unread, style: 'margin-inline-start:6px' }) : null))))
    })
    if (!S.chats.length) lst.appendChild(el('div', { class: 'empty', text: 'لا محادثات (تظهر الرسائل بعد تفعيل العارض)' }))
  }
  // ── المحادثة المفتوحة ──
  var msgsEl, nameEl, subEl
  function select(c) {
    S.cur = c; S.msgs = []; S.replyTo = null; wrap.classList.add('sel'); drawChats(); A.clear(cm)
    nameEl = el('b', { text: c.name || c.jid }); subEl = el('div', { class: 'muted', style: 'font-size:12px' })
    var menu = A.btn('⋮', function () { return chatMenu(c) }, 'sm')
    cm.appendChild(el('div', { class: 'hd' }, el('button', { class: 'btn sm menu-btn', onclick: function () { wrap.classList.remove('sel') } }, A.icon('back')), avatar(c.jid, c.name), el('div', { style: 'flex:1' }, nameEl, subEl), menu))
    msgsEl = el('div', { class: 'msgs', onscroll: function () { if (msgsEl.scrollTop < 60 && S.more && !S.loading) older() } }); cm.appendChild(msgsEl); cm.appendChild(composer())
    msgsEl.appendChild(el('div', { class: 'empty', text: '…' })); load(true)
    A.api('chat/info', { chatId: id, query: { id: id, jid: c.jid } }).then(function (r) { if (r.success !== false && subEl) subEl.textContent = r.group ? ((r.size || (r.participants && r.participants.length) || '') + ' عضو') : (r.status || r.about || '') })
    if (c.unread) A.api('chat/action', { chatId: id, body: { id: id, jid: c.jid, action: S.rr ? 'read' : 'unread_clear' } })
  }
  function chatMenu(c) {
    var items = [['pin', c.pinned ? 'إلغاء التثبيت' : 'تثبيت'], ['fav', c.fav ? 'إزالة من المفضلة' : 'مفضلة'], ['archive', c.archived ? 'إلغاء الأرشفة' : 'أرشفة'], ['mute', c.muted ? 'إلغاء الكتم' : 'كتم'], ['history', 'طلب رسائل أقدم'], ['search', 'بحث داخل المحادثة'], ['clear', 'مسح المحادثة']]
    var d = A.modal(c.name || c.jid, el('div', null, items.map(function (it) { return el('div', { class: 'row' }, A.btn(it[1], function () { A.closeModal(); if (it[0] === 'search') return searchIn(c); if (it[0] === 'history') return A.call('chat/history', { chatId: id, body: { id: id, jid: c.jid } }, 'طُلب السجل'); var v = it[0] === 'pin' ? !c.pinned : it[0] === 'fav' ? !c.fav : it[0] === 'archive' ? !c.archived : it[0] === 'mute' ? !c.muted : true; return Promise.resolve(it[0] === 'clear' ? A.confirm('مسح المحادثة محلياً؟', true) : true).then(function (ok) { if (ok) return A.call('chat/action', { chatId: id, body: { id: id, jid: c.jid, action: it[0], value: v } }).then(loadChats) }) })) })))
  }
  function searchIn(c) {
    var inp = A.el('input', { placeholder: 'كلمة…', style: 'width:100%' }), out = el('div'); inp.addEventListener('keydown', function (e) { if (e.key !== 'Enter') return; A.api('chat/search', { chatId: id, query: { id: id, jid: c.jid, q: inp.value } }).then(function (r) { A.clear(out); (r.results || []).forEach(function (m) { out.appendChild(el('div', { class: 'ci', onclick: function () { A.closeModal(); load(true, m.ts || m.rid) } }, el('div', { class: 'm' }, el('div', { class: 'n', text: A.time(m.ts) }), el('div', { text: m.text || '' })))) }); if (!(r.results || []).length) out.appendChild(el('div', { class: 'muted', text: 'لا نتائج' })) }) })
    A.modal('بحث', el('div', null, inp, out)); inp.focus()
  }
  function load(scrollEnd, around) {
    S.loading = true; var qy = { id: id, jid: S.cur.jid, limit: 60 }; if (around) qy.around = around
    A.api('chat/messages', { chatId: id, query: qy }).then(function (r) { S.loading = false; if (!visible() || r.success === false) return; S.msgs = r.messages || []; S.more = !!r.more; Object.assign(S.names, r.names || {}); drawMsgs(scrollEnd ? 'end' : 'keep') })
  }
  function older() {
    if (!S.msgs.length) return; S.loading = true; var h0 = msgsEl.scrollHeight
    A.api('chat/messages', { chatId: id, query: { id: id, jid: S.cur.jid, before: S.msgs[0].ts, limit: 60 } }).then(function (r) { S.loading = false; if (r.success === false) return; S.msgs = (r.messages || []).concat(S.msgs); S.more = !!r.more; Object.assign(S.names, r.names || {}); drawMsgs('keep'); msgsEl.scrollTop = msgsEl.scrollHeight - h0 })
  }
  function drawMsgs(mode) {
    var nearEnd = msgsEl.scrollHeight - msgsEl.scrollTop - msgsEl.clientHeight < 150; A.clear(msgsEl); var last = ''
    if (S.more) msgsEl.appendChild(el('div', { class: 'day', text: 'اسحب لأعلى لتحميل المزيد' }))
    S.msgs.forEach(function (m) { var d = dayLabel(m.ts); if (d !== last) { msgsEl.appendChild(el('div', { class: 'day', text: d })); last = d } msgsEl.appendChild(bubble(m)) })
    if (!S.msgs.length) msgsEl.appendChild(el('div', { class: 'empty', text: 'لا رسائل بعد' }))
    if (mode === 'end' || nearEnd) msgsEl.scrollTop = msgsEl.scrollHeight
  }
  function bubble(m) {
    var isGroup = S.cur.group, b = el('div', { class: 'b' + (m.fromMe ? ' me' : '') + (m.deleted ? ' del' : ''), 'data-id': m.id, oncontextmenu: function (e) { e.preventDefault(); msgMenu(m) }, ondblclick: function () { msgMenu(m) } })
    if (isGroup && !m.fromMe) b.appendChild(el('div', { class: 'who', text: S.names[m.sender] || m.push || '+' + String(m.sender || '').split('@')[0] }))
    if (m.quoted || m.reply) { var qq = m.quoted || m.reply; b.appendChild(el('div', { class: 'q', text: (typeof qq === 'string' ? qq : (qq.text || '[' + (qq.type || '') + ']')) })) }
    if (m.deleted) b.appendChild(document.createTextNode('🚫 تم حذف هذه الرسالة'))
    else {
      if (MEDIA[m.type]) b.appendChild(mediaNode(m))
      else if (m.type === 'location') b.appendChild(el('div', null, '📍 ', el('a', { href: 'https://www.openstreetmap.org/?mlat=' + m.lat + '&mlon=' + m.lng, target: '_blank', rel: 'noopener noreferrer', text: m.name || (m.lat + ', ' + m.lng) })))
      else if (ICON[m.type] && !m.text) b.appendChild(document.createTextNode(ICON[m.type] + ' ' + m.type))
      if (m.text) b.appendChild(document.createTextNode(m.text))
      if (m.type === 'poll' && m.options) b.appendChild(el('div', null, m.options.map(function (o) { return el('div', { text: '◻ ' + (o.name || o) }) })))
    }
    var meta = (m.starred ? '⭐ ' : '') + (m.edited ? 'معدّلة · ' : '') + A.hm(m.ts) + (m.fromMe ? ' ' + tick(m.status) : ''); b.appendChild(el('div', { class: 'meta', text: meta }))
    if (m.reactions && m.reactions.length) b.appendChild(el('span', { class: 'rx', text: m.reactions.map(function (r) { return r.emoji || r }).join('') }))
    return b
  }
  function mediaNode(m) {
    var holder = el('div'), ph = el('button', { class: 'btn sm', text: (ICON[m.type] || '') + ' ' + (m.type === 'document' ? (m.fileName || 'ملف') : 'عرض ' + m.type), onclick: function () { ph.disabled = true; ph.textContent = '…'; fetchMedia(m).then(function (u) { if (!u) { ph.disabled = false; ph.textContent = 'تعذّر — أعد المحاولة'; return } A.clear(holder); holder.appendChild(renderMedia(m, u)) }) } })
    holder.appendChild(ph); if (m.type === 'image' || m.type === 'sticker') setTimeout(function () { if (m.size == null || m.size < 400000) ph.click() }, 0); return holder
  }
  function fetchMedia(m) {
    return A.api('chat/media', { chatId: id, query: { id: id, jid: S.cur.jid, mid: m.id } }).then(function (r) {
      if (r.success === false) { A.toast(A.errText(r), true); return null }
      var dec = function (b64) { var bin = atob(b64), u = new Uint8Array(bin.length); for (var k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); return u }
      var parts = [dec(r.data)], i = 1, nx = function () { if (i >= r.parts) return Promise.resolve(); return A.api('dl', { query: { id: r.id, part: i } }).then(function (x) { if (x.success === false) throw x; parts.push(dec(x.data)); i++; return nx() }) }
      return nx().then(function () { return { url: URL.createObjectURL(new Blob(parts, { type: r.mime })), mime: r.mime, name: r.name } }, function () { return null })
    })
  }
  function renderMedia(m, u) {
    if (m.type === 'image' || m.type === 'sticker') return el('img', { class: 'mm', src: u.url, alt: '', onclick: function () { lightbox(u, 'img') } })
    if (m.type === 'video') return el('video', { class: 'mm', src: u.url, controls: true, preload: 'metadata' })
    if (m.type === 'audio' || m.type === 'ptt') return el('audio', { src: u.url, controls: true })
    return el('a', { href: u.url, download: u.name || 'file', text: '⬇ ' + (u.name || 'ملف') })
  }
  function lightbox(u) { var lb = el('div', { class: 'lb', onclick: function () { lb.remove() } }, el('img', { src: u.url, alt: '' })); document.body.appendChild(lb) }
  function msgMenu(m) {
    if (m.deleted) return
    var acts = [['reply', 'رد'], ['react', 'تفاعل'], ['star', m.starred ? 'إزالة النجمة' : 'نجمة'], ['copy', 'نسخ النص'], ['forward', 'إعادة توجيه']]
    if (m.fromMe) { acts.push(['edit', 'تعديل'], ['delete', 'حذف للجميع']) } acts.push(['delete_local', 'حذف محلي'])
    A.modal('رسالة', el('div', null, acts.map(function (a) { return el('div', { class: 'row' }, A.btn(a[1], function () { A.closeModal(); return doAct(m, a[0]) })) })))
  }
  function doAct(m, a) {
    var jid = S.cur.jid, post = function (extra) { return A.call('chat/action', { chatId: id, body: Object.assign({ id: id, jid: jid, action: a, mid: m.id }, extra || {}) }) }
    if (a === 'reply') { S.replyTo = m; drawReply(); return }
    if (a === 'copy') { try { navigator.clipboard.writeText(m.text || '') } catch (e) {} return }
    if (a === 'react') return A.ask('تفاعل', [{ k: 'e', label: 'إيموجي', value: '👍' }]).then(function (v) { if (v) return post({ emoji: v.e }) })
    if (a === 'edit') return A.ask('تعديل الرسالة', [{ k: 't', type: 'textarea', value: m.text }]).then(function (v) { if (v && v.t.trim()) return post({ text: v.t }) })
    if (a === 'forward') return A.ask('إعادة توجيه إلى', [{ k: 'to', label: 'اختر محادثة', type: 'select', options: S.chats.map(function (c) { return c.jid }) }]).then(function (v) { if (v) return post({ targets: [v.to] }) })
    if (a === 'delete') return A.confirm('حذف للجميع؟', true).then(function (ok) { if (ok) return post().then(function () { load() }) })
    if (a === 'star') return post({ value: !m.starred }).then(function () { m.starred = !m.starred; drawMsgs('keep') })
    return post().then(function () { load() })
  }
  // ── composer ──
  var replyBar, ta, rec
  function drawReply() { A.clear(replyBar); if (S.replyTo) replyBar.appendChild(el('div', { class: 'row', style: 'padding:4px 8px;margin:0;background:var(--panel2)' }, el('span', { class: 'muted', text: '↩ ' + (S.replyTo.text || '[' + S.replyTo.type + ']').slice(0, 80) }), el('span', { class: 'sp' }), A.btn('✕', function () { S.replyTo = null; drawReply() }, 'sm')) ) }
  function composer() {
    var box = el('div'); replyBar = el('div'); box.appendChild(replyBar)
    ta = el('textarea', { placeholder: 'اكتب رسالة', rows: 1 }); ta.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendText() } })
    ta.addEventListener('input', function () { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px' })
    var file = el('input', { type: 'file', style: 'display:none', onchange: function () { if (file.files[0]) sendFile(file.files[0]); file.value = '' } })
    var more = A.btn('', function () { return moreMenu() }, 'sm'); more.appendChild(A.icon('clip'))
    var mic = el('button', { class: 'btn sm', title: 'تسجيل صوتي', onclick: toggleRec }); mic.appendChild(A.icon('mic')); mic.id = 'micbtn'
    var send = el('button', { class: 'btn pri', onclick: sendText }); send.appendChild(A.icon('send'))
    box.appendChild(el('div', { class: 'cmp' }, file, A.btn('', function () { file.click() }, 'sm'), more, ta, mic, send)); box.firstChild.nextSibling.children[1].appendChild(A.icon('dl')); return box
  }
  function base(extra) { var b = Object.assign({ id: id, jid: S.cur.jid }, extra); if (S.replyTo) b.quoted = S.replyTo.id; return b }
  function afterSend(r) { if (r.success !== false) { S.replyTo = null; drawReply(); if (r.msg && !S.msgs.some(function (x) { return x.id === r.msg.id })) { S.msgs.push(r.msg); drawMsgs('end') } } }
  function sendText() { var t = ta.value; if (!t.trim()) return; ta.value = ''; ta.style.height = 'auto'; A.call('chat/send', { chatId: id, body: base({ kind: 'text', text: t }) }).then(function (r) { if (r.success === false) ta.value = t; afterSend(r) }) }
  function kindOf(f) { var t = f.type || ''; return t.indexOf('image/') === 0 ? (t === 'image/webp' ? 'sticker' : 'image') : t.indexOf('video/') === 0 ? 'video' : t.indexOf('audio/') === 0 ? 'audio' : 'document' }
  function sendFile(f, kind) {
    if (f.size > 25 * 1024 * 1024) return A.toast('الملف كبير (25MB)', true)
    var cap = (kind === 'ptt' ? '' : ta.value); A.toast('رفع ' + f.name + '…'); A.upload(f, '', null).then(function (uid) { if (!uid) return; return A.call('chat/send', { chatId: id, body: base({ kind: kind || kindOf(f), upload: uid, name: f.name, mime: f.type || 'application/octet-stream', text: cap || undefined }) }, 'أُرسل').then(function (r) { if (r.success !== false) ta.value = ''; afterSend(r) }) })
  }
  function toggleRec() {
    var btn = document.getElementById('micbtn')
    if (rec && rec.state === 'recording') { rec.stop(); return }
    if (!navigator.mediaDevices || !window.MediaRecorder) return A.toast('التسجيل غير مدعوم', true)
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) { var chunks = []; rec = new MediaRecorder(stream); rec.ondataavailable = function (e) { chunks.push(e.data) }; rec.onstop = function () { stream.getTracks().forEach(function (t) { t.stop() }); btn.style.color = ''; var blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' }); sendFile(new File([blob], 'voice.webm', { type: blob.type }), 'ptt') }; rec.start(); btn.style.color = 'var(--dan)' }, function () { A.toast('تعذّر الوصول للميكروفون', true) })
  }
  function moreMenu() {
    var items = [['location', 'موقع'], ['contact', 'جهة اتصال'], ['poll', 'استطلاع']]
    A.modal('إرسال', el('div', null, items.map(function (it) { return el('div', { class: 'row' }, A.btn(it[1], function () { A.closeModal(); if (it[0] === 'location') return A.ask('موقع', [{ k: 'lat', label: 'خط العرض' }, { k: 'lng', label: 'خط الطول' }, { k: 'n', label: 'الاسم' }]).then(function (v) { if (v) return A.call('chat/send', { chatId: id, body: base({ kind: 'location', lat: +v.lat, lng: +v.lng, locName: v.n }) }).then(afterSend) }); if (it[0] === 'contact') return A.ask('جهة اتصال', [{ k: 'n', label: 'الاسم' }, { k: 'p', label: 'الرقم' }]).then(function (v) { if (v) return A.call('chat/send', { chatId: id, body: base({ kind: 'contact', contactName: v.n, contactPhone: v.p }) }).then(afterSend) }); return A.ask('استطلاع', [{ k: 'n', label: 'السؤال' }, { k: 'o', label: 'الخيارات (سطر لكل خيار)', type: 'textarea' }]).then(function (v) { if (v) return A.call('chat/send', { chatId: id, body: base({ kind: 'poll', pollName: v.n, pollOptions: v.o.split('\n').map(function (x) { return x.trim() }).filter(Boolean) }) }).then(afterSend) }) })) })))
  }
  // ── أحداث لحظية (long-poll) ──
  var ac = null, stopped = false
  function loop() {
    if (stopped || ctx.dead) return
    ac = new AbortController()
    A.api('events', { query: { cursor: S.cursor, w: 20 }, signal: ac.signal }).then(function (r) {
      if (stopped || ctx.dead) return
      if (r.success === false) return setTimeout(loop, r.code === 'abort' ? 0 : 4000)
      S.cursor = r.cursor || S.cursor; (r.events || []).forEach(onEvent); setTimeout(loop, 50)
    })
  }
  function onEvent(e) {
    if (e.num !== id) return
    if (e.k === 'msg') {
      var inCur = S.cur && S.cur.jid === e.jid
      if (e.chat) { var i = S.chats.findIndex(function (c) { return c.jid === e.jid }); if (i >= 0) S.chats.splice(i, 1); S.chats.unshift(Object.assign({}, e.chat, { unread: inCur ? 0 : e.chat.unread })); S.chats.sort(function (a, b) { return (b.pinned - a.pinned) || (b.ts - a.ts) }); drawChats() } else loadChats()
      if (inCur && e.msg && !S.msgs.some(function (x) { return x.id === e.msg.id })) { S.msgs.push(e.msg); drawMsgs('keep') }
    } else if (e.k === 'status' && S.cur && S.cur.jid === e.jid) { S.msgs.forEach(function (m) { if (m.id === e.id) m.status = e.status }); drawMsgs('keep') }
    else if (e.k === 'revoke' || e.k === 'edit' || e.k === 'react') { if (S.cur) load() }
    else if (e.k === 'chat') loadChats()
    else if (e.k === 'presence' && S.cur && S.cur.jid === e.jid && subEl) subEl.textContent = e.p === 'composing' ? 'يكتب…' : e.p === 'recording' ? 'يسجّل…' : e.p === 'available' ? 'متصل' : ''
  }
  ctx.cleanup.push(function () { stopped = true; if (ac) ac.abort() })
  open().then(function (ok) { if (!ok) return; loadChats().then(function () { S.cursor = 0; loop() }) })
}
})()
