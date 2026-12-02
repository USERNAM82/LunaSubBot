import '../lib/secrets.js'
import crypto from 'node:crypto'
import { callBot, sealSession, openSession, issueCsrf, parseCsrf, getBotUrl, keyConfigured, validBotUrl, identHash, safeEqual } from '../lib/secure.js'
import {
  matchRoute, validateBody, botSignal, checkRequestMeta, checkLimits, clientIp, cookieOf, readJsonBody, logEvent,
  isRevoked, revoke,
  SID, CSRF, ADM, ACSRF, setSidCookie, clearSidCookie, setCsrfCookie, setAdmCookie, clearAdmCookie, adminIpAllowed
} from '../lib/guard.js'
import { handleSiteFiles } from '../lib/admin-site.js'

const NOT_READY = { success: false, code: 'system_not_ready', error: '🛠️ النظام غير جاهز حالياً، حاول بعد قليل.' }
const MSG = {
  forbidden: '⛔ طلب غير مسموح.',
  bad_request: '⚠️ طلب غير صالح.',
  rate_limited: '⏳ طلبات كثيرة. انتظر قليلاً.',
}

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const sessionTtlMs = () => clamp(Number(process.env.LUNA_SESSION_TTL) || 14400, 600, 86400) * 1000
const RENEW_AFTER_MS = 20 * 60 * 1000
const CSRF_ROTATE_MS = 15 * 60 * 1000
const CSRF_MAX_MS = 2 * 60 * 60 * 1000
const MAX_QUERY_PARAMS = 8

let lastReason = 'network'
let downUntil = 0

const ADMIN_ABS_MS = 12 * 60 * 60 * 1000
const timeoutFor = (p) => (p === 'status' || p === 'tunnel' || p === 'site-config' ? 8_000 : p === 'pair' ? 55_000
  : p === 'admin/events' ? 28_000
  : /^admin\/(exec|backup\/create|install)$/.test(p) ? 55_000
  : /^admin\/(fs\/save|fs\/restore|plugins\/toggle|chat\/media|chat\/send|fs\/zip|backup\/restore)$/.test(p) ? 45_000
  : 25_000)

function send(ctx, res, status, obj, headers = {}) {
  const out = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Request-Id': ctx.rid, ...headers }
  if (ctx.cookies.length) out['Set-Cookie'] = ctx.cookies
  if (ctx.adm) out['X-Robots-Tag'] = 'noindex, nofollow'
  res.writeHead(status, out)
  res.end(JSON.stringify(obj))
}

function fail(ctx, res, status, code, extra = {}, headers = {}) {
  const error = MSG[code] || (status === 404 ? 'Not found' : status === 405 ? 'method_not_allowed' : status === 413 ? 'too_large' : MSG.bad_request)
  send(ctx, res, status, { success: false, code, error, requestId: ctx.rid, ...extra }, headers)
}

function degrade(ctx, res, p, why, reason = 'unknown') {
  if (why) console.warn(JSON.stringify({ ev: 'luna_degraded', rid: ctx.rid, reason }))
  if (p === 'status') return send(ctx, res, 200, { online: false, count: 0, max: 0, degraded: true, reason })
  if (p === 'site-config') return send(ctx, res, 200, { success: true, degraded: true })
  if (p === 'tunnel') return send(ctx, res, 200, { url: null })
  return send(ctx, res, 503, { ...NOT_READY, requestId: ctx.rid }, { 'Retry-After': '10' })
}

function setCsrf(ctx, bind) {
  const name = ctx.adm ? ACSRF : CSRF
  ctx.cookies = ctx.cookies.filter((c) => !c.startsWith(name + '='))
  ctx.cookies.push(setCsrfCookie(issueCsrf(bind), name))
}

function buildQuery(url) {
  const pairs = []
  for (const [k, v] of url.searchParams) {
    if (k === 'p') continue
    if (!/^[A-Za-z0-9_]{1,32}$/.test(k) || v.length > 200 || /[\u0000-\u001f\u007f]/.test(v)) return null
    pairs.push(encodeURIComponent(k) + '=' + encodeURIComponent(v))
  }
  return pairs.length > MAX_QUERY_PARAMS ? null : pairs.join('&')
}

async function main(req, res, ctx) {
  res.removeHeader('X-Powered-By')
  const botUrl = getBotUrl()
  const url = new URL(req.url || '/', 'http://x')
  const p = String(url.searchParams.get('p') || '').replace(/^\/+|\/+$/g, '')
  ctx.p = p
  if (!/^[a-z0-9/_-]{1,60}$/i.test(p)) return fail(ctx, res, 404, 'not_found')
  const method = req.method === 'POST' ? 'POST' : req.method === 'GET' ? 'GET' : ''
  if (!method) return fail(ctx, res, 405, 'method_not_allowed', {}, { Allow: 'GET, POST' })
  const route = matchRoute(p, method)
  if (route.state === 'none') return fail(ctx, res, 404, 'not_found')
  if (route.state === 'method') return fail(ctx, res, 405, 'method_not_allowed')

  ctx.adm = !!route.opts.admin
  if (ctx.adm && !adminIpAllowed(ctx.ip)) { await logEvent('admin_ip', ctx.rid, p, ctx.ip); return fail(ctx, res, 403, 'forbidden') }

  const deny = checkRequestMeta(req, method, route.opts)
  if (deny) {
    await logEvent('meta_' + deny, ctx.rid, p, ctx.ip)
    return fail(ctx, res, deny === 'content_type' ? 415 : 403, deny === 'content_type' ? 'bad_request' : 'forbidden')
  }

  if (!route.opts.public || method === 'POST') {
    const bot = botSignal(req)
    if (bot) {
      await logEvent('bot_' + bot, ctx.rid, p, ctx.ip)
      return fail(ctx, res, 403, 'forbidden')
    }
  }

  let body = ''
  let parsed = null
  if (method === 'POST') {
    let raw = ''
    try { raw = await readJsonBody(req, route.opts.limit || 16384) } catch { await logEvent('too_large', ctx.rid, p, ctx.ip); return fail(ctx, res, 413, 'too_large') }
    let obj = null
    try { obj = JSON.parse(raw.trim() ? raw : '{}') } catch {}
    parsed = validateBody(route.schema, obj)
    if (!parsed) { await logEvent('schema_reject', ctx.rid, p, ctx.ip); return fail(ctx, res, 400, 'bad_request') }
    body = JSON.stringify(parsed)
  }

  const query = buildQuery(url)
  if (query === null) { await logEvent('query_reject', ctx.rid, p, ctx.ip); return fail(ctx, res, 400, 'bad_request') }

  if (!validBotUrl(botUrl) || !keyConfigured()) return degrade(ctx, res, p, 'config', 'config')

  const adm = ctx.adm
  const SIDN = adm ? ADM : SID
  const clearCk = adm ? clearAdmCookie : clearSidCookie
  const sealed = cookieOf(req, SIDN)
  let sess = sealed ? openSession(sealed) : null
  const now = Date.now()
  if (sess && (now > sess.x || now > sess.i + (adm ? ADMIN_ABS_MS : sessionTtlMs()))) sess = null
  if (sess && (await isRevoked(identHash(sealed)))) sess = null
  const effSealed = sess ? sealed : ''
  const sidHash = effSealed ? identHash(effSealed) : ''
  if (sealed && !sess) ctx.cookies.push(clearCk())

  const phone = parsed && parsed.phone ? identHash('ph:' + parsed.phone.replace(/^\+/, '')) : ''
  const lim = await checkLimits({ ip: ctx.ip, route: p, sid: sidHash, phone })
  if (lim.limited) {
    await logEvent(lim.banned ? 'banned' : 'rate_limited', ctx.rid, p, ctx.ip)
    return fail(ctx, res, 429, 'rate_limited', {}, { 'Retry-After': String(lim.retry) })
  }

  const csrfCookie = cookieOf(req, adm ? ACSRF : CSRF)
  const csrf = parseCsrf(csrfCookie, sidHash, CSRF_MAX_MS)
  if (!csrf || csrf.age > CSRF_ROTATE_MS) setCsrf(ctx, sidHash)
  if (method === 'POST') {
    const sent = req.headers['x-csrf-token']
    if (!csrf || typeof sent !== 'string' || !safeEqual(sent, csrfCookie)) {
      await logEvent('csrf_fail', ctx.rid, p, ctx.ip)
      return fail(ctx, res, 403, 'csrf')
    }
  }


  if (route.opts.vercel === 'site') return handleSiteFiles({ ctx, res, p, method, parsed, query, sess, send, fail, callBot, botUrl, url })

  if (!adm && Date.now() < downUntil) return degrade(ctx, res, p, '', lastReason)

  let up
  try {
    up = await callBot({ botUrl, path: '/api/sub/' + p, method, body, session: sess ? sess.s : '', ip: ctx.ip, query, ua: adm ? crypto.createHash('sha256').update(String(req.headers['user-agent'] || '')).digest('hex').slice(0, 16) : '', timeoutMs: timeoutFor(p) })
  } catch (e) {
    if (!adm) downUntil = Date.now() + 10_000
    lastReason = e?.code || 'network'
    return degrade(ctx, res, p, 'upstream', lastReason)
  }
  if (!adm) downUntil = 0

  let data
  try { data = JSON.parse(up.body) } catch { return degrade(ctx, res, p, 'non-json', 'protocol') }
  if (!data || typeof data !== 'object') return degrade(ctx, res, p, 'bad-body', 'protocol')

  const headers = {}
  const t = Date.now()
  const ttl = sessionTtlMs()
  if (adm) {
    if (typeof data.session === 'string' && up.status === 200) {
      const abs = t + clamp(Number(data.expiresIn) || ADMIN_ABS_MS / 1000, 60, ADMIN_ABS_MS / 1000) * 1000
      const fresh = sealSession({ s: data.session, i: t, x: abs })
      ctx.cookies = ctx.cookies.filter((c) => !c.startsWith(ADM + '='))
      ctx.cookies.push(setAdmCookie(fresh, (abs - t) / 1000))
      setCsrf(ctx, identHash(fresh))
      delete data.session
      delete data.expiresIn
    } else if (p === 'admin/logout' || (data.code === 'unauthorized' && sealed)) {
      if (sealed) await revoke(identHash(sealed), ADMIN_ABS_MS / 1000)
      ctx.cookies = ctx.cookies.filter((c) => !c.startsWith(ADM + '='))
      ctx.cookies.push(clearAdmCookie())
      setCsrf(ctx, '')
    }
  } else if (p === 'auth/verify' && up.status === 200 && data.success && typeof data.session === 'string') {
    const abs = t + (Number(data.expiresIn) || 1209600) * 1000
    const fresh = sealSession({ s: data.session, i: t, x: abs })
    ctx.cookies = ctx.cookies.filter((c) => !c.startsWith(SID + '='))
    ctx.cookies.push(setSidCookie(fresh, Math.min(ttl, abs - t) / 1000))
    setCsrf(ctx, identHash(fresh))
    delete data.session
    delete data.expiresIn
  } else if (p === 'auth/logout' || (data.code === 'unauthorized' && sealed)) {
    if (sealed) await revoke(identHash(sealed), ttl / 1000)
    ctx.cookies = ctx.cookies.filter((c) => !c.startsWith(SID + '='))
    ctx.cookies.push(clearSidCookie())
    setCsrf(ctx, '')
  } else if (sess && up.status < 400 && t - sess.i > RENEW_AFTER_MS) {
    const fresh = sealSession({ s: sess.s, i: t, x: sess.x })
    ctx.cookies = ctx.cookies.filter((c) => !c.startsWith(SID + '='))
    ctx.cookies.push(setSidCookie(fresh, Math.min(ttl, sess.x - t) / 1000))
    setCsrf(ctx, identHash(fresh))
  }
  if (p === 'me/backup' && up.status === 200) headers['Content-Disposition'] = 'attachment; filename="luna-backup.json"'
  return send(ctx, res, up.status, data, headers)
}

export default async function handler(req, res) {
  const ctx = { rid: crypto.randomBytes(8).toString('hex'), cookies: [], ip: clientIp(req), p: '' }
  try {
    return await main(req, res, ctx)
  } catch (e) {
    console.error(JSON.stringify({ ev: 'luna_handler_error', rid: ctx.rid, name: e?.name }), process.env.LUNA_DEBUG ? e?.stack : '')
    try { return degrade(ctx, res, ctx.p === 'status' || ctx.p === 'tunnel' ? ctx.p : 'x') } catch { try { res.statusCode = 503; res.end('{"success":false}') } catch {} }
  }
}
