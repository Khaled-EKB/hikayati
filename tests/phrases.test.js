import test from 'node:test'
import assert from 'node:assert/strict'
import { PHRASES, phraseOf } from '../src/phrases.js'

test('every date has its own phrase in both languages', () => {
  assert.deepEqual(PHRASES.map((m) => m.length), [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])
  const all = PHRASES.flat()
  for (const lang of ['ar', 'en']) {
    const seen = new Set()
    for (const p of all) {
      assert.ok(p[lang]?.trim() && p[lang].length <= { ar: 95, en: 130 }[lang], `${lang}: ${p.ar} / ${p.en}`)
      assert.equal(/[\u0600-\u06FF]/.test(p[lang]), lang === 'ar', p[lang])
      assert.ok(!/[A-Za-z]/.test(lang === 'ar' ? p.ar : ''), p.ar)
      assert.ok(!seen.has(p[lang]), `twice: ${p[lang]}`)
      seen.add(p[lang])
    }
  }
  assert.equal(phraseOf('2028-02-29', 'en'), PHRASES[1][28].en)
  assert.equal(phraseOf('2026-12-31', 'ar'), PHRASES[11][30].ar)
})
