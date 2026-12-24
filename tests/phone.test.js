import test from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { createApp } from '../server/app.js'
import { createPhone } from '../server/phone.js'
import { createStore } from '../server/store.js'

const JSON_TYPE = { 'Content-Type': 'application/json' }
test('a phone gets in only with the key, and only while the door is open', async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'hibr-'))
  await fs.writeFile(path.join(dir, 'index.html'), '<link rel="manifest" href="/m"><p>hi</p>')
  const phone = createPhone({ dir, port: 0, host: '127.0.0.1' })
  const server = createApp({ store: createStore(dir), root: dir, phone })
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  await phone.start(server.phoneListener)
  t.after(async () => { await phone.close(); server.closeAllConnections(); await new Promise((r) => server.close(r)); await fs.rm(dir, { recursive: true, force: true }) })
  const home = `http://127.0.0.1:${server.address().port}`
  const set = (on) => fetch(`${home}/api/phone`, { method: 'POST', headers: JSON_TYPE, body: JSON.stringify({ on }) }).then((r) => r.json())

  assert.deepEqual(await fetch(`${home}/api/phone`).then((r) => r.json()), { on: false, url: null })
  const { on, url } = await set(true)
  assert.equal(on, true)
  const { port, searchParams } = new URL(url), key = searchParams.get('key'), away = `http://127.0.0.1:${port}`
  const get = (p, headers = {}, options = {}) => fetch(away + p, { headers, redirect: 'manual', ...options })

  assert.equal((await get('/api/state')).status, 401)
  assert.equal((await get('/api/state', { Cookie: 'hikayati=wrong' })).status, 401)
  assert.equal((await get('/pair?key=wrong')).status, 403)
  assert.equal((await get('/pair')).status, 403)
  const paired = await get(`/pair?key=${key}`)
  assert.equal(paired.status, 303)
  assert.match(paired.headers.get('set-cookie'), /HttpOnly; SameSite=Strict/)
  const Cookie = paired.headers.get('set-cookie').split(';')[0]
  assert.equal((await get('/api/state', { Cookie })).status, 200)
  assert.equal(await (await get('/')).text(), '<p>hi</p>')
  assert.equal((await get('/api/phone', { Cookie })).status, 404)
  assert.equal((await get('/api/state', { Cookie, Origin: 'http://evil.example' })).status, 403)
  const named = await new Promise((resolve, reject) => http.get({ port, host: '127.0.0.1', path: '/api/state', headers: { Cookie, Host: 'evil.example' } }, (r) => { r.resume(); resolve(r.statusCode) }).on('error', reject))
  assert.equal(named, 403)

  await set(false)
  await assert.rejects(get('/api/state', { Cookie }))
  const again = await set(true)
  assert.notEqual(new URL(again.url).searchParams.get('key'), key)
  assert.equal((await fetch(`${new URL(again.url).origin.replace(/\/\/.*:/, '//127.0.0.1:')}/api/state`, { headers: { Cookie } })).status, 401)
})
