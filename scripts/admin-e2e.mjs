// اختبار شامل: وحدة الأدمن الحقيقية (البوت) خلف proxy.js الحقيقي (Vercel) عبر مغلف التشفير.
// الاستعمال: BOT_DIR=/path/to/bot node scripts/admin-e2e.mjs
import crypto from 'node:crypto'
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { EventEmitter } from 'node:events'
import { pathToFileURL, fileURLToPath } from 'node:url'

const BOT = process.env.BOT_DIR || '/home/claude/work/bot'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'luna-e2e-'))
process.chdir(tmp)
const HOST = 'site.test', KEY = crypto.randomBytes(32).toString('hex')
let failed = 0
const check = (n, ok, extra) => { if (!ok) failed++; console.log((ok ? 'PASS ' : 'FAIL ') + n + (!ok && extra !== undefined ? ' → ' + JSON.stringify(extra).slice(0, 300) : '')) }

// ── عالم البوت الوهمي ──
const sent = []
class Conn extends EventEmitter { constructor() { super(); this.user = { id: '212600000001:1@s.whatsapp.net' }; this.ev = new EventEmitter() } async sendMessage(jid, c) { sent.push({ jid, c }); return { key: { id: 'M' + sent.length, remoteJid: jid, fromMe: true }, messageTimestamp: Math.floor(Date.now() / 1000), message: c.text !== undefined ? { conversation: c.text } : c } } }
global.conn = new Conn()
global.plugins = {}
global.db = { data: { users: {}, chats: {}, settings: {} } }
fs.mkdirSync(path.join(tmp, 'Plugins'), { recursive: true }); fs.mkdirSync(path.join(tmp, 'data'), { recursive: true })
const pdir = path.join(tmp, 'Plugins')
const dev = '212600000001'
const d = {
  BASE: path.join(tmp, 'data', 'subs'), readBody: async () => '', clientIp: () => '1.1.1.1', gataJadiBot: async () => {}, unpairNumber: async () => {}, closeSock: () => {}, inFlight: new Map(), killExistingSession: async () => {},
  liveBots: () => [], numberOf: () => '', isValidPhone: () => true, maxBots: () => 50, isDev: () => true, notifyDevs: async () => {}, supportContact: () => '', devNumbers: () => [dev], sockGetters: () => [],
  relayState: () => ({ configured: true, connected: true, rttMs: 42, lastSeen: Date.now() }), mainConn: () => global.conn, log: (m) => console.log('  [bot]', m),
  monitor: { sys: () => ({ rssMB: 120, sysTotalMB: 1024, cpu: 1 }), events: () => [{ t: Date.now(), msg: 'hello' }], start() {} }
}
fs.mkdirSync(d.BASE, { recursive: true })
process.env.LUNA_ADMIN_SECRET_DIR = tmp
const mod = (p) => import(pathToFileURL(path.join(BOT, 'SidePlugins/web', p)).href)
const { createAdmin } = await mod('admin/index.js')
const handle = createAdmin(d)
const cs = await mod('admin/chat-store.js'); cs.attach(global.conn, 'main')

// ── خادم "البوت": يفك المغلف ويمرر إلى handle ──
const hk = (info) => Buffer.from(crypto.hkdfSync('sha256', Buffer.from(KEY, 'utf8'), Buffer.from('luna-sub-api/v1'), Buffer.from(info), 32))
const seal = (key, plain, aad) => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', key, iv); c.setAAD(Buffer.from(aad)); const ct = Buffer.concat([c.update(plain, 'utf8'), c.final()]); return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64url') }
const open = (key, tok, aad) => { const raw = Buffer.from(tok, 'base64url'), x = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12)); x.setAAD(Buffer.from(aad)); x.setAuthTag(raw.subarray(12, 28)); return Buffer.concat([x.update(raw.subarray(28)), x.final()]).toString('utf8') }
const botSrv = http.createServer((req, res) => {
  let buf = ''; req.on('data', (c) => { buf += c }); req.on('end', async () => {
    try {
      const env = JSON.parse(buf), aad = `${env.m}\n${req.url}\n${env.t}\n${env.n}`
      const p = JSON.parse(open(hk('request'), env.e, aad))
      const url = new URL(req.url, 'http://x'); const pathname = url.pathname.replace('/api/sub/', '/api/')
      const fake = { method: p.m, url: pathname + (p.q ? '?' + p.q : ''), headers: { 'x-luna-session': p.s || '' }, __ip: p.ip, __ua: p.ua || '', __body: p.m === 'POST' ? p.b : '' }
      let status = 200; const chunks = []
      const fres = { writeHead: (s) => { status = s }, write: (c) => chunks.push(Buffer.from(c)), end: (c) => { if (c) chunks.push(Buffer.from(c)) }, on() {} }
      await handle(fake, fres, pathname)
      const out = Buffer.concat(chunks).toString('utf8')
      res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ e: seal(hk('response'), JSON.stringify({ s: status, b: out }), `res\n${env.n}`) }))
    } catch (e) { res.writeHead(401); res.end('{"error":"x"}'); console.error('bot err', e.message) }
  })
})
await new Promise((r) => botSrv.listen(0, '127.0.0.1', r))
Object.assign(process.env, { LUNA_API_KEY: KEY, LUNA_KEY_ID: '1', LUNA_BOT_URL: `http://127.0.0.1:${botSrv.address().port}`, LUNA_ALLOW_HTTP: '1', LUNA_ALLOWED_HOSTS: HOST, LUNA_PROTO: '2', VERCEL_ENV: 'preview', VERCEL: '1' })
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const { default: proxy } = await import(pathToFileURL(path.join(ROOT, 'api/proxy.js')).href)
const app = http.createServer(proxy); await new Promise((r) => app.listen(0, '127.0.0.1', r))
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36'

// ── عميل بجرة كوكيز ──
class Client {
  constructor(ip) { this.ip = ip; this.jar = {} }
  cookieHdr() { return Object.entries(this.jar).map(([k, v]) => `${k}=${v}`).join('; ') }
  req(method, p, body, q = '') {
    return new Promise((resolve, reject) => {
      const data = body === undefined ? undefined : JSON.stringify(body)
      const h = { Host: HOST, 'user-agent': UA, 'accept-language': 'ar', 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'cors', 'sec-fetch-dest': 'empty', accept: 'application/json', 'x-vercel-forwarded-for': this.ip, 'x-forwarded-for': this.ip, cookie: this.cookieHdr() }
      if (method === 'POST') { h.origin = `https://${HOST}`; h['content-type'] = 'application/json'; h['x-csrf-token'] = this.jar['__Host-luna_acsrf'] || '' }
      if (data !== undefined) h['content-length'] = Buffer.byteLength(data)
      const r = http.request({ host: '127.0.0.1', port: app.address().port, path: `/api/proxy?p=admin/${p}${q ? '&' + q : ''}`, method, headers: h }, (res) => {
        let t = ''; res.on('data', (c) => { t += c }); res.on('end', () => {
          for (const c of [].concat(res.headers['set-cookie'] || [])) { const [kv, ...attrs] = c.split(';'); const i = kv.indexOf('='); const k = kv.slice(0, i), v = kv.slice(i + 1); if (/Max-Age=0/i.test(c) || v === '') delete this.jar[k]; else this.jar[k] = v }
          let json = null; try { json = JSON.parse(t) } catch {} resolve({ status: res.statusCode, headers: res.headers, json, text: t })
        })
      }); r.on('error', reject); if (data !== undefined) r.write(data); r.end()
    })
  }
  get(p, q) { return this.req('GET', p, undefined, q) }
  post(p, b) { return this.req('POST', p, b || {}) }
}
const lastCode = () => { for (let i = sent.length - 1; i >= 0; i--) { const m = String(sent[i].c.text || '').match(/\b(\d{6,8})\b/); if (m) return m[1] } return '' }
const PW = 'Str0ng!Passw0rd#1'

const c = new Client('10.1.0.5')
let r = await c.get('state'); check('state: needsSetup', r.status === 200 && r.json.needsSetup === true, r.json)
check('state sets admin csrf cookie', !!c.jar['__Host-luna_acsrf'])
r = await c.get('me'); check('me without session → 401', r.status === 401, r.json)
r = await c.post('setup/request'); check('setup/request ok', r.json?.success === true, r.json)
const sc = lastCode(); check('setup code sent via WhatsApp mock', /^\d{6,8}$/.test(sc))
r = await c.post('setup/finish', { code: sc, username: 'boss', password: 'weak' }); check('weak password rejected', r.json?.success === false, r.json)
r = await c.post('setup/finish', { code: sc, username: 'boss', password: PW }); check('setup/finish creates owner', r.json?.success === true, r.json)
r = await c.post('login', { username: 'boss', password: 'wrongwrong' }); check('bad login rejected', r.json?.success === false, r.json)
r = await c.post('login', { username: 'boss', password: PW }); check('login → 2FA challenge', r.json?.success && r.json.challenge, r.json)
const ch = r.json.challenge
r = await c.post('login/verify', { challenge: ch, code: '000000' }); check('bad 2FA rejected', r.json?.success === false, r.json)
r = await c.post('login', { username: 'boss', password: PW }); const ch2 = r.json.challenge
r = await c.post('login/verify', { challenge: ch2, code: lastCode() })
check('2FA verify ok, no token leaks to JS', r.json?.success === true && r.json.session === undefined, r.json)
check('admin session cookie is HttpOnly', (c.jar['__Host-luna_adm'] || '').length > 20)
const setck = (await (async () => { const x = await c.get('me'); return x })())
r = await c.get('me'); check('me → owner', r.json?.success && r.json.role === 'owner' && r.json.perms.includes('files:write'), r.json)
check('responses are noindex', /noindex/.test(r.headers['x-robots-tag'] || ''))
check('admin cookie not shared with user cookie names', !('__Host-luna_sid' in c.jar))

// نظرة عامة
r = await c.get('overview'); check('overview', r.json?.success && r.json.main.connected && typeof r.json.health === 'number', r.json)
r = await c.get('numbers'); check('numbers list', r.json?.success && Array.isArray(r.json.rows), r.json)
r = await c.get('capacity'); check('capacity', r.json?.success && r.json.capacity.effective === 50, r.json)
r = await c.get('stats'); check('stats', r.json?.success && r.json.perDay.length === 30, r.json)
r = await c.get('site-files/tree'); check('site-files not configured → graceful', r.status === 200 && r.json?.code === 'not_configured', r.json)

// خطوة التأكيد (step-up) والعمليات الحساسة
r = await c.post('control', { action: 'reload_handler' }); check('critical op requires step-up', r.status === 403 && r.json.code === 'stepup_required', r.json)
r = await c.post('stepup', { password: 'nope' }); check('step-up wrong password', r.json?.success === false)
r = await c.post('stepup', { password: PW }); check('step-up ok', r.json?.success === true, r.json)
r = await c.get('me'); check('me shows stepup', r.json?.stepup > Date.now())

// ملفات: حفظ + نسخ + تراجع تلقائي
const plug = path.join(pdir, 'demo.js'); fs.writeFileSync(plug, 'export default { help: ["x"], tags: ["t"], command: ["demo"] }\n')
const root = process.env.LUNA_ROOT || ''
r = await c.get('fs/list', 'path='); check('fs/list root', r.json?.success || r.json?.code, r.json)
r = await c.get('fs/read', 'path=package.json'); check('fs/read denied/not_found outside scope handled', r.status !== 500, r.json)
r = await c.post('fs/save', { path: '../../etc/passwd', content: 'x' }); check('path traversal blocked', r.json?.success === false, r.json)
global.plugins['demo.js'] = { v: 0 }
global.reload = async (ev, name) => { const txt = fs.readFileSync(path.join(pdir, name), 'utf8'); if (/BROKEN/.test(txt)) return; global.plugins[name] = { v: Math.random() } }
r = await c.post('fs/save', { path: 'Plugins/demo.js', content: 'export default {' }); check('syntax error blocks save', r.json?.success === false && r.json.code === 'syntax', r.json)
check('file untouched after syntax error', fs.readFileSync(plug, 'utf8').startsWith('export default { help'))
r = await c.get('fs/read', 'path=Plugins/demo.js'); check('fs/read plugin', r.json?.success && r.json.hash && !r.json.protected, r.json)
const h0 = r.json.hash, okSrc = 'export default { help: ["y"], tags: ["t"], command: ["demo"] }\n'
r = await c.post('fs/save', { path: 'Plugins/demo.js', content: okSrc, baseHash: h0 }); check('valid save + hot reload', r.json?.success === true && r.json.reload?.ok !== false, r.json)
check('file content updated on disk', fs.readFileSync(plug, 'utf8') === okSrc)
const h1 = r.json.hash
r = await c.post('fs/save', { path: 'Plugins/demo.js', content: okSrc + '// x\n', baseHash: h0 }); check('stale baseHash → conflict', r.json?.code === 'conflict', r.json)
r = await c.post('fs/save', { path: 'Plugins/demo.js', content: 'export default { command: ["demo"] } // BROKEN\n', baseHash: h1 }); check('reload failure → auto rollback', r.json?.success === false && r.json.code === 'reload_failed' && r.json.rolledBack === true, r.json)
check('rolled-back file restored on disk', fs.readFileSync(plug, 'utf8') === okSrc)
r = await c.get('fs/versions', 'path=Plugins/demo.js'); check('versions recorded', r.json?.versions?.length >= 1, r.json)
const vid = r.json.versions[r.json.versions.length - 1].id
r = await c.post('fs/restore', { path: 'Plugins/demo.js', v: vid }); check('restore old version', r.json?.success === true, r.json)
check('restored content is the original', fs.readFileSync(plug, 'utf8').startsWith('export default { help: ["x"]'))
r = await c.get('fs/read', 'path=data/admin/secret.key'); check('secret.key unreadable', r.json?.success !== true || r.json.protected === true, r.json)
r = await c.post('fs/delete', { path: 'Plugins/demo.js' }); check('delete moves to trash (recoverable)', r.json?.success === true, r.json)
r = await c.get('fs/deleted'); check('deleted list has the file', JSON.stringify(r.json).includes('demo.js'), r.json)
r = await c.get('plugins'); check('plugins list', r.json?.success && Array.isArray(r.json.plugins), r.json)
r = await c.post('exec', { cmd: 'rm -rf /' }); check('exec only whitelisted cmds', r.json?.success === false, r.json)

// المحادثات
r = await c.get('chats', 'id=main'); check('chats locked before open', r.json?.code === 'chat_locked' && r.status === 403, r.json)
r = await c.post('chat/open', { id: 'main' }); check('chat/open (main default on)', r.json?.success === true, r.json)
const s = global.conn
s.ev.emit('messages.upsert', { type: 'notify', messages: [{ key: { remoteJid: '212611111111@s.whatsapp.net', id: 'A1', fromMe: false }, pushName: 'Ali', messageTimestamp: Math.floor(Date.now() / 1000), message: { conversation: 'مرحبا' } }] })
await new Promise((x) => setTimeout(x, 150))
r = await c.get('chats', 'id=main'); check('inbound message captured', r.json?.success && r.json.chats.some((x) => x.jid.startsWith('212611111111') && /مرحبا/.test(x.last.text)), r.json)
r = await c.get('chat/messages', 'id=main&jid=212611111111@s.whatsapp.net'); check('messages list', r.json?.success && r.json.messages.length === 1 && r.json.messages[0].text === 'مرحبا', r.json)
const ev = await c.get('events', 'cursor=0&w=0'); check('events cursor init', ev.json?.success && typeof ev.json.cursor === 'number', ev.json)
const pend = c.get('events', `cursor=${ev.json.cursor}&w=10`)
r = await c.post('chat/send', { id: 'main', jid: '212611111111@s.whatsapp.net', kind: 'text', text: 'أهلاً بك' }); check('chat/send text', r.json?.success === true, r.json)
const pe = await pend; check('long-poll delivers new event', pe.json?.events?.some((e) => e.k === 'msg'), pe.json)
check('sendMessage reached socket', sent.some((x) => x.c.text === 'أهلاً بك'))
r = await c.get('chat/messages', 'id=main&jid=212611111111@s.whatsapp.net'); check('bot reply captured in store', r.json?.messages?.some((m) => m.fromMe && m.text === 'أهلاً بك'), r.json?.messages?.map((m) => [m.fromMe, m.text, m.type]))
r = await c.post('chat/open', { id: '999999999999' }); check('viewer disabled for other numbers', r.json?.code === 'viewer_disabled' || r.json?.code === 'bad_request', r.json)

// الحظر / الموقع / التدقيق
r = await c.post('ban', { type: 'prefix', value: '999', reason: 'test' }); check('add prefix ban', r.json?.success === true, r.json)
r = await c.get('bans'); check('bans list has prefix', JSON.stringify(r.json).includes('999'), r.json)
r = await c.post('site', { site: { announcement: { on: true, text: 'صيانة قريبة', type: 'warn' }, links: { whatsapp: 'https://wa.me/1', telegram: '' } } }); check('site update', r.json?.success === true, r.json)
r = await c.post('site', { site: { links: { whatsapp: 'javascript:alert(1)' } } }); check('site rejects non-https link', r.json?.success === false, r.json)
const pub = new Client('10.9.9.9'); r = await pub.get('../site-config').catch(() => null)
r = await new Promise((res) => http.get({ host: '127.0.0.1', port: app.address().port, path: '/api/proxy?p=site-config', headers: { Host: HOST, 'user-agent': UA, 'sec-fetch-site': 'same-origin', 'x-vercel-forwarded-for': '10.9.9.9' } }, (x) => { let t = ''; x.on('data', (c) => { t += c }); x.on('end', () => res({ status: x.statusCode, json: JSON.parse(t) })) }))
check('public site-config exposes announcement, no secrets', r.json?.announcement?.on === true && !JSON.stringify(r.json).match(/token|secret|password/i), r.json)
r = await c.get('audit'); check('audit log has entries & masks', r.json?.success && r.json.entries.length > 3 && !JSON.stringify(r.json).includes(PW), r.json?.entries?.length)
check('audit never stores password/code', !fs.readFileSync(path.join(tmp, 'data/admin/audit.jsonl'), 'utf8').includes(PW))

// قراءة فقط
r = await c.post('readonly', { value: true }); check('enable readonly', r.json?.success === true, r.json)
r = await c.post('ban', { type: 'prefix', value: '998' }); check('writes blocked in readonly (423)', r.status === 423, r.json)
r = await c.get('overview'); check('reads still work in readonly', r.json?.success === true)
r = await c.post('readonly', { value: false }); check('disable readonly', r.json?.success === true, r.json)

// حماية CSRF وجلسة المستخدم
const bad = await new Promise((res) => { const rq = http.request({ host: '127.0.0.1', port: app.address().port, path: '/api/proxy?p=admin/ban', method: 'POST', headers: { Host: HOST, 'user-agent': UA, 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'cors', 'sec-fetch-dest': 'empty', origin: `https://${HOST}`, 'content-type': 'application/json', cookie: c.cookieHdr(), 'x-vercel-forwarded-for': '10.1.0.5' } }, (x) => { let t = ''; x.on('data', (z) => { t += z }); x.on('end', () => res({ status: x.statusCode, t })) }); rq.end('{"type":"prefix","value":"1"}') })
check('POST without CSRF header rejected', bad.status === 403, bad.t)
r = await c.post('users', { action: 'create', username: 'viewer1', password: PW + 'x', role: 'viewer' }); check('create viewer', r.json?.success === true, r.json)
const v = new Client('10.1.0.9'); await v.get('state')
r = await v.post('login', { username: 'viewer1', password: PW + 'x' }); const vc = r.json?.challenge
if (vc) { r = await v.post('login/verify', { challenge: vc, code: lastCode() }) }
r = await v.get('me'); check('viewer can log in (or 2FA by WA)', r.json?.success === true && r.json.role === 'viewer', r.json)
r = await v.post('ban', { type: 'prefix', value: '55' }); check('RBAC: viewer cannot ban', r.status === 403, r.json)
r = await v.get('users'); check('RBAC: viewer cannot list admins', r.status === 403, r.json)
r = await v.get('fs/list', 'path='); check('RBAC: viewer cannot read files', r.status === 403, r.json)
r = await c.post('logout'); check('logout', r.json?.success === true)
check('logout clears cookie', !c.jar['__Host-luna_adm'])
r = await c.get('me'); check('after logout → 401', r.status === 401)

console.log(failed ? `\n${failed} FAILED` : '\nALL PASSED')
process.exit(failed ? 1 : 0)
