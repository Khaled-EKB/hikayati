import { spawn } from 'node:child_process'
import { appendFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
import { createPhone } from './phone.js'
import { createReminder, showToast } from './reminder.js'
import { createStore } from './store.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.PORT ?? 4870)
const dataDir = process.env.HIBR_DATA ?? path.join(here, '..', 'data')
const url = `http://localhost:${port}`

function openBrowser() {
  if (!process.argv.includes('--open')) return
  const [command, args] = process.platform === 'win32' ? ['explorer.exe', [url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]]
  spawn(command, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref()
}

const store = createStore(dataDir)
const reminder = createReminder({ store, dir: dataDir, show: (message) => showToast(message, url) })
const phone = createPhone({ dir: dataDir, port: port + 1 })
const server = createApp({ store, reminder, phone, root: path.join(here, '..', 'dist') })
server.on('error', async (error) => {
  if (error.code !== 'EADDRINUSE') throw error
  const running = await fetch(`${url}/api/state`).then((r) => r.json()).then((b) => b.app === 'hibr' || b.error === 'DAMAGED').catch(() => false)
  if (running) {
    console.log(`Hikayati is already running: ${url}`)
    openBrowser()
  } else {
    console.error(`Port ${port} is used by another program. Close it, or set PORT to another number.`)
    process.exitCode = 1
  }
})
server.listen(port, '127.0.0.1', () => {
  console.log(`Hikayati is running: ${url}`)
  openBrowser()
  reminder.start()
  phone.start(server.phoneListener)
})

// It runs without a window, so whatever goes wrong is written down.
const log = path.join(dataDir, 'errors.txt')
const note = (error) => { try { mkdirSync(dataDir, { recursive: true }); appendFileSync(log, `${new Date().toISOString()} ${error?.stack ?? error}\n`) } catch { /* nowhere left to report */ } }
const print = console.error
console.error = (...args) => { args.forEach(note); print(...args) }
process.on('uncaughtException', (error) => { console.error(error); process.exit(1) })
