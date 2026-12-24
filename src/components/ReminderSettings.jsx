import { useState } from 'react'
import { DEFAULT_REMINDER } from '../../shared/model.js'
import { useLang } from '../i18n.js'
import { askForNotices, noticesAllowed, showNotice } from '../notices.js'
import { online } from '../storage.js'

export default function ReminderSettings({ state, update }) {
  const { t } = useLang()
  const reminder = state.reminder ?? DEFAULT_REMINDER
  const [test, setTest] = useState(null) // null | 'sending' | 'sent' | 'failed'
  const set = (patch) => update((s) => ({ ...s, reminder: { ...DEFAULT_REMINDER, ...s.reminder, ...patch } }))
  const [allowed, setAllowed] = useState(!online || noticesAllowed())
  const allow = async () => { const yes = await askForNotices(); setAllowed(yes); setTest(yes ? null : 'failed') }
  const tryIt = async () => {
    setTest('sending')
    const ok = online ? await showNotice({ title: t.name, lines: [t.askToday] }).then(() => true, () => false) : await fetch('/api/reminder', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).then((r) => r.ok, () => false)
    setTest(ok ? 'sent' : 'failed')
  }
  return (
    <div className="form">
      <h3>{t.reminderTitle}</h3>
      <p>{t.reminderHelp}</p>
      <div className="row reminder">
        <label><input type="checkbox" checked={reminder.on} onChange={(e) => set({ on: e.target.checked })} />{t.reminderOn}</label>
        <input type="time" aria-label={t.reminderTime} disabled={!reminder.on} value={reminder.time} onChange={(e) => { if (e.target.value) set({ time: e.target.value.slice(0, 5) }) }} />
        {allowed
          ? <button type="button" className="button" disabled={test === 'sending'} onClick={tryIt}>{t.reminderTest}</button>
          : <button type="button" className="button solid" onClick={allow}>{t.allowNotices}</button>}
      </div>
      <label className="lead">{t.lead}
        <select value={reminder.lead === null ? 'none' : reminder.lead ?? DEFAULT_REMINDER.lead} onChange={(e) => set({ lead: e.target.value === 'none' ? null : Number(e.target.value) })}>
          {['none', 0, 5, 10, 30, 60].map((v) => <option key={v} value={v}>{t.leads[v]}</option>)}
        </select>
      </label>
      <p role="status" className={test === 'failed' ? 'error' : undefined}>{test === 'sent' && !online ? t.reminderSent : test === 'failed' ? (online ? t.noticesBlocked : t.reminderFailed) : ''}</p>
    </div>
  )
}
