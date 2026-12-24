import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createApp } from '../server/app.js'
import { createStore } from '../server/store.js'
import { emptyState } from '../shared/model.js'

async function start(t) {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'hibr-'))
  const root = path.join(dir, 'dist')
  await fs.mkdir(root)
  await fs.writeFile(path.join(root, 'index.html'), '<p>hibr</p>')
  await fs.writeFile(path.join(dir, 'secret.txt'), 'secret')
  const server = createApp({ store: createStore(path.join(dir, 'data')), root })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  t.after(async () => { server.closeAllConnections(); await new Promise((r) => server.close(r)); await fs.rm(dir, { recursive: true, force: true }) })
  const port = server.address().port
  const url = `http://127.0.0.1:${port}`
  return {
    dir, port, url,
    put: (body, headers = {}) => fetch(`${url}/api/state`, { method: 'PUT', headers: { 'Content-Type': 'application/json', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) }),
    get: () => fetch(`${url}/api/state`),
  }
}
const withTask = (title) => ({ ...emptyState(), tasks: [{ id: title, title, ink: 'blue', date: '2026-12-24', repeat: 'none', doneOn: [], endedOn: null }] })
const raw = (port, p, headers) => new Promise((resolve, reject) => http.get({ port, host: '127.0.0.1', path: p, headers }, (r) => { r.resume(); resolve(r.statusCode) }).on('error', reject))

test('saves and reads back Arabic text', async (t) => {
  const s = await start(t)
  assert.equal((await (await s.get()).json()).rev, 0)
  assert.deepEqual(await (await s.put({ rev: 0, state: withTask('أدرس خوارزميات') })).json(), { rev: 1 })
  const back = await (await s.get()).json()
  assert.equal(back.state.tasks[0].title, 'أدرس خوارزميات')
})
test('a stale window cannot overwrite newer work', async (t) => {
  const s = await start(t)
  await s.put({ rev: 0, state: withTask('a') })
  const res = await s.put({ rev: 0, state: withTask('b') })
  assert.equal(res.status, 409)
  assert.equal((await res.json()).state.tasks[0].title, 'a')
})
test('of many saves at once exactly one wins', async (t) => {
  const s = await start(t)
  const codes = await Promise.all(Array.from({ length: 12 }, (_, i) => s.put({ rev: 0, state: withTask(`${i}`) }).then((r) => r.status)))
  assert.equal(codes.filter((c) => c === 200).length, 1)
})
test('refuses malformed input', async (t) => {
  const s = await start(t)
  assert.equal((await s.put('{')).status, 400)
  assert.equal((await s.put('null')).status, 422)
  assert.equal((await s.put({ rev: 0, state: {} })).status, 422)
  assert.equal((await s.put({ rev: 0, state: emptyState() }, { 'Content-Type': 'text/plain' })).status, 415)
})
test('refuses other websites', async (t) => {
  const s = await start(t)
  assert.equal((await s.put({ rev: 0, state: emptyState() }, { Origin: 'https://evil.example' })).status, 403)
  assert.equal(await raw(s.port, '/api/state', { Host: 'evil.example' }), 403)
})
test('serves the page and nothing outside it', async (t) => {
  const s = await start(t)
  assert.match(await (await fetch(s.url)).text(), /hibr/)
  for (const p of ['/../secret.txt', '/%2e%2e/secret.txt', '/..%5csecret.txt', '/%2e%2e%2fsecret.txt']) assert.notEqual(await raw(s.port, p, {}), 200, p)
})
test('a damaged file is reported and never overwritten', async (t) => {
  const s = await start(t)
  const file = path.join(s.dir, 'data', 'hibr.json')
  await fs.mkdir(path.dirname(file))
  await fs.writeFile(file, '{"rev": 3, "sta')
  t.mock.method(console, 'error', () => {})
  assert.deepEqual([(await s.get()).status, (await s.put({ rev: 0, state: emptyState() })).status], [500, 500])
  assert.equal(await fs.readFile(file, 'utf8'), '{"rev": 3, "sta')
})
test('keeps a copy from before the first change of the day', async (t) => {
  const s = await start(t)
  for (let i = 0; i < 3; i++) await s.put({ rev: i, state: withTask(`v${i}`) })
  const files = await fs.readdir(path.join(s.dir, 'data', 'backups'))
  assert.equal(files.length, 1)
  assert.match(await fs.readFile(path.join(s.dir, 'data', 'backups', files[0]), 'utf8'), /v0/)
})
