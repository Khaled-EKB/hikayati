// The rules of the notebook. Pure functions only: used by the page, the server and the tests.
// Days are local calendar strings 'YYYY-MM-DD', months are 'YYYY-MM'.

export const INKS = ['blue', 'black', 'red', 'green']
export const REPEATS = ['none', 'daily', 'weekly']

export const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول']
export const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']

const pad = (n) => String(n).padStart(2, '0')
export const dayOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
// Noon keeps daylight-saving changes from moving the date.
export const toDate = (day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d, 12) }
export const addDays = (day, n) => { const d = toDate(day); d.setDate(d.getDate() + n); return dayOf(d) }
export const monthOf = (day) => day.slice(0, 7)
export const yearOf = (day) => Number(day.slice(0, 4))
export const weekdayName = (day) => WEEKDAYS[toDate(day).getDay()]
export const monthName = (dayOrMonth) => MONTHS[Number(dayOrMonth.slice(5, 7)) - 1]
export const formatDay = (day) => `${Number(day.slice(8))} ${monthName(day)}`

/** The seven days around `day`, starting on Saturday. */
export function weekOf(day) {
  const start = addDays(day, -((toDate(day).getDay() + 1) % 7))
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export function yearElapsed(day) {
  const y = yearOf(day)
  const start = Date.UTC(y, 0, 1)
  const [, m, d] = day.split('-').map(Number)
  return Math.round(((Date.UTC(y, m - 1, d) - start) / (Date.UTC(y + 1, 0, 1) - start)) * 100)
}

/** مهمة، مهمتين، 3 مهام، 11 مهمة */
export function countTasks(n) {
  if (n === 1) return 'مهمة'
  if (n === 2) return 'مهمتين'
  const tail = n % 100
  return `${n} ${tail >= 3 && tail <= 10 ? 'مهام' : 'مهمة'}`
}

/** Reads a number typed with Western or Arabic digits. Returns null when it is not a number of 0 or more. */
export function parseNumber(typed) {
  const plain = typed.trim()
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x660).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x6f0)
    .replace('٫', '.')
  return /^\d+(\.\d+)?$/.test(plain) && Number.isFinite(Number(plain)) ? Number(plain) : null
}

export const emptyState = () => ({
  version: 1,
  owner: { signature: null },
  inks: { blue: 'دراسة', black: 'شغل', red: 'عاجل', green: 'شخصي' },
  tasks: [],
  goals: [],
  notes: {}, // 'YYYY-MM-DD': what was written that day
})

export const DEFAULT_REMINDER = { on: true, time: '09:00', lead: 10 } // until the person chooses; lead: minutes before a task's own time, null for never

// ---------- daily notes ----------

export const MAX_NOTE = 5000

/** Writes the note of one day; an empty note is removed. */
export function writeNote(notes = {}, day, text) {
  const { [day]: _, ...rest } = notes
  return text.trim() ? { ...rest, [day]: text } : rest
}

// ---------- daily tasks ----------

export function occursOn(task, day) {
  if (task.repeat === 'none') return task.date === day
  if (day < task.date || (task.endedOn && day >= task.endedOn)) return false
  return task.repeat === 'daily' || toDate(day).getDay() === toDate(task.date).getDay()
}
export const isDone = (task, day) => task.doneOn.includes(day)

/** Open tasks first, finished ones after. In each, those with a time come first, by time; the rest as they were written. */
export function tasksOn(tasks, day) {
  const list = tasks.filter((t) => occursOn(t, day)).sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'))
  return [...list.filter((t) => !isDone(t, day)), ...list.filter((t) => isDone(t, day))]
}
export const overdue = (tasks, today) => tasks.filter((t) => t.repeat === 'none' && t.date < today && !isDone(t, t.date))

export const toggleDone = (task, day) => ({
  ...task,
  doneOn: isDone(task, day) ? task.doneOn.filter((d) => d !== day) : [...task.doneOn, day],
})

/** A repeating task stops from `day` on and keeps its history; anything else is removed. */
export function removeTask(tasks, id, day) {
  return tasks.flatMap((t) => {
    if (t.id !== id) return [t]
    return t.repeat !== 'none' && t.date < day ? [{ ...t, endedOn: t.endedOn && t.endedOn < day ? t.endedOn : day, doneOn: t.doneOn.filter((d) => d < day) }] : []
  })
}

// ---------- tasks that move a yearly goal ----------

/** The goal a task works for on `day`: the one it was tied to, or the goal it was carried on to by then. */
export function goalOf(goals, task, day) {
  let goal = goals.find((g) => g.id === task.goalId)
  for (let next = goal; next; next = goals.find((g) => g.carriedFrom === goal.id && g.year <= yearOf(day))) goal = next
  return goal ?? null
}

/** Adds what one finished day of the task is worth to its goal, or takes it back. */
function credit(goals, task, day, done) {
  const goal = goalOf(goals, task, day)
  if (!goal) return goals
  const next = goal.kind === 'count'
    ? { ...goal, current: Math.max(0, +(goal.current + (done ? 1 : -1) * (task.amount ?? 1)).toFixed(2)) }
    : { ...goal, steps: goal.steps.map((s) => (s.id === task.stepId ? { ...s, done } : s)) }
  return goals.map((g) => (g === goal ? next : g))
}

/** Finishes a task on `day`, or reopens it, and moves its goal with it. */
export function tickTask(state, id, day) {
  const task = state.tasks.find((t) => t.id === id)
  return {
    ...state,
    tasks: state.tasks.map((t) => (t === task ? toggleDone(t, day) : t)),
    goals: credit(state.goals, task, day, !isDone(task, day)),
  }
}

/** Changes a task. When its goal changes, the days already finished move over to the new one. */
export function editTask(state, id, patch) {
  const before = state.tasks.find((t) => t.id === id), after = { ...before, ...patch }
  const tasks = state.tasks.map((t) => (t === before ? after : t))
  if (['goalId', 'stepId', 'amount'].every((k) => (before[k] ?? null) === (after[k] ?? null))) return { ...state, tasks }
  let { goals } = state
  for (const day of before.doneOn) goals = credit(credit(goals, before, day, false), after, day, true)
  return { ...state, tasks, goals }
}

// ---------- yearly goals ----------

export function progress(goal) {
  if (goal.kind === 'count') return Math.min(1, Math.max(0, goal.current / goal.target))
  return goal.steps.length ? goal.steps.filter((s) => s.done).length / goal.steps.length : 0
}

/** Percent left. Never rounds to 0 before the goal is finished, nor to 100 once it has started. */
export function remaining(goal) {
  const p = progress(goal)
  if (p >= 1) return 0
  if (p === 0) return 100
  return Math.min(99, Math.max(1, Math.round((1 - p) * 100)))
}
export const isComplete = (goal) => progress(goal) >= 1

export function averageRemaining(goals) {
  if (!goals.length) return null
  const p = goals.reduce((sum, g) => sum + progress(g), 0) / goals.length
  if (goals.every(isComplete)) return 0
  if (p === 0) return 100
  return Math.min(99, Math.max(1, Math.round((1 - p) * 100)))
}

/** Unfinished goals of this year, written before this month, with no answer yet this month. */
export function dueCheckins(goals, today) {
  const month = monthOf(today)
  return goals.filter((g) =>
    g.year === yearOf(today) && !isComplete(g) && monthOf(g.createdOn) < month &&
    !g.checkins[month] && !(g.snoozedUntil && g.snoozedUntil > today))
}

export const answerCheckin = (goal, today, answer) => {
  const next = { ...goal, ...answer.progress }
  return {
    ...next,
    snoozedUntil: null,
    checkins: { ...goal.checkins, [monthOf(today)]: { moved: answer.moved, note: answer.note.trim(), left: remaining(next) } },
  }
}

/** Copies an unfinished goal into `year`, keeping only the work that is left. */
export function carryGoal(goal, year, today, newId) {
  const base = { ...goal, id: newId(), year, createdOn: today, checkins: {}, snoozedUntil: null, leftBehind: false, carriedFrom: goal.id }
  return goal.kind === 'count'
    ? { ...base, target: +(goal.target - goal.current).toFixed(9) || goal.target - goal.current, current: 0 }
    : { ...base, steps: goal.steps.filter((s) => !s.done) }
}

/** Last year's unfinished goals that were neither carried on nor left. */
export function unfinishedBefore(goals, year) {
  const carried = new Set(goals.map((g) => g.carriedFrom).filter(Boolean))
  return goals.filter((g) => g.year === year - 1 && !isComplete(g) && !carried.has(g.id) && !g.leftBehind)
}

// ---------- validation: nothing malformed is ever written to disk ----------

const DAY = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/
const isDay = (v) => typeof v === 'string' && DAY.test(v) && dayOf(toDate(v)) === v
const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const text = (v, max = 300) => typeof v === 'string' && v.trim().length > 0 && v.length <= max
const num = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0
const unique = (list) => list.every(obj) && new Set(list.map((x) => x.id)).size === list.length

const validTask = (t) => obj(t) && text(t.id) && text(t.title) && INKS.includes(t.ink) && isDay(t.date) &&
  REPEATS.includes(t.repeat) && (t.time == null || (typeof t.time === 'string' && TIME.test(t.time))) &&
  (t.goalId == null || text(t.goalId)) && (t.stepId == null || text(t.stepId)) && (t.amount == null || (num(t.amount) && t.amount > 0)) && Array.isArray(t.doneOn) && t.doneOn.every(isDay) && (t.endedOn == null || isDay(t.endedOn))

const validCheckin = ([month, c]) => MONTH.test(month) && obj(c) && typeof c.moved === 'boolean' &&
  typeof c.note === 'string' && c.note.length <= 1000 && num(c.left) && c.left <= 100

const validGoal = (g) => obj(g) && text(g.id) && text(g.title) && INKS.includes(g.ink) &&
  Number.isInteger(g.year) && g.year >= 2000 && g.year <= 9999 && isDay(g.createdOn) &&
  (g.snoozedUntil == null || isDay(g.snoozedUntil)) && (g.leftBehind === undefined || typeof g.leftBehind === 'boolean') && obj(g.checkins) && Object.entries(g.checkins).every(validCheckin) &&
  (g.kind === 'count'
    ? num(g.current) && num(g.target) && g.target > 0 && typeof g.unit === 'string' && g.unit.length <= 40
    : g.kind === 'steps' && Array.isArray(g.steps) && unique(g.steps) &&
      g.steps.every((s) => obj(s) && text(s.id) && text(s.title) && typeof s.done === 'boolean'))

const validSignature = (s) => s === null || (obj(s) && num(s.width) && s.width > 0 && num(s.height) && s.height > 0 &&
  Array.isArray(s.strokes) && s.strokes.every((k) => Array.isArray(k) && k.every((p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite))))

// Notebooks written before notes existed have none.
const validNotes = (n) => n === undefined || (obj(n) && Object.entries(n).every(([day, v]) => isDay(day) && text(v, MAX_NOTE)))

// These came later too.
const validLang = (v) => v === undefined || v === 'ar' || v === 'en'
const validReminder = (r) => r === undefined || (obj(r) && typeof r.on === 'boolean' && typeof r.time === 'string' && TIME.test(r.time) &&
  (r.lead == null || (Number.isInteger(r.lead) && r.lead >= 0 && r.lead <= 1440)))

export function isValidState(s) {
  return obj(s) && s.version === 1 && obj(s.owner) && validSignature(s.owner.signature) &&
    obj(s.inks) && INKS.every((k) => text(s.inks[k], 20)) &&
    Array.isArray(s.tasks) && s.tasks.every(validTask) && unique(s.tasks) &&
    Array.isArray(s.goals) && s.goals.every(validGoal) && unique(s.goals) && validNotes(s.notes) &&
    validLang(s.lang) && validReminder(s.reminder)
}
