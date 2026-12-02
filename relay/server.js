// LUNA Reverse Relay — الخادم العام (يُستضاف على خدمة تدعم WebSocket دائم: Render / Railway / Fly / VPS)
// Vercel (callBot) ──HTTPS POST /api/sub/*──▶ Relay ──WebSocket (يفتحه Pingless للخارج)──▶ Pingless
// المغلّف المشفّر AES-256-GCM يبقى كما هو من Vercel حتى البوت؛ الـRelay لا يملك مفتاح API ولا يفك التشفير.
import http from 'node:http'
import crypto from 'node:crypto'
import fs from 'node:fs'
import { WebSocketServer } from 'ws'

// تحميل relay/.env (إن وُجد) دون استبدال متغيرات البيئة الموجودة
try {
  for (const line of fs.readFileSync(new URL('./.env', import.meta.url), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i)
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '')
  }
} catch {}

// RELAY_TOKEN من متغيرات البيئة فقط (لا قراءة أسرار من ملف). LUNA_ALLOW_FILE_SECRETS=1 للتوافق المؤقت.
try {
  if (process.env.LUNA_ALLOW_FILE_SECRETS === '1') {
    const cfg = JSON.parse(fs.readFileSync(new URL('./relay.config.json', import.meta.url), 'utf8'))
    if (!process.env.RELAY_TOKEN && cfg.token) process.env.RELAY_TOKEN = String(cfg.token)
  }
} catch {}

const PORT = Number(process.env.PORT) || 8080
const TOKEN = String(process.env.RELAY_TOKEN || '').trim()
const REQ_TIMEOUT_MS = Number(process.env.RELAY_REQ_TIMEOUT_MS) || 58_000
const WAIT_BRIDGE_MS = Number(process.env.RELAY_WAIT_BRIDGE_MS) || 6_000
const PING_MS = Number(process.env.RELAY_PING_MS) || 15_000
const MAX_PENDING = Number(process.env.RELAY_MAX_PENDING) || 200
const MAX_BODY = Math.min(Math.max(Number(process.env.RELAY_MAX_BODY) || 262_144, 65_536), 1_048_576)
const WS_PATH = '/relay/connect'
const WS_BUFFER_HIGH = 1 << 20

if (TOKEN.length < 32) {
  console.error('[relay] RELAY_TOKEN مفقود أو أقصر من 32 حرفاً. أنشئه بالأمر: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"')
  process.exit(1)
}

const sha = (s) => crypto.createHash('sha256').update(String(s)).digest()
const tokenOk = (v) => crypto.timingSafeEqual(sha(v), sha(TOKEN))
const log = (...a) => console.log('[relay]', ...a)

let bridge = null // { ws, since, alive }
const pending = new Map() // id -> { res, timer, headSent, paused }
const waiters = new Set()

const json = (res, status, obj, headers = {}) => {
  if (res.headersSent) { try { res.destroy() } catch {} return }
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers })
  res.end(JSON.stringify(obj))
}

const bridgeUp = () => bridge && bridge.ws.readyState === 1

function sendFrame(obj) {
  if (!bridgeUp()) return false
  try { bridge.ws.send(JSON.stringify(obj)); return true } catch { return false }
}

function finish(id) {
  const p = pending.get(id)
  if (!p) return null
  clearTimeout(p.timer)
  pending.delete(id)
  return p
}

function waitForBridge(ms) {
  if (bridgeUp()) return Promise.resolve(true)
  return new Promise((resolve) => {
    const w = { done: (ok) => { clearTimeout(w.t); waiters.delete(w); resolve(ok) } }
    w.t = setTimeout(() => w.done(false), ms)
    waiters.add(w)
  })
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    req.on('data', (c) => {
      size += c.length
      if (size > MAX_BODY) { reject(Object.assign(new Error('too large'), { code: 'too_large' })); req.destroy(); return }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
    req.on('aborted', () => reject(new Error('aborted')))
  })
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', 'http://x')
    if (url.pathname === '/healthz') {
      return json(res, 200, { ok: true, bridge: bridgeUp(), pending: pending.size, since: bridge ? bridge.since : null })
    }
    if (url.pathname !== '/api/sub' && !url.pathname.startsWith('/api/sub/')) return json(res, 404, { success: false, error: 'Not found' })
    if (req.method !== 'POST') return json(res, 405, { success: false, error: 'method_not_allowed' }, { Allow: 'POST' })
    if (pending.size >= MAX_PENDING) return json(res, 503, { success: false, error: 'busy' }, { 'Retry-After': '5' })

    let body
    try { body = await readBody(req) } catch (e) { return json(res, e?.code === 'too_large' ? 413 : 400, { success: false, error: 'bad_request' }) }

    if (!(await waitForBridge(WAIT_BRIDGE_MS))) return json(res, 503, { success: false, error: 'bot_offline' }, { 'Retry-After': '10' })

    const id = crypto.randomUUID()
    const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'unknown'
    const entry = { res, headSent: false, paused: false, timer: null }
    entry.timer = setTimeout(() => {
      if (!finish(id)) return
      sendFrame({ t: 'cancel', id })
      json(res, 504, { success: false, error: 'timeout' })
    }, REQ_TIMEOUT_MS)
    pending.set(id, entry)

    res.on('close', () => {
      if (!res.writableEnded && finish(id)) sendFrame({ t: 'cancel', id })
    })
    res.on('drain', () => { if (entry.paused) { entry.paused = false; sendFrame({ t: 'resume', id }) } })

    const ok = sendFrame({
      t: 'req', id, method: req.method, path: url.pathname + url.search, ip,
      ct: String(req.headers['content-type'] || 'application/json'),
      body: body.toString('base64')
    })
    if (!ok) { finish(id); return json(res, 503, { success: false, error: 'bot_offline' }, { 'Retry-After': '10' }) }
  } catch (e) {
    console.error('[relay] handler error:', e?.message || e)
    json(res, 500, { success: false, error: 'server_error' })
  }
})

const wss = new WebSocketServer({ noServer: true, maxPayload: 4 * 1024 * 1024, perMessageDeflate: false })

server.on('upgrade', (req, socket, head) => {
  const url = new URL(req.url || '/', 'http://x')
  const auth = String(req.headers.authorization || '')
  if (url.pathname !== WS_PATH || !auth.startsWith('Bearer ') || !tokenOk(auth.slice(7))) {
    socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
    return socket.destroy()
  }
  wss.handleUpgrade(req, socket, head, (ws) => wss.emit('connection', ws, req))
})

function failAll(code, status) {
  for (const id of [...pending.keys()]) {
    const p = finish(id)
    if (!p) continue
    if (p.headSent) { try { p.res.destroy() } catch {} } else json(p.res, status, { success: false, error: code })
  }
}

wss.on('connection', (ws, req) => {
  if (bridge && bridge.ws !== ws) {
    log('جسر جديد يستبدل القديم')
    const old = bridge.ws
    bridge = null
    failAll('bridge_replaced', 503)
    try { old.close(4000, 'replaced') } catch {}
    setTimeout(() => { try { old.terminate() } catch {} }, 2000).unref()
  }
  const me = { ws, since: new Date().toISOString(), alive: true }
  bridge = me
  log('Pingless متصل —', req.socket.remoteAddress)
  for (const w of [...waiters]) w.done(true)

  ws.on('pong', () => { me.alive = true })
  ws.on('message', (raw, isBinary) => {
    me.alive = true
    if (isBinary) return
    let m
    try { m = JSON.parse(raw.toString('utf8')) } catch { return }
    if (!m || typeof m.t !== 'string') return
    if (m.t === 'hb') return sendFrame({ t: 'hb_ack', n: m.n })
    const p = pending.get(m.id)
    if (!p) return
    const res = p.res
    if (m.t === 'head') {
      p.headSent = true
      res.writeHead(Number(m.status) || 502, { 'Content-Type': String(m.ct || 'application/json; charset=utf-8'), 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
    } else if (m.t === 'data') {
      if (!p.headSent) return
      const ok = res.write(Buffer.from(String(m.d || ''), 'base64'))
      if (!ok && !p.paused) { p.paused = true; sendFrame({ t: 'pause', id: m.id }) }
    } else if (m.t === 'end') {
      finish(m.id)
      res.end()
    } else if (m.t === 'err') {
      finish(m.id)
      if (p.headSent) { try { res.destroy() } catch {} } else json(res, 502, { success: false, error: 'upstream_error' })
    }
  })
  ws.on('close', () => {
    if (bridge === me) {
      bridge = null
      log('انقطع جسر Pingless')
      failAll('bridge_lost', 502)
    }
  })
  ws.on('error', (e) => log('ws error:', e?.message || e))
})

setInterval(() => {
  if (!bridge) return
  if (!bridge.alive) { log('جسر ميت (لا pong) — إنهاؤه'); try { bridge.ws.terminate() } catch {} return }
  bridge.alive = false
  try { bridge.ws.ping() } catch {}
}, PING_MS).unref()

server.requestTimeout = 30_000
server.headersTimeout = 15_000
server.listen(PORT, '0.0.0.0', () => log(`يعمل على المنفذ ${PORT} — ws: ${WS_PATH} — http: /api/sub/*`))

const shutdown = () => { try { wss.close() } catch {} server.close(() => process.exit(0)); setTimeout(() => process.exit(0), 3000).unref() }
process.on('SIGTERM', shutdown)
process.on('SIGINT', shutdown)
