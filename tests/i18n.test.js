import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { TEXT, inkName, storedInkName } from '../src/i18n.js'

const shape = (v) => (Array.isArray(v) ? v.length : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort().map(([k, x]) => [k, shape(x)])) : typeof v)
test('both languages have exactly the same texts', () => { assert.deepEqual(shape(TEXT.en), shape(TEXT.ar)) })
test('no Arabic is left in the English texts, except the language button', () => {
  const words = (v) => (typeof v === 'string' ? [v] : typeof v === 'function' ? [String(v)] : Object.values(v).flatMap(words))
  assert.deepEqual(words({ ...TEXT.en, other: '' }).filter((x) => /[\u0600-\u06FF]/.test(x)), [])
})
test('every text a component asks for exists', () => {
  const dir = new URL('../src/components/', import.meta.url)
  const code = [...readdirSync(dir).map((f) => readFileSync(new URL(f, dir), 'utf8')), readFileSync(new URL('../src/App.jsx', import.meta.url), 'utf8')].join('\n')
  const missing = [...code.matchAll(/(?<![\w.])t\.(\w+)/g)].map((x) => x[1]).filter((k) => !(k in TEXT.ar))
  assert.deepEqual([...new Set(missing)], [])
})
test('English dates and counts', () => {
  const t = TEXT.en
  assert.equal(`${t.weekday('2026-12-24')} ${t.date('2026-12-24')}`, 'Thursday 24 December')
  assert.equal(t.late(1), '1 task left over from earlier days')
  assert.equal(t.late(2), '2 tasks left over from earlier days')
})
test('starting ink names follow the language, chosen names stay', () => {
  const inks = { ...TEXT.ar.inks, red: 'Exam' }
  assert.equal(inkName(inks, 'blue', TEXT.en), 'Study')
  assert.equal(inkName(inks, 'red', TEXT.en), 'Exam')
  assert.equal(storedInkName('Study', 'blue', TEXT.en), TEXT.ar.inks.blue)
})
