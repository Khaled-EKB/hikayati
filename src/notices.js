import { useEffect, useRef } from 'react'
import { dayOf } from '../shared/model.js'
import { isTimeToRemind, reminderFor, stamp, taskReminders } from '../shared/reminder.js'
import { online } from './storage.js'

export const noticesAllowed = () => 'Notification' in window && Notification.permission === 'granted'
export const askForNotices = async () => 'Notification' in window && await Notification.requestPermission() === 'granted'
export async function showNotice({ title, lines }) {
  if (!noticesAllowed()) throw new Error('Notifications are not allowed')
  const worker = await navigator.serviceWorker?.getRegistration()
  const options = { body: lines.join('\n'), icon: 'icon-192.png' }
  if (worker) await worker.showNotification(title, options) // the only way on phones
  else new Notification(title, options)
}

const SHOWN = 'hikayati-shown'
const shown = {
  read() { try { return { daily: '', tasks: [], ...JSON.parse(localStorage.getItem(SHOWN)) } } catch { return { daily: '', tasks: [] } } },
  write(value) { localStorage.setItem(SHOWN, JSON.stringify(value)) },
}

/** Reminders of the public version: they work while the page is open. The program on a computer has its own. */
export function useNotices(state) {
  const latest = useRef(state)
  latest.current = state
  useEffect(() => {
    if (!online) return
    const check = () => {
      if (!latest.current || !noticesAllowed()) return
      const now = new Date(), today = dayOf(now), before = shown.read()
      const messages = taskReminders(latest.current, now, before.tasks)
      const daily = isTimeToRemind(latest.current, now, before.daily)
      if (!daily && !messages.length) return
      shown.write({ daily: daily ? stamp(now) : before.daily, tasks: [...before.tasks.filter((key) => key >= today), ...messages.map((m) => m.key)] })
      const list = daily ? [reminderFor(latest.current, today), ...messages].filter(Boolean) : messages
      list.forEach((m) => showNotice(m).catch((error) => console.error(error)))
    }
    const timer = setInterval(check, 30_000)
    return () => clearInterval(timer)
  }, [])
}
