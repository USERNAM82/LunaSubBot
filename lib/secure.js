import './secrets.js'
import crypto from 'node:crypto'
import https from 'node:https'
import http from 'node:http'
import { claim } from './store.js'

const b64u = (buf) => Buffer.from(buf).toString('base64url')
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')
const err = (code, msg) => Object.assign(new Error(msg || code), { code })

const REVOKED_KEY_HASHES = new Set(['72e76f602eeff37b00370ad4359c2c7c0ef433ae2cf76f0eb2e1d9a3dd81b7f2'])
const SALT = Buffer.from('luna-sub-api/v1')
const MAX_RESPONSE = 8 * 1024 * 1024

export const DEFAULT_BOT_URL = 'https://lunabot.hidenplay.net'
export const getBotUrl = () => String(process.env.LUNA_BOT_URL || '').trim() || DEFAULT_BOT_URL
export const protoVersion = () => (String(process.env.LUNA_PROTO || '') === '2' ? 2 : 1)

const kidOf = (v, fallback) => (/^[A-Za-z0-9_-]{1,16}$/.test(String(v || '').trim()) ? String(v).trim() : fallback)

function readKey(v) {
  const k = String(v || '').trim()
  if (k.length < 32) return ''
  if (REVOKED_KEY_HASHES.has(sha(k))) return ''
  return k
}

let cache = null

function ring() {
  const active = readKey(process.env.LUNA_API_KEY)
  if (!active) throw err('config', 'LUNA_API_KEY missing or invalid')
  const entries = [{ kid: kidOf(process.env.LUNA_KEY_ID, '1'), raw: active }]
  const prev = readKey(process.env.LUNA_API_KEY_PREV)
  if (prev && prev !== active) {
    const pk = kidOf(process.env.LUNA_KEY_ID_PREV, '0')
    if (pk !== entries[0].kid) entries.push({ kid: pk, raw: prev })
  }
  const sig = entries.map((e) => e.kid + ':' + sha(e.raw)).join('|')
  if (cache && cache.sig === sig) return cache.list
  const list = entries.map((e) => {
    const ikm = Buffer.from(e.raw, 'utf8')
    const hk = (info) => Buffer.from(crypto.hkdfSync('sha256', ikm, SALT, Buffer.from(info), 32))
    return { kid: e.kid, req: hk('request'), res: hk('response'), cookie: hk('cookie'), csrf: hk('csrf'), ident: hk('ident') }
  })
  cache = { sig, list }
  return list
}

export function keyConfigured() {
  try { return ring().length > 0 } catch { return false }
}

export const activeKid = () => ring()[0].kid

export function safeEqual(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest()
  const y = crypto.createHash('sha256').update(String(b)).digest()
  return crypto.timingSafeEqual(x, y)
}

export const identHash = (value) => b64u(crypto.createHmac('sha256', ring()[0].ident).update(String(value)).digest()).slice(0, 22)

const recentIvs = new Set()
function freshIv() {
  for (;;) {
    const iv = crypto.randomBytes(12)
    const h = iv.toString('hex')
    if (recentIvs.has(h)) continue
    recentIvs.add(h)
    if (recentIvs.size > 8192) recentIvs.delete(recentIvs.values().next().value)
    return iv
  }
}

function seal(key, plain, aad) {
  const iv = freshIv()
  const c = crypto.createCipheriv('aes-256-gcm', key, iv)
  c.setAAD(Buffer.from(aad))
  const ct = Buffer.concat([c.update(plain, 'utf8'), c.final()])
  return b64u(Buffer.concat([iv, c.getAuthTag(), ct]))
}

function open(key, token, aad) {
  const raw = Buffer.from(String(token), 'base64url')
  if (raw.length < 29) throw new Error('short')
  const d = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12))
  d.setAAD(Buffer.from(aad))
  d.setAuthTag(raw.subarray(12, 28))
  return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8')
}

function transport(u, bodyStr, timeoutMs) {
  return new Promise((resolve, reject) => {
    const mod = u.protocol === 'https:' ? https : http
    const opts = {
      protocol: u.protocol,
      hostname: u.hostname,
      port: u.port || undefined,
      path: u.pathname + u.search,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(bodyStr), Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs)
    }
    if (u.protocol === 'https:') {
      opts.agent = agent
      opts.minVersion = 'TLSv1.2'
      opts.rejectUnauthorized = true
    }
    const req = mod.request(opts, (res) => {
      const chunks = []
      let size = 0
      res.on('data', (c) => {
        size += c.length
        if (size > MAX_RESPONSE) { req.destroy(err('protocol', 'upstream response too large')); return }
        chunks.push(c)
      })
      res.on('end', () => resolve({ status: res.statusCode || 0, location: res.headers.location || '', text: Buffer.concat(chunks).toString('utf8') }))
      res.on('error', reject)
    })
    req.on('error', reject)
    req.end(bodyStr)
  })
}

const agent = new https.Agent({ keepAlive: true, maxSockets: 32, minVersion: 'TLSv1.2' })

export function insecureAllowed() {
  return String(process.env.LUNA_ALLOW_HTTP || '') === '1' && process.env.VERCEL_ENV !== 'production'
}

export function validBotUrl(raw) {
  try {
    const u = new URL(raw)
    if (u.username || u.password || u.hash) return false
    if (u.protocol === 'https:') return true
    return u.protocol === 'http:' && insecureAllowed()
  } catch { return false }
}

export async function callBot({ botUrl, path, method, body, session, ip, query, ua, timeoutMs = 55_000 }) {
  if (!validBotUrl(botUrl)) throw err('config', 'bot url must be https')
  const keys = ring()
  const active = keys[0]
  const proto = protoVersion()
  const ts = String(Date.now())
  let nonce = ''
  for (let i = 0; i < 3; i++) {
    nonce = crypto.randomBytes(16).toString('hex')
    if (await claim('nn:' + nonce, 180)) break
  }
  const payload = JSON.stringify({ m: method, b: body ?? '', s: session || '', ip: ip || '', q: query || '', ...(ua ? { ua } : {}) })
  const aad = proto === 2 ? `${method}\n${path}\n${ts}\n${nonce}` : `${path}\n${ts}\n${nonce}`
  const e = seal(active.req, payload, aad)
  const envelope = proto === 2 ? { t: ts, n: nonce, e, k: active.kid, v: 2, m: method } : { t: ts, n: nonce, e }
  const target = new URL(String(botUrl).replace(/\/+$/, '') + path)
  let r
  try {
    r = await transport(target, JSON.stringify(envelope), timeoutMs)
  } catch (x) {
    if (x?.code && ['config', 'protocol'].includes(x.code)) throw x
    throw err(x?.name === 'TimeoutError' || x?.name === 'AbortError' || x?.code === 'ABORT_ERR' ? 'timeout' : 'network', x?.cause?.code || x?.code || 'network')
  }
  if (r.status >= 300 && r.status < 400) throw err('redirect', `upstream redirected (${r.status})`)
  let env
  try { env = JSON.parse(r.text) } catch { throw err('protocol', `non-JSON upstream response (HTTP ${r.status})`) }
  if (!env || typeof env.e !== 'string') throw err(r.status === 401 ? 'auth' : 'protocol', `upstream HTTP ${r.status}`)
  const candidates = typeof env.k === 'string' ? [...keys.filter((k) => k.kid === env.k), ...keys.filter((k) => k.kid !== env.k)] : keys
  let inner = null
  for (const k of candidates) {
    try { inner = JSON.parse(open(k.res, env.e, `res\n${nonce}`)); break } catch {}
  }
  if (!inner) throw err('auth', 'cannot decrypt upstream response')
  return { status: Number(inner.s) || 502, body: String(inner.b ?? '') }
}

export function sealSession(data) {
  const k = ring()[0]
  return `${k.kid}.${seal(k.cookie, JSON.stringify(data), `luna_sid\n${k.kid}`)}`
}

export function openSession(value) {
  try {
    const v = String(value || '')
    const dot = v.indexOf('.')
    if (dot < 1) return null
    const kid = v.slice(0, dot)
    const k = ring().find((x) => x.kid === kid)
    if (!k) return null
    const o = JSON.parse(open(k.cookie, v.slice(dot + 1), `luna_sid\n${kid}`))
    if (!o || typeof o.s !== 'string' || !Number.isFinite(o.i) || !Number.isFinite(o.x)) return null
    return o
  } catch { return null }
}

const csrfMac = (key, ts, rand, bind) => b64u(crypto.createHmac('sha256', key).update(`${ts}.${rand}.${bind}`).digest())

export function issueCsrf(bind) {
  const k = ring()[0]
  const ts = Date.now().toString(36)
  const rand = crypto.randomBytes(16).toString('base64url')
  return `${k.kid}.${ts}.${rand}.${csrfMac(k.csrf, ts, rand, bind)}`
}

export function parseCsrf(token, bind, maxAgeMs) {
  try {
    const parts = String(token || '').split('.')
    if (parts.length !== 4) return null
    const [kid, ts, rand, mac] = parts
    const k = ring().find((x) => x.kid === kid)
    if (!k) return null
    if (!safeEqual(csrfMac(k.csrf, ts, rand, bind), mac)) return null
    const age = Date.now() - parseInt(ts, 36)
    if (!(age >= -5000 && age <= maxAgeMs)) return null
    return { age }
  } catch { return null }
}
