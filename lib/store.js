const REST_URL = () => String(process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '').trim().replace(/\/+$/, '')
const REST_TOKEN = () => String(process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '').trim()

const mem = new Map()
const MEM_CAP = 20000

function memPrune(now) {
  if (mem.size <= MEM_CAP) return
  for (const [k, e] of mem) if (e.exp && e.exp <= now) mem.delete(k)
  if (mem.size > MEM_CAP) for (const k of mem.keys()) { mem.delete(k); if (mem.size <= MEM_CAP / 2) break }
}

function memLive(key, now) {
  const e = mem.get(key)
  if (!e) return null
  if (e.exp && e.exp <= now) { mem.delete(key); return null }
  return e
}

function memExec(cmd, now) {
  const op = String(cmd[0]).toUpperCase()
  const key = String(cmd[1])
  if (op === 'INCR') {
    const e = memLive(key, now)
    const v = (e ? Number(e.v) : 0) + 1
    mem.set(key, { v: String(v), exp: e ? e.exp : 0 })
    return v
  }
  if (op === 'EXPIRE') {
    const e = memLive(key, now)
    if (!e) return 0
    e.exp = now + Number(cmd[2]) * 1000
    return 1
  }
  if (op === 'GET') {
    const e = memLive(key, now)
    return e ? e.v : null
  }
  if (op === 'EXISTS') return memLive(key, now) ? 1 : 0
  if (op === 'SET') {
    const rest = cmd.slice(3).map((x) => String(x).toUpperCase())
    const nx = rest.includes('NX')
    const exIdx = rest.indexOf('EX')
    if (nx && memLive(key, now)) return null
    mem.set(key, { v: String(cmd[2]), exp: exIdx >= 0 ? now + Number(cmd.slice(3)[exIdx + 1]) * 1000 : 0 })
    return 'OK'
  }
  throw new Error('unsupported')
}

export const remoteConfigured = () => Boolean(REST_URL() && REST_TOKEN())

export async function run(cmds) {
  if (remoteConfigured()) {
    try {
      const r = await fetch(REST_URL() + '/pipeline', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + REST_TOKEN(), 'Content-Type': 'application/json' },
        body: JSON.stringify(cmds),
        signal: AbortSignal.timeout(2000),
        redirect: 'error'
      })
      if (r.ok) {
        const arr = await r.json()
        if (Array.isArray(arr) && arr.length === cmds.length && arr.every((x) => x && !x.error)) return arr.map((x) => x.result)
      }
    } catch {}
  }
  const now = Date.now()
  memPrune(now)
  return cmds.map((c) => memExec(c, now))
}

export async function claim(key, ttlSec) {
  const [r] = await run([['SET', key, '1', 'EX', ttlSec, 'NX']])
  return r === 'OK'
}

export async function put(key, ttlSec, value = '1') {
  await run([['SET', key, value, 'EX', ttlSec]])
}

export async function has(key) {
  const [r] = await run([['EXISTS', key]])
  return Number(r) > 0
}

export function resetMemory() {
  mem.clear()
}
