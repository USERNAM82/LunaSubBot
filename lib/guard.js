import './secrets.js'
import crypto from 'node:crypto'
import { run, claim, put, has } from './store.js'
import { safeEqual } from './secure.js'

const PHONE = /^\+?[0-9]{6,16}$/
const DIGITS = /^[0-9]{5,16}$/
const CODE = /^[A-Za-z0-9]{4,10}$/
const ID = /^[A-Za-z0-9_.:@-]{1,80}$/
const CTL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/

const str = (n) => (v) => typeof v === 'string' && v.length <= n && !CTL.test(v)

function plain(v, depth = 0, budget = { n: 0 }) {
  if (depth > 6) return false
  if (v === null || ['string', 'boolean'].includes(typeof v)) return typeof v !== 'string' || (v.length <= 8192 && !CTL.test(v))
  if (typeof v === 'number') return Number.isFinite(v)
  if (Array.isArray(v)) {
    if (v.length > 500) return false
    return v.every((x) => plain(x, depth + 1, budget))
  }
  if (typeof v === 'object') {
    const keys = Object.keys(v)
    budget.n += keys.length
    if (budget.n > 2000) return false
    return keys.every((k) => /^[A-Za-z0-9_.:-]{1,64}$/.test(k) && !['__proto__', 'constructor', 'prototype'].includes(k) && plain(v[k], depth + 1, budget))
  }
  return false
}

const VALID = {
  phone: (v) => typeof v === 'string' && PHONE.test(v),
  digits: (v) => typeof v === 'string' && DIGITS.test(v),
  code: (v) => typeof v === 'string' && CODE.test(v),
  bool: (v) => typeof v === 'boolean',
  id: (v) => typeof v === 'string' && ID.test(v),
  s32: str(32),
  s200: str(200),
  s64: str(64),
  s4000: str(4000),
  cap: (v) => v === null || (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1_000_000),
  obj: (v) => v !== null && typeof v === 'object' && !Array.isArray(v) && plain(v),
  act: (v) => typeof v === 'string' && /^[a-z_]{1,24}$/.test(v),
  // ── admin ──
  s8000: str(8000),
  name: (v) => typeof v === 'string' && /^[A-Za-z0-9_.-]{3,32}$/.test(v),
  otp: (v) => typeof v === 'string' && /^[0-9 ]{4,12}$/.test(v),
  hex: (v) => typeof v === 'string' && /^[a-f0-9]{16,32}$/.test(v),
  num: (v) => typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e13,
  int: (v) => Number.isInteger(v) && v >= 0 && v <= 1_000_000_000,
  path: (v) => typeof v === 'string' && v.length <= 300 && !CTL.test(v) && !v.split(/[\\/]/).includes('..'),
  chunk: (v) => typeof v === 'string' && v.length <= 200000 && /^[A-Za-z0-9+/=]*$/.test(v),
  ids: (v) => Array.isArray(v) && v.length <= 200 && v.every((x) => typeof x === 'string' && ID.test(x)),
  strs: (v) => Array.isArray(v) && v.length <= 400 && v.every((x) => typeof x === 'string' && x.length <= 400 && !CTL.test(x)),
  paths: (v) => Array.isArray(v) && v.length <= 50 && v.every((x) => typeof x === 'string' && x.length <= 300 && !CTL.test(x) && !x.split(/[\\/]/).includes('..')),
  any: (v) => v === null || ['string', 'number', 'boolean'].includes(typeof v) || plain(v),
  content: (v) => typeof v === 'string' && v.length <= 60000 && !/[\u0000]/.test(v)
}

const ROUTES = [
  [/^status$/, { GET: null }, { public: true }],
  [/^tunnel$/, { GET: null }, { public: true }],
  [/^pair$/, { POST: { phone: 'phone', private: 'bool?' } }, {}],
  [/^unpair$/, { POST: { phone: 'phone' } }, {}],
  [/^auth\/request$/, { POST: { phone: 'digits' } }, {}],
  [/^auth\/verify$/, { POST: { phone: 'digits', code: 'code' } }, {}],
  [/^auth\/logout$/, { POST: {} }, {}],
  [/^me$/, { GET: null }, {}],
  [/^me\/settings$/, { POST: { settings: 'obj' } }, {}],
  [/^me\/(reconnect|unpair)$/, { POST: {} }, {}],
  [/^me\/restore$/, { POST: { backup: 'obj' } }, { limit: 65536 }],
  [/^me\/notifications\/read$/, { POST: { all: 'bool' } }, {}],
  [/^me\/(notifications|backup)$/, { GET: null }, {}],
  [/^me\/support$/, { GET: null, POST: { category: 's32', message: 's4000' } }, {}],
  [/^dev\/(overview|sessions|bans)$/, { GET: null }, {}],
  [/^dev\/session$/, { POST: { id: 'id', action: 'act' } }, {}],
  [/^dev\/ban$/, { POST: { phone: 'digits', reason: 's200' } }, {}],
  [/^dev\/unban$/, { POST: { id: 'id' } }, {}],
  [/^dev\/capacity$/, { POST: { max: 'cap' } }, {}],
  [/^dev\/broadcast$/, { GET: null, POST: { title: 's200', body: 's4000', type: 's32', whatsapp: 'bool' } }, {}],
  [/^dev\/tickets$/, { GET: null, POST: { id: 'id', action: 'act', text: 's4000?' } }, {}],
  [/^site-config$/, { GET: null }, { public: true }],

  // ══ لوحة الأدمن: /api/admin/* (كوكي منفصل __Host-luna_adm) ══
  [/^admin\/state$/, { GET: null }, { admin: true, public: true }],
  [/^admin\/setup\/request$/, { POST: {} }, { admin: true }],
  [/^admin\/setup\/finish$/, { POST: { code: 'otp', username: 'name', password: 's200' } }, { admin: true }],
  [/^admin\/login$/, { POST: { username: 's32', password: 's200' } }, { admin: true }],
  [/^admin\/login\/verify$/, { POST: { challenge: 'hex', code: 'otp' } }, { admin: true }],
  [/^admin\/logout$/, { POST: {} }, { admin: true }],
  [/^admin\/(me|overview|flags|numbers|number|capacity|bans|tickets|broadcast|job|sessions|users|plugins|usage|logs|stats|alerts|cron|backups|audit|site|exec\/allow|fs\/(list|read|search|versions|version|draft|deleted|download)|number\/creds|backup\/(download|entries)|db\/(users|groups)|chats|chat\/(messages|info|search|media)|dl|events)$/, { GET: null }, { admin: true }],
  [/^admin\/stepup$/, { POST: { password: 's200?', code: 'otp?', request: 'bool?' } }, { admin: true }],
  [/^admin\/sessions\/revoke$/, { POST: { id: 'id?', all: 'bool?', user: 'name?' } }, { admin: true }],
  [/^admin\/password$/, { POST: { old: 's200', new: 's200' } }, { admin: true }],
  [/^admin\/totp$/, { POST: { action: 'act', code: 'otp?', password: 's200?' } }, { admin: true }],
  [/^admin\/users$/, { POST: { action: 'act', username: 'name?', role: 'act?', password: 's200?', phone: 's32?', disabled: 'bool?' } }, { admin: true }],
  [/^admin\/control$/, { POST: { action: 'act' } }, { admin: true }],
  [/^admin\/flags$/, { POST: { key: 'act', value: 'bool', message: 's200?' } }, { admin: true }],
  [/^admin\/readonly$/, { POST: { value: 'bool' } }, { admin: true }],
  [/^admin\/number\/action$/, { POST: { id: 'id', action: 'act', confirm: 's32?', reason: 's200?' } }, { admin: true }],
  [/^admin\/number\/bulk$/, { POST: { ids: 'ids', action: 'act' } }, { admin: true }],
  [/^admin\/number\/settings$/, { POST: { id: 'id', settings: 'obj?', meta: 'obj?' } }, { admin: true }],
  [/^admin\/number\/reveal$/, { POST: { id: 'id' } }, { admin: true }],
  [/^admin\/install$/, { POST: { phone: 'digits', private: 'bool?', sync: 'bool?' } }, { admin: true }],
  [/^admin\/capacity$/, { POST: { max: 'cap?', perCountry: 'obj?', perIpDay: 'int?', dailyNew: 'int?' } }, { admin: true }],
  [/^admin\/ban$/, { POST: { type: 'act', value: 's200', reason: 's200?' } }, { admin: true }],
  [/^admin\/unban$/, { POST: { type: 'act', key: 'id' } }, { admin: true }],
  [/^admin\/ticket$/, { POST: { id: 'id', action: 'act', text: 's4000?' } }, { admin: true }],
  [/^admin\/broadcast$/, { POST: { title: 's200', body: 's4000', type: 's32?', whatsapp: 'bool?' } }, { admin: true }],
  [/^admin\/db\/user$/, { POST: { jid: 'id', patch: 'obj' } }, { admin: true }],
  [/^admin\/db\/group$/, { POST: { jid: 'id', action: 'act' } }, { admin: true }],
  [/^admin\/chat\/open$/, { POST: { id: 'id' } }, { admin: true }],
  [/^admin\/chat\/avatars$/, { POST: { id: 'id', jids: 'strs' } }, { admin: true }],
  [/^admin\/chat\/send$/, { POST: { id: 'id', jid: 'id', kind: 'act?', text: 's8000?', quoted: 'id?', mentions: 'strs?', upload: 'hex?', name: 's200?', mime: 's200?', gif: 'bool?', lat: 'num?', lng: 'num?', locName: 's200?', contactName: 's200?', contactPhone: 's32?', pollName: 's200?', pollOptions: 'strs?', selectable: 'int?' } }, { admin: true }],
  [/^admin\/chat\/action$/, { POST: { id: 'id', jid: 'id', action: 'act', mid: 'id?', emoji: 's32?', text: 's8000?', value: 'any?', targets: 'strs?' } }, { admin: true }],
  [/^admin\/chat\/history$/, { POST: { id: 'id', jid: 'id' } }, { admin: true }],
  [/^admin\/upload$/, { POST: { uid: 'hex', i: 'int', n: 'int', d: 'chunk', purpose: 's32?' } }, { admin: true, limit: 262144 }],
  [/^admin\/fs\/save$/, { POST: { path: 'path', content: 'content?', upload: 'hex?', baseHash: 's64?', force: 'bool?', note: 's200?' } }, { admin: true, limit: 262144 }],
  [/^admin\/fs\/(create)$/, { POST: { path: 'path', type: 's32' } }, { admin: true }],
  [/^admin\/fs\/delete$/, { POST: { path: 'path' } }, { admin: true }],
  [/^admin\/fs\/(rename|copy)$/, { POST: { from: 'path', to: 'path' } }, { admin: true }],
  [/^admin\/fs\/upload$/, { POST: { path: 'path', upload: 'hex' } }, { admin: true }],
  [/^admin\/fs\/zip$/, { POST: { paths: 'paths' } }, { admin: true }],
  [/^admin\/fs\/restore$/, { POST: { path: 'path', v: 's64' } }, { admin: true }],
  [/^admin\/fs\/draft$/, { POST: { path: 'path', content: 'content' } }, { admin: true, limit: 262144 }],
  [/^admin\/restart\/clear$/, { POST: {} }, { admin: true }],
  [/^admin\/plugins\/toggle$/, { POST: { name: 's200', enable: 'bool' } }, { admin: true }],
  [/^admin\/plugins\/reload$/, { POST: { name: 's200' } }, { admin: true }],
  [/^admin\/exec$/, { POST: { cmd: 'act', arg: 's200?' } }, { admin: true }],
  [/^admin\/exec\/allow$/, { POST: { list: 'strs' } }, { admin: true }],
  [/^admin\/site$/, { POST: { site: 'obj' } }, { admin: true }],
  [/^admin\/alerts$/, { POST: { memPct: 'int?', capacityPct: 'int?', relayDownSec: 'int?', whatsapp: 'bool?', enabled: 'bool?', webhook: 's200?' } }, { admin: true }],
  [/^admin\/cron$/, { POST: { action: 'act?', id: 'id?', task: 'obj?' } }, { admin: true }],
  [/^admin\/backup\/create$/, { POST: { creds: 'bool?', code: 'bool?' } }, { admin: true }],
  [/^admin\/backup\/restore$/, { POST: { name: 's200', names: 'strs' } }, { admin: true }],
  [/^admin\/backup\/delete$/, { POST: { name: 's200' } }, { admin: true }],
  // تُنفَّذ على Vercel نفسه (GitHub Contents API) بعد التحقق من جلسة الأدمن لدى البوت
  [/^admin\/site-files\/(tree|file)$/, { GET: null }, { admin: true, vercel: 'site' }],
  [/^admin\/site-files\/commit$/, { POST: { path: 'path', content: 'content', sha: 's64?', message: 's200?' } }, { admin: true, vercel: 'site', limit: 262144 }]
]

export function matchRoute(p, method) {
  let pathHit = false
  for (const [re, methods, opts] of ROUTES) {
    if (!re.test(p)) continue
    pathHit = true
    if (!Object.prototype.hasOwnProperty.call(methods, method)) continue
    return { state: 'ok', schema: methods[method], opts }
  }
  return { state: pathHit ? 'method' : 'none' }
}

export function validateBody(schema, obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null
  const out = {}
  const keys = Object.keys(obj)
  for (const k of keys) if (!Object.prototype.hasOwnProperty.call(schema, k)) return null
  for (const [k, spec] of Object.entries(schema)) {
    const optional = spec.endsWith('?')
    const name = optional ? spec.slice(0, -1) : spec
    if (!Object.prototype.hasOwnProperty.call(obj, k)) {
      if (optional) continue
      return null
    }
    if (typeof VALID[name] !== 'function' || !VALID[name](obj[k])) return null
    out[k] = obj[k]
  }
  return out
}

export function allowedHosts() {
  const set = new Set()
  const add = (v) => { const s = String(v || '').trim().toLowerCase(); if (s) set.add(s) }
  String(process.env.LUNA_ALLOWED_HOSTS || '').split(',').forEach(add)
  add(process.env.VERCEL_URL)
  add(process.env.VERCEL_BRANCH_URL)
  add(process.env.VERCEL_PROJECT_PRODUCTION_URL)
  return set
}

const isLocalDev = () => !process.env.VERCEL && !process.env.VERCEL_ENV

export function hostAllowed(host) {
  const h = String(host || '').trim().toLowerCase()
  if (!h || h.length > 255 || !/^[a-z0-9.-]+(:[0-9]{1,5})?$/.test(h)) return false
  if (allowedHosts().has(h)) return true
  return isLocalDev() && /^(localhost|127\.0\.0\.1)(:[0-9]{1,5})?$/.test(h)
}

const originMatches = (value, host) => {
  try {
    const u = new URL(value)
    if (u.host.toLowerCase() !== String(host).toLowerCase()) return false
    return u.protocol === 'https:' || (u.protocol === 'http:' && isLocalDev())
  } catch { return false }
}

export function checkRequestMeta(req, method, opts) {
  const h = req.headers
  if (!hostAllowed(h.host)) return 'host'
  if (h['x-http-method-override'] || h['x-method-override'] || h['x-http-method']) return 'override'
  if (h['transfer-encoding'] && h['content-length']) return 'smuggling'
  if (method === 'POST') {
    const ct = String(h['content-type'] || '').toLowerCase().replace(/\s/g, '')
    if (!/^application\/json(;charset=utf-8)?$/.test(ct)) return 'content_type'
  }
  const o = h.origin
  const ref = h.referer
  const site = h['sec-fetch-site']
  const mode = h['sec-fetch-mode']
  const dest = h['sec-fetch-dest']
  if (o && !originMatches(o, h.host)) return 'origin'
  if (ref && !originMatches(ref, h.host)) return 'referer'
  if (opts.public && method === 'GET') return null
  if (method === 'POST' && !o) return 'origin_missing'
  if (site !== 'same-origin') return 'fetch_site'
  if (!['cors', 'same-origin'].includes(mode || '')) return 'fetch_mode'
  if (dest !== 'empty') return 'fetch_dest'
  return null
}

const BOT_UA = /(curl|wget|python|requests|httpclient|scrapy|java\/|go-http|okhttp|libwww|aiohttp|node-fetch|undici|axios|postman|insomnia|headless|phantom|selenium|puppeteer|playwright|crawler|spider|scraper|bot\b)/i

export function botSignal(req) {
  const ua = String(req.headers['user-agent'] || '')
  if (ua.length < 12 || ua.length > 400) return 'ua_missing'
  if (BOT_UA.test(ua)) return 'ua_automation'
  if (!req.headers['accept-language']) return 'no_language'
  return null
}

export function clientIp(req) {
  const v = String(req.headers['x-vercel-forwarded-for'] || req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  return /^[0-9a-fA-F:.]{3,45}$/.test(v) ? v : 'unknown'
}

export function cookieOf(req, name) {
  for (const part of String(req.headers.cookie || '').split(';')) {
    const i = part.indexOf('=')
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim()
  }
  return ''
}

export const SID = '__Host-luna_sid'
export const CSRF = '__Host-luna_csrf'
export const ADM = '__Host-luna_adm'
export const ACSRF = '__Host-luna_acsrf'

export const setSidCookie = (value, maxAge) => `${SID}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.max(1, Math.floor(maxAge))}`
export const clearSidCookie = () => `${SID}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`
export const setCsrfCookie = (value, name = CSRF) => `${name}=${value}; Path=/; Secure; SameSite=Strict; Max-Age=7200`
export const setAdmCookie = (value, maxAge) => `${ADM}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${Math.max(1, Math.floor(maxAge))}`
export const clearAdmCookie = () => `${ADM}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`

export function readJsonBody(req, limit = 16384) {
  return new Promise((resolve, reject) => {
    const declared = Number(req.headers['content-length'])
    if (Number.isFinite(declared) && declared > limit) { reject(new Error('too large')); return }
    let size = 0
    const chunks = []
    req.on('data', (c) => {
      size += c.length
      if (size > limit) { reject(new Error('too large')); req.destroy(); return }
      chunks.push(c)
    })
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
    req.on('error', reject)
  })
}

const LIMITS = {
  pair: { ip: [6, 60], ip2: [30, 3600], phone: [4, 600] },
  'auth/request': { ip: [6, 60], ip2: [30, 3600], phone: [5, 600] },
  'auth/verify': { ip: [12, 60], ip2: [60, 3600], phone: [10, 600] },
  unpair: { ip: [6, 60], phone: [5, 600] },
  'admin/login': { ip: [6, 60], ip2: [30, 3600] },
  'admin/login/verify': { ip: [10, 60], ip2: [60, 3600] },
  'admin/setup/request': { ip: [3, 60], ip2: [10, 3600] },
  'admin/setup/finish': { ip: [6, 60], ip2: [20, 3600] },
  'admin/stepup': { ip: [10, 60], ip2: [60, 3600] },
  'admin/password': { ip: [6, 60] }
}

// قائمة IP مسموحة للأدمن (LUNA_ADMIN_IPS: عناوين أو CIDR لـIPv4). فارغة = بلا قيد.
const v4 = (ip) => { const p = String(ip).split('.').map(Number); return p.length === 4 && p.every((x) => x >= 0 && x <= 255) ? (((p[0] << 24) >>> 0) + (p[1] << 16) + (p[2] << 8) + p[3]) >>> 0 : null }
export function adminIpAllowed(ip) {
  const items = String(process.env.LUNA_ADMIN_IPS || '').split(',').map((x) => x.trim()).filter(Boolean)
  if (!items.length) return true
  for (const it of items) {
    if (!it.includes('/')) { if (it === ip) return true; continue }
    const [b, bits] = it.split('/'); const bi = v4(b), xi = v4(ip), n = Number(bits)
    if (bi === null || xi === null || !(n >= 0 && n <= 32)) continue
    const mask = n === 0 ? 0 : (0xffffffff << (32 - n)) >>> 0
    if (((bi & mask) >>> 0) === ((xi & mask) >>> 0)) return true
  }
  return false
}

export async function checkLimits({ ip, route, sid, phone }) {
  const now = Date.now()
  const isAdm = route.startsWith('admin/')
  const perMin = isAdm ? Number(process.env.LUNA_ADMIN_RATE_PER_MIN) || 900 : Number(process.env.LUNA_RATE_PER_MIN) || 90
  const spec = LIMITS[route] || {}
  const rows = [['all', ip, perMin, 60]]
  rows.push(['route:' + route, ip, spec.ip ? spec.ip[0] : isAdm ? 300 : 60, spec.ip ? spec.ip[1] : 60])
  if (spec.ip2) rows.push(['route2:' + route, ip, spec.ip2[0], spec.ip2[1]])
  if (sid) rows.push(['sid', sid, isAdm ? 900 : 120, 60])
  if (phone && spec.phone) rows.push(['phone:' + route, phone, spec.phone[0], spec.phone[1]])
  const cmds = [['GET', 'ban:' + ip]]
  const keys = rows.map(([scope, id, , win]) => `rl:${scope}:${id}:${Math.floor(now / (win * 1000))}`)
  rows.forEach(([, , , win], i) => { cmds.push(['INCR', keys[i]]); cmds.push(['EXPIRE', keys[i], win * 2]) })
  const res = await run(cmds)
  const until = Number(res[0]) || 0
  if (until > now) return { limited: true, retry: Math.ceil((until - now) / 1000), banned: true }
  let worst = 0
  rows.forEach(([, , max, win], i) => {
    if (Number(res[1 + i * 2]) > max) worst = Math.max(worst, Math.ceil(win - ((now / 1000) % win)))
  })
  if (!worst) return { limited: false }
  const [strikes] = await run([['INCR', 'st:' + ip], ['EXPIRE', 'st:' + ip, 3600]])
  let retry = worst
  if (Number(strikes) >= 3) {
    retry = Math.min(30 * 2 ** (Number(strikes) - 3), 3600)
    await run([['SET', 'ban:' + ip, now + retry * 1000, 'EX', retry]])
  }
  return { limited: true, retry, banned: Number(strikes) >= 3 }
}

export async function isRevoked(sidHash) {
  return has('rv:' + sidHash)
}

export async function revoke(sidHash, ttlSec) {
  await put('rv:' + sidHash, Math.max(60, Math.floor(ttlSec)))
}

const tag = (v) => crypto.createHash('sha256').update(String(v)).digest('hex').slice(0, 10)

export async function logEvent(kind, rid, route, ip, extra = {}) {
  try {
    console.warn(JSON.stringify({ ev: 'luna_sec', kind, rid, route, ip: tag(ip), ...extra }))
    const minute = Math.floor(Date.now() / 60000)
    const [n] = await run([['INCR', 'an:' + minute], ['EXPIRE', 'an:' + minute, 180]])
    if (Number(n) >= (Number(process.env.LUNA_ALERT_THRESHOLD) || 100) && (await claim('an:alert', 600))) {
      console.error(JSON.stringify({ ev: 'luna_alert', denies_per_min: Number(n) }))
      const hook = String(process.env.LUNA_ALERT_WEBHOOK || '').trim()
      if (/^https:\/\//.test(hook)) {
        await fetch(hook, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: `LUNA BOT: ${n} blocked requests in the last minute` }),
          signal: AbortSignal.timeout(3000),
          redirect: 'error'
        }).catch(() => {})
      }
    }
  } catch {}
}

export { safeEqual }
