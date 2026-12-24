import crypto from 'node:crypto'
import dgram from 'node:dgram'
import { promises as fs } from 'node:fs'
import http from 'node:http'
import os from 'node:os'
import path from 'node:path'

const COOKIE = 'hikayati'

/** This computer's address on the home network: the one it would use to reach outside. Nothing is sent. */
function address() {
  return new Promise((resolve) => {
    const first = () => Object.values(os.networkInterfaces()).flat().find((a) => a.family === 'IPv4' && !a.internal)?.address ?? null
    const socket = dgram.createSocket('udp4')
    const finish = (found) => { socket.close(); resolve(found && found !== '0.0.0.0' ? found : first()) }
    socket.once('error', () => finish(null))
    socket.connect(9, '192.0.2.1', () => finish(socket.address().address))
  })
}

/**
 * A second door to the same notebook, for the person's phone on the same Wi-Fi. It is closed until they open it
 * in Settings, and whoever comes through must hold the secret key from the QR code.
 */
export function createPhone({ dir, port, host = '0.0.0.0' }) {
  const file = path.join(dir, 'phone.json')
  let key = null, server = null, handler = null

  async function listen() {
    server = http.createServer(handler)
    await new Promise((resolve, reject) => server.once('error', reject).listen(port, host, resolve))
    server.on('error', (error) => console.error(error))
  }
  const matches = (given) => {
    if (!key || typeof given !== 'string') return false
    const [a, b] = [given, key].map((v) => crypto.createHash('sha256').update(v).digest())
    return crypto.timingSafeEqual(a, b)
  }

  return {
    /** handle: the request listener for phones. Opens the door again if it was open last time. */
    async start(handle) {
      handler = handle
      const saved = await fs.readFile(file, 'utf8').then(JSON.parse).catch(() => null)
      if (typeof saved?.key !== 'string' || saved.key.length < 32) return
      key = saved.key
      await listen().catch((error) => { server = null; console.error(error) })
    },
    async open() {
      if (server) return
      key ??= crypto.randomBytes(24).toString('base64url')
      await listen().catch((error) => { server = null; throw error })
      await fs.mkdir(dir, { recursive: true })
      await fs.writeFile(file, JSON.stringify({ key }))
    },
    /** Closes the door and forgets the key, so phones connected before need a new code. */
    async close() {
      key = null
      await fs.rm(file, { force: true })
      const old = server
      server = null
      if (old) { old.closeAllConnections(); await new Promise((r) => old.close(r)) }
    },
    async status() {
      const ip = server && await address()
      return { on: Boolean(server), url: ip ? `http://${ip}:${server.address().port}/pair?key=${key}` : null }
    },
    matches,
    knows: (req) => (req.headers.cookie ?? '').split(/;\s*/).some((c) => c.startsWith(`${COOKIE}=`) && matches(c.slice(COOKIE.length + 1))),
    cookie: () => `${COOKIE}=${key}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict`,
  }
}
