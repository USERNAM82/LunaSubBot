// Site-files editor via GitHub Contents API. Requires a valid admin session with site:write.
const API = 'https://api.github.com'
const ALLOWED = /^(public\/[A-Za-z0-9_\-./]{1,150}|site\.json|vercel\.json)$/
const BLOCK = /(^|\/)\.\.(\/|$)|(^|\/)\.env|\.(map|zip|pem|key)$/i

function cfg() {
  const token = process.env.GITHUB_TOKEN || ''
  const repo = process.env.GITHUB_REPO || ''
  const branch = process.env.GITHUB_BRANCH || 'main'
  return token && /^[\w.-]+\/[\w.-]+$/.test(repo) ? { token, repo, branch } : null
}
async function gh(c, path, init = {}) {
  const r = await fetch(API + '/repos/' + c.repo + path, {
    ...init,
    headers: { Authorization: 'Bearer ' + c.token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'luna-admin', ...(init.headers || {}) },
    signal: AbortSignal.timeout(20000)
  })
  const j = await r.json().catch(() => ({}))
  return { status: r.status, j }
}

export async function handleSiteFiles({ ctx, res, p, method, parsed, query, sess, send, fail, callBot, botUrl }) {
  if (!sess) return fail(ctx, res, 401, 'unauthorized')
  let me
  try {
    const up = await callBot({ botUrl, path: '/api/sub/admin/me', method: 'GET', body: '', session: sess.s, ip: ctx.ip, query: '', timeoutMs: 15000 })
    me = JSON.parse(up.body)
    if (up.status !== 200 || !me.perms) return fail(ctx, res, 401, 'unauthorized')
  } catch { return fail(ctx, res, 503, 'bot_offline') }
  const need = method === 'POST' ? 'site:write' : 'site:read'
  if (!me.perms.includes(need)) return fail(ctx, res, 403, 'forbidden')
  if (method === 'POST' && me.readonly) return fail(ctx, res, 423, 'readonly')
  if (method === 'POST' && !(me.stepup > Date.now())) return fail(ctx, res, 403, 'stepup_required')
  const c = cfg()
  if (!c) return send(ctx, res, 200, { success: false, code: 'not_configured', error: 'GITHUB_TOKEN / GITHUB_REPO غير مضبوطة' })
  const q = new URLSearchParams(query || '')
  try {
    if (p === 'admin/site-files/tree') {
      const r = await gh(c, '/git/trees/' + encodeURIComponent(c.branch) + '?recursive=1')
      if (r.status !== 200) return send(ctx, res, 200, { success: false, code: 'github', error: 'github ' + r.status })
      const files = (r.j.tree || []).filter((x) => x.type === 'blob' && ALLOWED.test(x.path) && !BLOCK.test(x.path)).map((x) => ({ path: x.path, size: x.size, sha: x.sha }))
      return send(ctx, res, 200, { success: true, files })
    }
    if (p === 'admin/site-files/file') {
      const path = q.get('path') || ''
      if (!ALLOWED.test(path) || BLOCK.test(path)) return fail(ctx, res, 403, 'forbidden')
      const r = await gh(c, '/contents/' + path.split('/').map(encodeURIComponent).join('/') + '?ref=' + encodeURIComponent(c.branch))
      if (r.status !== 200 || r.j.encoding !== 'base64') return send(ctx, res, 200, { success: false, code: 'not_found', error: 'غير موجود/كبير' })
      return send(ctx, res, 200, { success: true, path, sha: r.j.sha, content: Buffer.from(r.j.content, 'base64').toString('utf8') })
    }
    if (p === 'admin/site-files/commit') {
      const { path, content, sha, message } = parsed
      if (!ALLOWED.test(path) || BLOCK.test(path)) return fail(ctx, res, 403, 'forbidden')
      const r = await gh(c, '/contents/' + path.split('/').map(encodeURIComponent).join('/'), {
        method: 'PUT',
        body: JSON.stringify({ message: (message || 'admin: update ' + path) + ' [by ' + me.user + ']', content: Buffer.from(content, 'utf8').toString('base64'), branch: c.branch, ...(sha ? { sha } : {}) })
      })
      if (r.status === 409 || r.status === 422) return send(ctx, res, 409, { success: false, code: 'conflict', error: 'تعارض: الملف تغيّر، أعد التحميل' })
      if (r.status >= 300) return send(ctx, res, 200, { success: false, code: 'github', error: 'github ' + r.status })
      return send(ctx, res, 200, { success: true, sha: r.j.content?.sha, commit: r.j.commit?.sha })
    }
  } catch { return send(ctx, res, 200, { success: false, code: 'github', error: 'github unreachable' }) }
  return fail(ctx, res, 404, 'not_found')
}
