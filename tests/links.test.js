import test from 'node:test'
import assert from 'node:assert/strict'
import { carryGoal, editTask, emptyState, goalOf, isValidState, tasksOn, tickTask } from '../shared/model.js'
import { mergeStates } from '../shared/merge.js'
import { taskReminders } from '../shared/reminder.js'

const day = '2026-12-24'
const task = (id, more) => ({ id, title: id, ink: 'blue', date: day, repeat: 'none', doneOn: [], endedOn: null, ...more })
const base = { ink: 'blue', year: 2026, createdOn: '2026-02-01', checkins: {}, snoozedUntil: null }
const books = { ...base, id: 'books', title: 'books', kind: 'count', target: 12, current: 4, unit: 'x' }
const site = { ...base, id: 'site', title: 'site', kind: 'steps', steps: [{ id: 's1', title: '1', done: false }, { id: 's2', title: '2', done: false }] }
const state = (tasks, goals = [books, site]) => ({ ...emptyState(), tasks, goals })
const goal = (s, id) => s.goals.find((g) => g.id === id)

test('finishing a task moves its goal, and reopening takes it back', () => {
  const s = state([task('a', { goalId: 'books', amount: 2.5 }), task('b', { goalId: 'site', stepId: 's2' }), task('c')])
  const a = tickTask(s, 'a', day)
  assert.equal(goal(a, 'books').current, 6.5)
  assert.deepEqual(tickTask(a, 'a', day), s)
  const b = tickTask(s, 'b', day)
  assert.deepEqual(goal(b, 'site').steps.map((x) => x.done), [false, true])
  assert.deepEqual(tickTask(b, 'b', day), s)
  assert.deepEqual(tickTask(s, 'c', day).goals, s.goals)
  assert.ok(isValidState(a) && isValidState(b))
})
test('a task whose goal was deleted still works', () => {
  assert.deepEqual(tickTask(state([task('a', { goalId: 'gone' })]), 'a', day).tasks[0].doneOn, [day])
})
test('a daily task follows its goal into the new year', () => {
  const next = carryGoal(books, 2027, '2027-01-01', () => 'n'), steps = carryGoal(site, 2027, '2027-01-01', () => 'm')
  const daily = task('a', { repeat: 'daily', goalId: 'books' })
  assert.equal(goalOf([books, next], daily, day).id, 'books')
  assert.equal(goalOf([books, next], daily, '2027-01-02').id, 'n')
  const s = tickTask(state([task('b', { goalId: 'site', stepId: 's1' })], [site, steps]), 'b', '2027-01-02')
  assert.equal(goal(s, 'm').steps[0].done, true)
})
test('changing the goal of a finished task moves its work', () => {
  const s = tickTask(state([task('a', { goalId: 'books' })]), 'a', day)
  const moved = editTask(s, 'a', { goalId: 'site', stepId: 's1', amount: null })
  assert.equal(goal(moved, 'books').current, 4)
  assert.equal(goal(moved, 'site').steps[0].done, true)
  assert.equal(goal(editTask(s, 'a', { title: 'z' }), 'books').current, 5)
})
test('timed tasks come first, by time', () => {
  assert.deepEqual(tasksOn([task('a'), task('b', { time: '15:00' }), task('c', { time: '08:30' }), task('d')], day).map((t) => t.id), ['c', 'b', 'a', 'd'])
  assert.equal(isValidState(state([task('a', { time: '25:00' })])), false)
})
test('a timed task is announced once, shortly before', () => {
  const s = { ...state([task('a', { time: '10:00' }), task('n', { time: '00:05', date: '2026-12-25' }), task('d', { time: '10:00', doneOn: [day] })]), lang: 'en' }
  const at = (time, more = s, shown = []) => taskReminders(more, new Date(`${day}T${time}:00`), shown)
  assert.deepEqual(at('09:49'), [])
  assert.deepEqual(at('09:50'), [{ key: `${day} 10:00 a`, title: 'a', lines: ['At 10:00'] }])
  assert.deepEqual(at('09:55', s, [`${day} 10:00 a`]), [])
  assert.deepEqual(at('10:10'), [])
  assert.deepEqual(at('23:56').map((x) => x.title), ['n'])
  assert.deepEqual(at('09:55', { ...s, reminder: { on: true, time: '09:00', lead: null } }), [])
  assert.equal(at('09:55', { ...s, reminder: { on: false, time: '09:00' } }).length, 1)
})
test('two devices: everything written on both sides is kept', () => {
  const b = { ...state([task('a'), task('b'), task('c')]), notes: { [day]: 'x' } }
  const mine = { ...tickTask(b, 'a', day), notes: { [day]: 'x mine' }, goals: [{ ...books, current: 5 }, site] }
  mine.tasks = [...mine.tasks.filter((t) => t.id !== 'b'), task('new-mine')]
  const theirs = { ...b, tasks: [{ ...b.tasks[0], title: 'renamed', doneOn: ['2026-12-23'] }, b.tasks[1], { ...b.tasks[2], title: 'C' }, task('new-theirs')], goals: [{ ...books, current: 6 }, site], notes: { [day]: 'x theirs', '2026-12-01': 'n' } }
  const m = mergeStates(b, mine, theirs)
  assert.deepEqual(m.tasks.map((t) => t.title), ['renamed', 'C', 'new-theirs', 'new-mine'])
  assert.deepEqual(m.tasks[0].doneOn.toSorted(), ['2026-12-23', day])
  assert.equal(goal(m, 'books').current, 7)
  assert.deepEqual(m.notes, { [day]: 'x theirs\nx mine', '2026-12-01': 'n' })
  assert.ok(isValidState(m))
  assert.deepEqual(mergeStates(b, b, theirs), theirs)
  assert.deepEqual(mergeStates(b, mine, b), mine)
})
test('a task deleted on one side and changed on the other is kept; a day reopened on one side stays open', () => {
  const b = state([task('a', { doneOn: [day] }), task('b')])
  const m = mergeStates(b, { ...b, tasks: [{ ...b.tasks[0], title: 'x' }] }, { ...b, tasks: [{ ...b.tasks[0], doneOn: [] }, { ...b.tasks[1], title: 'kept' }] })
  assert.deepEqual(m.tasks.map((t) => [t.title, t.doneOn.length]), [['x', 0], ['kept', 0]])
})
