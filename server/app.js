import http from 'node:http'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { isValidState } from '../shared/model.js'

const MAX_BODY = 5 * 1024 * 1024
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' }
const LOCAL = /^(127\.0\.0\.1|localhost)(:\d+)?$/
const NETWORK = /^\d{1,3}(\.\d{1,3}){3}(:\d+)?$/ // phones come by address, so another site's name can never point here

class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code }
}

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

async function readJson(req) {
  if (!/^application\/json\b/.test(req.headers['content-type'] ?? '')) throw new HttpError(415, 'json_only')
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    size += chunk.length
    if (size > MAX_BODY) throw new HttpError(413, 'too_large')
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')) } catch { throw new HttpError(400, 'bad_json') }
}

async function serveFile(res, root, pathname, change = (body) => body) {
  let decoded
  try { decoded = decodeURIComponent(pathname) } catch { throw new HttpError(400, 'bad_path') }
  const file = path.resolve(root, `.${decoded === '/' ? '/index.html' : decoded}`)
  if (!file.startsWith(path.resolve(root) + path.sep)) throw new HttpError(404, 'not_found')
  let body
  try { body = await fs.readFile(file) } catch { throw new HttpError(404, 'not_found') }
  res.writeHead(200, {
    'Content-Type': TYPES[path.extname(file)] ?? 'application/octet-stream',
    'Cache-Control': pathname.startsWith('/assets/') ? 'max-age=31536000, immutable' : 'no-cache',
    'X-Content-Type-Options': 'nosniff',
  })
  res.end(change(body, file))
}
// Added to a phone's home screen, the page must open at its own address, which holds the key.
const forPhone = (body, file) => (file.endsWith('index.html') ? body.toString('utf8').replace(/<link rel="manifest"[^>]*>/, '') : body)

export function createApp({ store, root, reminder, phone }) {
  async function handle(req, res, away) {
    // Only this computer may read or change the notebook, and phones it was connected to.
    const host = req.headers.host ?? '', origin = req.headers.origin?.replace(/^http:\/\//, '')
    if (!(away ? NETWORK : LOCAL).test(host)) throw new HttpError(403, 'local_only')
    if (origin !== undefined && !(away ? origin === host : LOCAL.test(origin))) throw new HttpError(403, 'local_only')

    const { pathname, searchParams } = new URL(req.url, 'http://localhost')
    if (away && pathname === '/pair') {
      const key = searchParams.get('key')
      if (!phone.matches(key)) throw new HttpError(403, 'unpaired')
      res.writeHead(303, { 'Set-Cookie': phone.cookie(), Location: `/#key=${key}`, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' })
      return res.end()
    }
    if (away && pathname.startsWith('/api/') && !phone.knows(req)) throw new HttpError(401, 'unpaired')
    if (pathname === '/api/phone' && phone && !away) {
      if (req.method === 'POST') await ((await readJson(req))?.on === true ? phone.open() : phone.close())
      else if (req.method !== 'GET') throw new HttpError(405, 'method')
      return send(res, 200, await phone.status())
    }
    if (pathname === '/api/state') {
      if (req.method === 'GET') return send(res, 200, { app: 'hibr', ...(await store.read()) })
      if (req.method !== 'PUT') throw new HttpError(405, 'method')
      const body = await readJson(req)
      if (!Number.isInteger(body?.rev) || !isValidState(body.state)) throw new HttpError(422, 'invalid_state')
      const result = await store.save(body.rev, body.state)
      return result.conflict
        ? send(res, 409, { error: 'conflict', rev: result.rev, state: result.state })
        : send(res, 200, { rev: result.rev })
    }
    if (pathname === '/api/reminder') {
      if (req.method !== 'POST') throw new HttpError(405, 'method')
      await readJson(req)
      await reminder.preview()
      return send(res, 200, {})
    }
    if (pathname.startsWith('/api/')) throw new HttpError(404, 'not_found')
    if (req.method !== 'GET' && req.method !== 'HEAD') throw new HttpError(405, 'method')
    return serveFile(res, root, pathname, away ? forPhone : undefined)
  }

  const listener = (away) => (req, res) => {
    handle(req, res, away).catch((error) => {
      if (!(error instanceof HttpError)) console.error(error)
      if (res.headersSent) return res.destroy()
      send(res, error.status ?? 500, { error: error instanceof HttpError || error.code === 'DAMAGED' ? error.code : 'server' })
    })
  }
  const server = http.createServer(listener(false))
  server.phoneListener = listener(true)
  return server
}
