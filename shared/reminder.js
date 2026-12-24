// When to remind, and what to say. Pure functions: used by the server, which shows the reminder.
import { DEFAULT_REMINDER, addDays, countTasks, dayOf, dueCheckins, isDone, overdue, tasksOn, toDate, unfinishedBefore, yearOf } from './model.js'

const many = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`
const WORDS = {
  ar: {
    open: (n) => `عندك ${countTasks(n)} اليوم`, plan: 'شو بدك تنجز اليوم؟', planHint: 'افتح حكايتي واكتب أول مهمة.',
    comma: '، ', others: (n) => ` و${n} غيرها`,
    late: (n) => `${countTasks(n)} من أيام فاتت لسا ما خلصت`, review: (n) => `المراجعة الشهرية: ${countTasks(n)} من مهام السنة بانتظار جوابك`,
    year: (y) => `شو بدك تكمّل من ${y}؟`, at: (time) => `الساعة ${time}`,
  },
  en: {
    open: (n) => `${many(n, 'task')} for today`, plan: 'What’s on for today?', planHint: 'Open My Story and write your first task.',
    comma: ', ', others: (n) => ` and ${n} more`,
    late: (n) => `${many(n, 'task')} left over from earlier days`, review: (n) => `Monthly review: ${many(n, 'yearly goal')} waiting for your answer`,
    year: (y) => `What will you carry on from ${y}?`, at: (time) => `At ${time}`,
  },
}

/** 'YYYY-MM-DD HH:MM', which sorts by time. */
export const stamp = (now) => `${dayOf(now)} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

/** True once the day's reminder time has come and nothing was shown since. A computer turned on later still reminds. */
export function isTimeToRemind(state, now, lastShown) {
  const { on, time } = state.reminder ?? DEFAULT_REMINDER
  const due = `${dayOf(now)} ${time}`
  return on && stamp(now) >= due && lastShown < due
}

/** { title, lines } with at most two lines, or null when everything is done. */
export function reminderFor(state, today) {
  const w = WORDS[state.lang ?? 'ar']
  const tasks = tasksOn(state.tasks, today), open = tasks.filter((t) => !isDone(t, today))
  const late = overdue(state.tasks, today).length, due = dueCheckins(state.goals, today).length
  const others = [late && w.late(late), due && w.review(due), unfinishedBefore(state.goals, yearOf(today)).length && w.year(yearOf(today) - 1)].filter(Boolean)
  if (open.length) {
    const names = open.slice(0, 3).map((t) => t.title).join(w.comma) + (open.length > 3 ? w.others(open.length - 3) : '')
    return { title: w.open(open.length), lines: [names, others.join(w.comma)].filter(Boolean) }
  }
  if (others.length) return { title: others[0], lines: others.length > 1 ? [others.slice(1).join(w.comma)] : [] }
  return tasks.length ? null : { title: w.plan, lines: [w.planHint] }
}

const LATE = 10 // minutes after its time that a missed reminder is still worth showing

/** Open tasks whose own time is near and that were not announced yet: [{ key, title, lines }]. Keys start with the task's day. */
export function taskReminders(state, now, shown) {
  const { lead = DEFAULT_REMINDER.lead } = state.reminder ?? DEFAULT_REMINDER
  if (lead === null) return []
  const today = dayOf(now)
  return [today, addDays(today, 1)].flatMap((day) => tasksOn(state.tasks, day).filter((t) => {
    if (!t.time || isDone(t, day) || shown.includes(keyOf(t, day))) return false
    const at = toDate(day)
    at.setHours(...t.time.split(':').map(Number), 0, 0)
    const minutes = (at - now) / 60_000
    return minutes <= lead && minutes > -LATE
  }).map((t) => ({ key: keyOf(t, day), title: t.title, lines: [WORDS[state.lang ?? 'ar'].at(t.time)] })))
}
const keyOf = (task, day) => `${day} ${task.time} ${task.id}`
