import test from 'node:test'
import assert from 'node:assert/strict'
import * as m from '../shared/model.js'

const task = (o = {}) => ({ id: 't', title: 'x', ink: 'blue', date: '2026-12-20', repeat: 'none', doneOn: [], endedOn: null, ...o })
const count = (o = {}) => ({ id: 'g', title: 'كتب', ink: 'green', year: 2026, kind: 'count', unit: 'كتاب', target: 12, current: 0, createdOn: '2026-03-10', checkins: {}, snoozedUntil: null, ...o })
const steps = (...done) => ({ id: 's', title: 'مشروع', ink: 'red', year: 2026, kind: 'steps', steps: done.map((d, i) => ({ id: `${i}`, title: `${i}`, done: d })), createdOn: '2026-03-10', checkins: {}, snoozedUntil: null })

test('days cross months, years and leap days', () => {
  assert.equal(m.addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(m.addDays('2028-02-28', 1), '2028-02-29')
  assert.equal(m.addDays('2027-03-01', -1), '2027-02-28')
})
test('every day of two years steps by exactly one, across clock changes', () => {
  let d = '2026-01-01'
  for (let i = 0; i < 730; i++) { const n = m.addDays(d, 1); assert.notEqual(n, d); assert.equal(m.addDays(n, -1), d); d = n }
  assert.equal(d, '2028-01-01')
})
test('the week starts on Saturday and holds the day', () => {
  const w = m.weekOf('2026-12-24')
  assert.deepEqual([w[0], w[6]], ['2026-12-19', '2026-12-25'])
  assert.equal(m.weekOf('2026-12-19')[0], '2026-12-19')
})
test('the date reads in Arabic', () => {
  assert.equal(`${m.weekdayName('2026-12-24')} ${m.formatDay('2026-12-24')}`, 'الخميس 24 كانون الأول')
})
test('year elapsed', () => { assert.equal(m.yearElapsed('2026-01-01'), 0); assert.equal(m.yearElapsed('2026-12-24'), 98) })

test('repeating tasks occur on the right days', () => {
  const daily = task({ repeat: 'daily', endedOn: '2026-12-23' })
  assert.deepEqual(['2026-12-19', '2026-12-20', '2026-12-22', '2026-12-23'].map((d) => m.occursOn(daily, d)), [false, true, true, false])
  const weekly = task({ repeat: 'weekly' })
  assert.deepEqual(['2026-12-20', '2026-12-26', '2026-12-27', '2027-01-03'].map((d) => m.occursOn(weekly, d)), [true, false, true, true])
})
test('finishing a repeating task counts for that day only', () => {
  const t = m.toggleDone(task({ repeat: 'daily' }), '2026-12-21')
  assert.equal(m.isDone(t, '2026-12-21'), true)
  assert.equal(m.isDone(t, '2026-12-22'), false)
  assert.deepEqual(m.toggleDone(t, '2026-12-21').doneOn, [])
})
test('finished tasks sink below open ones', () => {
  const list = [task({ id: 'a', doneOn: ['2026-12-20'] }), task({ id: 'b' }), task({ id: 'c' })]
  assert.deepEqual(m.tasksOn(list, '2026-12-20').map((t) => t.id), ['b', 'c', 'a'])
})
test('overdue holds only unfinished one-time tasks from the past', () => {
  const list = [task({ id: 'late' }), task({ id: 'done', doneOn: ['2026-12-20'] }), task({ id: 'daily', repeat: 'daily' }), task({ id: 'today', date: '2026-12-24' })]
  assert.deepEqual(m.overdue(list, '2026-12-24').map((t) => t.id), ['late'])
})
test('removing a repeating task keeps its history', () => {
  const [t] = m.removeTask([task({ repeat: 'daily', doneOn: ['2026-12-20', '2026-12-22'] })], 't', '2026-12-22')
  assert.equal(t.endedOn, '2026-12-22')
  assert.deepEqual(t.doneOn, ['2026-12-20'])
  assert.deepEqual(m.removeTask([task({ repeat: 'daily' })], 't', '2026-12-20'), [])
  assert.deepEqual(m.removeTask([task()], 't', '2026-12-24'), [])
})

test('remaining percent', () => {
  assert.equal(m.remaining(count()), 100)
  assert.equal(m.remaining(count({ current: 3 })), 75)
  assert.equal(m.remaining(count({ current: 12 })), 0)
  assert.equal(m.remaining(count({ current: 20 })), 0)
  assert.equal(m.remaining(count({ target: 1000, current: 999 })), 1)
  assert.equal(m.remaining(count({ target: 1000, current: 1 })), 99)
  assert.equal(m.remaining(steps(true, false, false)), 67)
  assert.equal(m.remaining(steps()), 100)
})
test('average remaining', () => {
  assert.equal(m.averageRemaining([]), null)
  assert.equal(m.averageRemaining([count({ current: 12 }), count({ id: 'h' })]), 50)
})
test('the monthly question appears once a month until answered', () => {
  const today = '2026-12-24', ids = (g, d = today) => m.dueCheckins([g], d).length
  assert.equal(ids(count()), 1)
  assert.equal(ids(count({ createdOn: '2026-12-01' })), 0, 'written this month')
  assert.equal(ids(count({ current: 12 })), 0, 'finished')
  assert.equal(ids(count({ year: 2027 })), 0, 'next year')
  assert.equal(ids(count({ snoozedUntil: '2026-12-25' })), 0, 'put off')
  assert.equal(ids(count({ snoozedUntil: '2026-12-25' }), '2026-12-25'), 1, 'asked again')
  const answered = m.answerCheckin(count({ createdOn: '2026-10-05' }), '2026-11-30', { moved: true, note: ' تمام ', progress: { current: 6 } })
  assert.deepEqual(answered.checkins, { '2026-11': { moved: true, note: 'تمام', left: 50 } })
  assert.equal(ids(answered, '2026-11-30'), 0)
  assert.equal(ids(answered, '2026-12-01'), 1, 'asked in the next month')
})
test('a next-year goal written in December is asked about in January', () => {
  assert.equal(m.dueCheckins([count({ year: 2027, createdOn: '2026-12-24' })], '2027-01-01').length, 1)
})
test('carrying a goal keeps only what is left', () => {
  let n = 0; const id = () => `n${n++}`
  const c = m.carryGoal(count({ current: 5 }), 2027, '2026-12-24', id)
  assert.deepEqual([c.target, c.current, c.year], [7, 0, 2027])
  assert.equal(m.carryGoal(steps(true, false, false), 2027, '2026-12-24', id).steps.length, 2)
})
test('validation', () => {
  const s = { ...m.emptyState(), tasks: [task()], goals: [count(), steps(true)] }
  assert.equal(m.isValidState(m.emptyState()), true)
  assert.equal(m.isValidState(s), true)
  for (const bad of [null, [], {}, { ...s, tasks: [task(), task()] }, { ...s, tasks: [task({ title: '  ' })] }, { ...s, tasks: [task({ date: '2026-02-31' })] },
    { ...s, goals: [count({ target: 0 })] }, { ...s, goals: [count({ current: null })] }, { ...s, inks: {} }]) assert.equal(m.isValidState(bad), false)
})
test('numbers typed in Arabic or Western digits', () => {
  assert.deepEqual(['12', '١٢', '۱۲', '٢٫٥', ' 7 ', '0'].map(m.parseNumber), [12, 12, 12, 2.5, 7, 0])
  assert.deepEqual(['', 'سبعة', '-3', '1e3', '1.2.3', '9'.repeat(400)].map(m.parseNumber), Array(6).fill(null))
})
test('Arabic counting', () => {
  assert.deepEqual([1, 2, 3, 10, 11, 100, 103].map(m.countTasks), ['مهمة', 'مهمتين', '3 مهام', '10 مهام', '11 مهمة', '100 مهمة', '103 مهام'])
})
test('edge cases found in review', () => {
  const goal = { id: 'g', title: 'x', ink: 'blue', year: 2026, createdOn: '2026-01-01', checkins: {}, snoozedUntil: null }
  const wrap = (g) => ({ ...m.emptyState(), goals: [g] })
  assert.equal(m.isValidState(wrap({ ...goal, kind: 'steps', steps: [null] })), false)
  const tiny = m.carryGoal({ ...goal, kind: 'count', unit: 'x', target: 0.001, current: 0.0009 }, 2027, '2026-12-24', () => 'n')
  assert.equal(m.isValidState(wrap(tiny)), true)
  const dec = m.carryGoal({ ...goal, kind: 'count', unit: 'x', target: 0.3, current: 0.1 }, 2027, '2026-12-24', () => 'n')
  assert.equal(dec.target, 0.2)
  const [t] = m.removeTask([{ id: 't', date: '2026-01-01', repeat: 'daily', doneOn: [], endedOn: '2026-02-01' }], 't', '2026-05-01')
  assert.equal(t.endedOn, '2026-02-01')
})
test('daily notes: one per day, empty ones go away, older notebooks stay valid', () => {
  const one = m.writeNote(undefined, '2026-12-24', ' hi\n')
  assert.deepEqual(one, { '2026-12-24': ' hi\n' })
  assert.deepEqual(m.writeNote(one, '2026-12-24', '  \n'), {})
  const { notes: _, ...old } = m.emptyState()
  assert.equal(m.isValidState(old), true)
  assert.equal(m.isValidState({ ...old, notes: one }), true)
  for (const notes of [null, [], { today: 'x' }, { '2026-02-30': 'x' }, { '2026-12-24': '' }, { '2026-12-24': 5 }, { '2026-12-24': 'x'.repeat(5001) }]) assert.equal(m.isValidState({ ...old, notes }), false)
})
test('last year\'s unfinished goals are asked about once', () => {
  const goal = (id, more) => ({ id, title: id, ink: 'blue', year: 2026, createdOn: '2026-02-01', checkins: {}, snoozedUntil: null, kind: 'count', target: 10, current: 4, unit: '', ...more })
  const goals = [goal('open'), goal('done', { current: 10 }), goal('left', { leftBehind: true }), goal('gone', { year: 2025 }), goal('kept')]
  const copy = m.carryGoal(goals[4], 2027, '2027-01-01', () => 'copy')
  assert.deepEqual(m.unfinishedBefore([...goals, copy], 2027).map((g) => g.id), ['open'])
  assert.deepEqual(m.unfinishedBefore(goals, 2026).map((g) => g.id), ['gone'])
  assert.equal(m.isValidState({ ...m.emptyState(), goals: [...goals, copy], lang: 'en', reminder: { on: false, time: '23:59' } }), true)
  for (const bad of [{ lang: 'fr' }, { reminder: { on: true, time: '24:00' } }, { reminder: null }, { goals: [goal('x', { leftBehind: 1 })] }]) assert.equal(m.isValidState({ ...m.emptyState(), ...bad }), false)
})
