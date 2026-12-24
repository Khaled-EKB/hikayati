import { spawn } from 'node:child_process'
import { promises as fs } from 'node:fs'
import path from 'node:path'
import { dayOf } from '../shared/model.js'
import { isTimeToRemind, reminderFor, stamp, taskReminders } from '../shared/reminder.js'

const escape = (s) => s.replace(/[\u0000-\u001f]/g, ' ').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
// Windows' own notification service, reached through PowerShell. The message travels in the environment, never as code.
const SHOW = `
$ErrorActionPreference = 'Stop'
$null = [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
$null = [Windows.Data.Xml.Dom.XmlDocument, Windows.Data.Xml.Dom.XmlDocument, ContentType = WindowsRuntime]
$xml = New-Object Windows.Data.Xml.Dom.XmlDocument
$xml.LoadXml($env:HIKAYATI_TOAST)
$app = [Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier('Hikayati')
$setting = "$($app.Setting)" # empty until Windows has seen the first notification
if ($setting -like 'Disabled*') { [Console]::Error.Write($setting); exit 3 }
$app.Show([Windows.UI.Notifications.ToastNotification]::new($xml))
Start-Sleep -Milliseconds 500`

export function toastXml({ title, lines }, url) {
  const texts = [title, ...lines].map((x) => `<text>${escape(x.slice(0, 250))}</text>`).join('')
  return `<toast activationType="protocol" launch="${escape(url)}"><visual><binding template="ToastGeneric">${texts}</binding></visual></toast>`
}

/** Shows a Windows notification that opens the notebook when clicked. */
export function showToast(message, url) {
  if (process.platform !== 'win32') return Promise.reject(new Error('Reminders need Windows'))
  return new Promise((resolve, reject) => {
    const shell = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', SHOW], {
      windowsHide: true, timeout: 20_000, stdio: ['ignore', 'ignore', 'pipe'], env: { ...process.env, HIKAYATI_TOAST: toastXml(message, url) },
    })
    let error = ''
    shell.stderr.on('data', (d) => { error += d })
    shell.on('error', reject)
    shell.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`Notification not shown (${code}): ${error.trim().slice(0, 500)}`))))
  })
}

/** Checks the time twice a minute. The last reminder is kept on disk, so a restart never repeats it. */
export function createReminder({ store, dir, show, now = () => new Date() }) {
  const file = path.join(dir, 'last-reminder.txt'), shownFile = path.join(dir, 'shown-reminders.json')
  async function check() {
    const { state } = await store.read()
    const last = await fs.readFile(file, 'utf8').catch(() => '')
    if (!isTimeToRemind(state, now(), last)) return false
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(file, stamp(now())) // before showing: a failing notification must not repeat all day
    const message = reminderFor(state, dayOf(now()))
    if (message) await show(message)
    return Boolean(message)
  }
  async function checkTasks() {
    const { state } = await store.read()
    const shown = await fs.readFile(shownFile, 'utf8').then(JSON.parse).catch(() => [])
    const due = taskReminders(state, now(), shown)
    if (!due.length) return 0
    await fs.mkdir(dir, { recursive: true })
    await fs.writeFile(shownFile, JSON.stringify([...shown.filter((key) => key >= dayOf(now())), ...due.map((d) => d.key)]))
    for (const message of due) await show(message)
    return due.length
  }
  const report = (error) => console.error(error)
  let busy = false
  return {
    check,
    checkTasks,
    start() {
      setInterval(async () => {
        if (busy) return
        busy = true
        await check().catch(report)
        await checkTasks().catch(report)
        busy = false
      }, 30_000).unref()
    },
    /** What today's reminder would say, shown now. */
    async preview() {
      const { state } = await store.read()
      await show(reminderFor(state, dayOf(now())) ?? reminderFor({ ...state, tasks: [], goals: [] }, dayOf(now())))
    },
  }
}
