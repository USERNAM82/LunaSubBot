import crypto from 'node:crypto'
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const hex = () => crypto.randomBytes(32).toString('hex')
const OLD = hex()
const NEW = hex()
const OLD_BUILTIN = 'd9f0fcb8d9000b3ff8b8c851497022b5c5f72b05046d23826e63b8ee18ae62ef'
const HOST = 'site.test'

let failed = 0
const check = (name, ok) => {
  if (!ok) failed++
  console.log((ok ? 'PASS ' : 'FAIL ') + name)
}

const setEnv = (o) => {
  for (const [k, v] of Object.entries(o)) {
    if (v === undefined) delete process.env[k]
    else process.env[k] = v
  }
}

const hk = (raw, info) => Buffer.from(crypto.hkdfSync('sha256', Buffer.from(raw, 'utf8'), Buffer.from('luna-sub-api/v1'), Buffer.from(info), 32))
const botKeys = { 1: OLD, 2: NEW }
const seen = new Set()
const nonces = []
let botCalls = 0

function botSeal(key, plain, aad) {
  const iv = crypto.randomBytes(12)
  const c = crypto.createCipheriv('aes-256-gcm', key, iv)
  c.setAAD(Buffer.from(aad))
  const ct = Buffer.concat([c.update(plain, 'utf8'), c.final()])
  return Buffer.concat([iv, c.getAuthTag(), ct]).toString('base64url')
}

function botOpen(key, token, aad) {
  const raw = Buffer.from(token, 'base64url')
  const d = crypto.createDecipheriv('aes-256-gcm', key, raw.subarray(0, 12))
  d.setAAD(Buffer.from(aad))
  d.setAuthTag(raw.subarray(12, 28))
  return Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString('utf8')
}

const bot = http.createServer((req, res) => {
  let buf = ''
  req.on('data', (c) => { buf += c })
  req.on('end', () => {
    botCalls++
    try {
      const env = JSON.parse(buf)
      const kid = env.k || '2'
      const raw = botKeys[kid]
      if (!raw) throw new Error('kid')
      if (seen.has(env.n)) { res.writeHead(409); res.end('{}'); return }
      seen.add(env.n)
      nonces.push(env.n)
      const route = req.url.replace('/api/sub/', '')
      const aad = env.v === 2 ? `${env.m}\n${req.url}\n${env.t}\n${env.n}` : `${req.url}\n${env.t}\n${env.n}`
      botOpen(hk(raw, 'request'), env.e, aad)
      const out = route === 'status' ? { online: true, count: 2, max: 9 }
        : route === 'auth/verify' ? { success: true, session: 'bot-session-token', expiresIn: 5000 }
        : route === 'pair' ? { success: true, code: 'ABCD1234' }
        : { success: true }
      const e = botSeal(hk(raw, 'response'), JSON.stringify({ s: 200, b: JSON.stringify(out) }), `res\n${env.n}`)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ e, k: kid }))
    } catch {
      res.writeHead(401, { 'Content-Type': 'application/json' })
      res.end('{"error":"decrypt_failed"}')
    }
  })
})
await new Promise((r) => bot.listen(0, '127.0.0.1', r))
const botPort = bot.address().port

setEnv({
  LUNA_API_KEY: NEW,
  LUNA_KEY_ID: '2',
  LUNA_API_KEY_PREV: OLD,
  LUNA_KEY_ID_PREV: '1',
  LUNA_BOT_URL: `http://127.0.0.1:${botPort}`,
  LUNA_ALLOW_HTTP: '1',
  LUNA_ALLOWED_HOSTS: HOST,
  LUNA_PROTO: '2',
  VERCEL_ENV: 'preview',
  VERCEL: '1'
})

const secure = await import('../lib/secure.js')
const store = await import('../lib/store.js')
const { default: handler } = await import('../api/proxy.js')

const app = http.createServer(handler)
await new Promise((r) => app.listen(0, '127.0.0.1', r))
const appPort = app.address().port

function call(method, p, { headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const data = body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body)
    const h = { Host: HOST, ...headers }
    if (data !== undefined) h['Content-Length'] = Buffer.byteLength(data)
    const r = http.request({ host: '127.0.0.1', port: appPort, path: '/api/proxy?p=' + p, method, headers: h }, (res) => {
      let t = ''
      res.on('data', (c) => { t += c })
      res.on('end', () => {
        let json = null
        try { json = JSON.parse(t) } catch {}
        resolve({ status: res.statusCode, headers: res.headers, json, text: t })
      })
    })
    r.on('error', reject)
    if (data !== undefined) r.write(data)
    r.end()
  })
}

let ipn = 10
const nextIp = () => `10.0.0.${++ipn}`
const fetchHeaders = (ip, extra = {}) => ({ 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126 Safari/537.36', 'accept-language': 'ar,en;q=0.8', 'x-vercel-forwarded-for': ip, 'sec-fetch-site': 'same-origin', 'sec-fetch-mode': 'cors', 'sec-fetch-dest': 'empty', ...extra })
const cookieValue = (res, name) => {
  const list = [].concat(res.headers['set-cookie'] || [])
  const hit = list.find((c) => c.startsWith(name + '='))
  return hit ? hit.split(';')[0].slice(name.length + 1) : ''
}

async function session(ip) {
  const r = await call('GET', 'status', { headers: fetchHeaders(ip) })
  const csrf = cookieValue(r, '__Host-luna_csrf')
  return { r, csrf, post: (p, body, extra = {}) => call('POST', p, {
    headers: fetchHeaders(ip, { origin: `https://${HOST}`, 'content-type': 'application/json', cookie: `__Host-luna_csrf=${csrf}`, 'x-csrf-token': csrf, ...extra }),
    body
  }) }
}

const ck = secure.sealSession({ s: 'tok', i: Date.now(), x: Date.now() + 60000 })
check('cookie roundtrip', secure.openSession(ck)?.s === 'tok')
check('tampered cookie rejected', secure.openSession(ck.slice(0, -2) + 'AA') === null)

const old = secure.sealSession({ s: 'tok', i: Date.now(), x: Date.now() + 60000 })
setEnv({ LUNA_API_KEY: hex(), LUNA_KEY_ID: '3', LUNA_API_KEY_PREV: NEW, LUNA_KEY_ID_PREV: '2' })
check('rotation: previous key still opens cookie', secure.openSession(old)?.s === 'tok')
const mid = secure.sealSession({ s: 'tok2', i: Date.now(), x: Date.now() + 60000 })
setEnv({ LUNA_API_KEY: process.env.LUNA_API_KEY, LUNA_API_KEY_PREV: undefined })
check('rotation: dropped key no longer opens cookie', secure.openSession(old) === null && secure.openSession(mid)?.s === 'tok2')
setEnv({ LUNA_API_KEY: NEW, LUNA_KEY_ID: '2', LUNA_API_KEY_PREV: OLD, LUNA_KEY_ID_PREV: '1' })

const csrfTok = secure.issueCsrf('bind')
check('csrf token binds to session', !!secure.parseCsrf(csrfTok, 'bind', 1000) && !secure.parseCsrf(csrfTok, 'other', 1000))
check('csrf tampering rejected', !secure.parseCsrf(csrfTok.slice(0, -2) + 'AA', 'bind', 1000))

check('nonce claim: first accepted, duplicate rejected', (await store.claim('t:n1', 30)) === true && (await store.claim('t:n1', 30)) === false)

setEnv({ LUNA_API_KEY: undefined })
let r = await call('GET', 'status', { headers: { 'x-vercel-forwarded-for': nextIp() } })
check('missing key: status 200 online:false', r.status === 200 && r.json.online === false && r.json.reason === 'config')
const s0 = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, 'content-type': 'application/json' }), body: { phone: '212600000000' } })
check('missing key: other routes 503', s0.status === 503)
setEnv({ LUNA_API_KEY: OLD_BUILTIN })
r = await call('GET', 'status', { headers: { 'x-vercel-forwarded-for': nextIp() } })
check('revoked built-in key rejected', r.json?.reason === 'config')
setEnv({ LUNA_API_KEY: NEW })

setEnv({ LUNA_ALLOW_HTTP: undefined })
r = await call('GET', 'status', { headers: { 'x-vercel-forwarded-for': nextIp() } })
setEnv({ LUNA_ALLOW_HTTP: '1', VERCEL_ENV: 'production' })
const r2 = await call('GET', 'status', { headers: { 'x-vercel-forwarded-for': nextIp() } })
setEnv({ VERCEL_ENV: 'preview' })
check('plain http bot url refused (and never in production)', r.json?.reason === 'config' && r2.json?.reason === 'config')

const ipA = nextIp()
const S = await session(ipA)
check('status ok through encrypted channel', S.r.status === 200 && S.r.json.online === true && S.r.json.count === 2)
check('response has request id, no-store, no x-powered-by', /^[0-9a-f]{16}$/.test(S.r.headers['x-request-id'] || '') && S.r.headers['cache-control'] === 'no-store' && !S.r.headers['x-powered-by'])
check('csrf cookie issued on first GET', S.csrf.length > 20)

r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: 'https://evil.test', 'content-type': 'application/json' }), body: { phone: '212600000000' } })
check('wrong Origin rejected', r.status === 403)
r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { 'content-type': 'application/json' }), body: { phone: '212600000000' } })
check('missing Origin rejected', r.status === 403)
r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, 'content-type': 'application/json', 'sec-fetch-site': 'cross-site' }), body: { phone: '212600000000' } })
check('cross-site Sec-Fetch-Site rejected', r.status === 403)
r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, referer: 'https://evil.test/x', 'content-type': 'application/json' }), body: { phone: '212600000000' } })
check('wrong Referer rejected', r.status === 403)
r = await call('GET', 'status', { headers: { Host: 'evil.test', 'x-vercel-forwarded-for': nextIp() } })
check('Host header outside allow-list rejected', r.status === 403)
r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, 'content-type': 'text/plain' }), body: '{}' })
check('wrong Content-Type rejected', r.status === 415)
r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, 'content-type': 'application/json', 'x-http-method-override': 'DELETE' }), body: { phone: '212600000000' } })
check('method override header rejected', r.status === 403)
r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, 'content-type': 'application/json', 'user-agent': 'python-requests/2.31' }), body: { phone: '212600000000' } })
check('automation user-agent rejected on POST', r.status === 403)
r = await call('POST', 'pair', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, 'content-type': 'application/json', 'accept-language': '' }), body: { phone: '212600000000' } })
check('missing Accept-Language rejected on POST', r.status === 403)
r = await call('GET', 'status', { headers: { 'x-vercel-forwarded-for': nextIp(), 'user-agent': 'curl/8.0' } })
check('public status still reachable for monitors', r.status === 200 && r.json.online === true)
r = await call('PUT', 'pair', { headers: fetchHeaders(nextIp()) })
check('disallowed method rejected', r.status === 405)
r = await call('GET', 'admin/secret', { headers: fetchHeaders(nextIp()) })
check('unknown route 404', r.status === 404)

const ipB = nextIp()
const B = await session(ipB)
r = await call('POST', 'pair', { headers: fetchHeaders(ipB, { origin: `https://${HOST}`, 'content-type': 'application/json' }), body: { phone: '212600000000' } })
check('POST without csrf token rejected', r.status === 403 && r.json.code === 'csrf')
r = await call('POST', 'pair', { headers: fetchHeaders(ipB, { origin: `https://${HOST}`, 'content-type': 'application/json', cookie: `__Host-luna_csrf=${B.csrf}`, 'x-csrf-token': B.csrf.slice(0, -3) + 'xyz' }), body: { phone: '212600000000' } })
check('POST with wrong csrf token rejected', r.status === 403)
r = await B.post('pair', { phone: '212600000000', private: false })
check('valid POST passes and returns code', r.status === 200 && r.json.code === 'ABCD1234')

for (const [label, body] of [
  ['non-numeric phone', { phone: 'abc' }],
  ['extra field', { phone: '212600000000', admin: true }],
  ['phone as object', { phone: { $gt: '' } }],
  ['array body', [1, 2]],
  ['CRLF in phone', { phone: '2126\r\nX-A: b' }],
  ['bad private type', { phone: '212600000000', private: 'yes' }]
]) {
  r = await B.post('pair', body)
  check('malformed input rejected: ' + label, r.status === 400)
}
r = await B.post('pair', 'not json')
check('invalid JSON rejected', r.status === 400)
r = await B.post('pair', { phone: '212600000000', pad: 'x'.repeat(40000) })
check('oversized body rejected', r.status === 413)

const ipC = nextIp()
const C = await session(ipC)
let limited = null
for (let i = 0; i < 14 && !limited; i++) {
  const x = await C.post('pair', { phone: '2126' + String(10000000 + i) })
  if (x.status === 429) limited = x
}
check('rate limit triggers with Retry-After', !!limited && Number(limited.headers['retry-after']) > 0)

const ipD = nextIp()
const D = await session(ipD)
const phone = '212655500000'
let phoneLimited = false
for (let i = 0; i < 8 && !phoneLimited; i++) {
  const ip = nextIp()
  const X = await session(ip)
  const x = await X.post('pair', { phone })
  if (x.status === 429) phoneLimited = true
}
check('per-phone limit triggers across different IPs', phoneLimited)

const V = await session(nextIp())
r = await V.post('auth/verify', { phone: '212600000000', code: '123456' })
const sid = cookieValue(r, '__Host-luna_sid')
check('login sets sealed session cookie, token not in body', r.status === 200 && sid.startsWith('2.') && !r.text.includes('bot-session-token') && r.json.session === undefined)
check('login cookie attributes', [].concat(r.headers['set-cookie']).some((c) => /^__Host-luna_sid=/.test(c) && /HttpOnly/.test(c) && /Secure/.test(c) && /SameSite=Strict/.test(c) && /Path=\//.test(c)))
check('csrf rotated on login', cookieValue(r, '__Host-luna_csrf') && cookieValue(r, '__Host-luna_csrf') !== V.csrf)
const newCsrf = cookieValue(r, '__Host-luna_csrf')
r = await call('POST', 'me/reconnect', { headers: fetchHeaders(nextIp(), { origin: `https://${HOST}`, 'content-type': 'application/json', cookie: `__Host-luna_sid=${sid}; __Host-luna_csrf=${V.csrf}`, 'x-csrf-token': V.csrf }), body: {} })
check('old csrf token not valid for new session', r.status === 403)
const ipE = nextIp()
r = await call('POST', 'me/reconnect', { headers: fetchHeaders(ipE, { origin: `https://${HOST}`, 'content-type': 'application/json', cookie: `__Host-luna_sid=${sid}; __Host-luna_csrf=${newCsrf}`, 'x-csrf-token': newCsrf }), body: {} })
check('session + rotated csrf accepted', r.status === 200)
r = await call('POST', 'auth/logout', { headers: fetchHeaders(ipE, { origin: `https://${HOST}`, 'content-type': 'application/json', cookie: `__Host-luna_sid=${sid}; __Host-luna_csrf=${newCsrf}`, 'x-csrf-token': newCsrf }), body: {} })
check('logout clears cookie', [].concat(r.headers['set-cookie']).some((c) => c.startsWith('__Host-luna_sid=;') && /Max-Age=0/.test(c)))
const reuse = await call('GET', 'me', { headers: fetchHeaders(ipE, { cookie: `__Host-luna_sid=${sid}` }) })
check('revoked session cookie no longer accepted', [].concat(reuse.headers['set-cookie'] || []).some((c) => c.startsWith('__Host-luna_sid=;')))

check('nonces are unique across bot calls', nonces.length === new Set(nonces).size && nonces.length > 3)

const before = botCalls
const n1 = nonces.at(-1)
await call('GET', 'tunnel', { headers: fetchHeaders(nextIp()) })
check('each call uses a fresh nonce', botCalls > before && nonces.at(-1) !== n1)

setEnv({ LUNA_API_KEY: OLD, LUNA_KEY_ID: '1', LUNA_API_KEY_PREV: undefined, LUNA_KEY_ID_PREV: undefined })
r = await call('GET', 'status', { headers: fetchHeaders(nextIp()) })
check('rotation: bot accepts old kid during transition', r.status === 200 && r.json.online === true)
setEnv({ LUNA_API_KEY: NEW, LUNA_KEY_ID: '2', LUNA_API_KEY_PREV: OLD, LUNA_KEY_ID_PREV: '1' })
r = await call('GET', 'status', { headers: fetchHeaders(nextIp()) })
check('rotation: bot accepts new kid', r.status === 200 && r.json.online === true)

const down = http.createServer((q, s) => { s.writeHead(500); s.end('x') })
await new Promise((rs) => down.listen(0, '127.0.0.1', rs))
setEnv({ LUNA_BOT_URL: `http://127.0.0.1:${down.address().port}` })
r = await call('GET', 'status', { headers: fetchHeaders(nextIp()) })
check('bot failure: status stays 200 online:false', r.status === 200 && r.json.online === false)
setEnv({ LUNA_BOT_URL: `http://127.0.0.1:${botPort}` })
down.close()

const vj = JSON.parse(fs.readFileSync(path.join(root, 'vercel.json'), 'utf8'))
const hdr = (src, key) => vj.headers.find((h) => h.source === src)?.headers.find((x) => x.key.toLowerCase() === key.toLowerCase())?.value || ''
const csp = hdr('/(.*)', 'Content-Security-Policy')
const dir = (name) => (csp.split(';').map((x) => x.trim()).find((x) => x.startsWith(name + ' ')) || '')
check('CSP: script-src without unsafe-inline/eval', dir('script-src') && !/unsafe-inline|unsafe-eval/.test(dir('script-src')))
check('CSP: object-src none, base-uri self, form-action self, frame-ancestors none', ["object-src 'none'", "base-uri 'self'", "form-action 'self'", "frame-ancestors 'none'"].every((d) => csp.includes(d)))
check('CSP: upgrade-insecure-requests and default-src self', csp.includes('upgrade-insecure-requests') && csp.includes("default-src 'self'"))
check('HSTS with preload', /max-age=\d{8,}.*includeSubDomains.*preload/.test(hdr('/(.*)', 'Strict-Transport-Security')))
check('nosniff + no-referrer + frame deny', hdr('/(.*)', 'X-Content-Type-Options') === 'nosniff' && hdr('/(.*)', 'Referrer-Policy') === 'no-referrer' && hdr('/(.*)', 'X-Frame-Options') === 'DENY')
check('Permissions-Policy disables unused features', ['camera=()', 'microphone=()', 'geolocation=()', 'payment=()', 'usb=()'].every((f) => hdr('/(.*)', 'Permissions-Policy').includes(f)))
check('COOP/COEP/CORP set', hdr('/(.*)', 'Cross-Origin-Opener-Policy') === 'same-origin' && !!hdr('/(.*)', 'Cross-Origin-Embedder-Policy') && hdr('/(.*)', 'Cross-Origin-Resource-Policy') === 'same-origin')
check('api responses no-store', hdr('/api/(.*)', 'Cache-Control') === 'no-store')

const pub = path.join(root, 'public')
const pages = [path.join(pub, 'index.html'), ...fs.readdirSync(path.join(pub, 'views')).map((f) => path.join(pub, 'views', f))]
const inline = pages.filter((f) => {
  const t = fs.readFileSync(f, 'utf8')
  return /<script(?![^>]*\bsrc=)[^>]*>/i.test(t) || /\son[a-z]+\s*=\s*["']/i.test(t) || /javascript:/i.test(t)
})
check('no inline scripts, handlers or javascript: URLs in HTML', inline.length === 0)
const jsDir = path.join(pub, 'js')
const risky = fs.readdirSync(jsDir).filter((f) => /\beval\s*\(|new Function\(|document\.write\(/.test(fs.readFileSync(path.join(jsDir, f), 'utf8')))
check('no eval/new Function/document.write in client code', risky.length === 0)

bot.close()
app.close()
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed')
process.exit(failed ? 1 : 0)
