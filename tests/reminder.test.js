import test from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { emptyState } from '../shared/model.js'
import { isTimeToRemind, reminderFor } from '../shared/reminder.js'
import { createReminder, toastXml } from '../server/reminder.js'

const day = '2026-12-24'
const at = (time, d = day) => new Date(`${d}T${time}:00`)
const task = (title, more) => ({ id: title, title, ink: 'blue', date: day, repeat: 'none', doneOn: [], endedOn: null, ...more })
const goal = { id: 'g', title: 'g', ink: 'blue', year: 2026, createdOn: '2026-02-01', checkins: {}, snoozedUntil: null, kind: 'count', target: 10, current: 4, unit: '' }

test('reminds once a day, from the chosen time on', () => {
  const s = emptyState()
  assert.equal(isTimeToRemind(s, at('08:59'), ''), false)
  assert.equal(isTimeToRemind(s, at('09:00'), ''), true)
  assert.equal(isTimeToRemind(s, at('15:00'), `2026-12-23 09:00`), true)
  assert.equal(isTimeToRemind(s, at('15:00'), `${day} 09:00`), false)
  assert.equal(isTimeToRemind({ ...s, reminder: { on: true, time: '20:00' } }, at('20:00'), `${day} 09:00`), true)
  assert.equal(isTimeToRemind({ ...s, reminder: { on: true, time: '08:00' } }, at('15:00'), `${day} 09:00`), false)
  assert.equal(isTimeToRemind({ ...s, reminder: { on: false, time: '09:00' } }, at('15:00'), ''), false)
})
test('says what is waiting, in both languages', () => {
  const s = { ...emptyState(), tasks: [task('a'), task('b'), task('c'), task('d'), task('old', { date: '2026-12-20' }), task('x', { doneOn: [day] })], goals: [goal] }
  assert.deepEqual(reminderFor({ ...s, lang: 'en' }, day), { title: '4 tasks for today', lines: ['a, b, c and 1 more', '1 task left over from earlier days, Monthly review: 1 yearly goal waiting for your answer'] })
  assert.equal(reminderFor(s, day).title, 'عندك 4 مهام اليوم')
  assert.equal(reminderFor({ ...emptyState(), lang: 'en' }, day).title, 'What’s on for today?')
  assert.equal(reminderFor({ ...emptyState(), tasks: [task('x', { doneOn: [day] })] }, day), null)
  assert.equal(reminderFor({ ...emptyState(), lang: 'en', goals: [goal] }, '2027-01-01').title, 'What will you carry on from 2026?')
})
test('task text cannot change the notification', () => {
  const xml = toastXml({ title: `<a>&"'`, lines: ['ب\u0001'] }, 'http://localhost:4870')
  assert.ok(xml.includes('<text>&#60;a&#62;&#38;&#34;&#39;</text>') && !xml.includes('\u0001'))
})
test('a failing notification is not repeated, and a restart does not repeat a shown one', async (t) => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'hibr-'))
  t.after(() => fs.rm(dir, { recursive: true, force: true }))
  let calls = 0
  const make = () => createReminder({ store: { read: async () => ({ state: emptyState() }) }, dir, now: () => at('10:00'), show: async () => { calls++; throw new Error('off') } })
  await assert.rejects(make().check())
  assert.equal(await make().check(), false)
  assert.equal(calls, 1)
})
