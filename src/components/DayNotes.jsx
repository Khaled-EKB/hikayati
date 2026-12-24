import { MAX_NOTE } from '../../shared/model.js'
import { textDir, useLang } from '../i18n.js'

/** Free writing for one day, and a way back to what was written on other days. */
export default function DayNotes({ notes, day, today, onWrite, onOpen }) {
  const { t } = useLang()
  const text = notes[day] ?? ''
  const others = Object.keys(notes).filter((d) => d !== day).sort().reverse()
  return (
    <section className="day-notes" aria-labelledby="day-notes">
      <h2 id="day-notes">{day === today ? t.notesToday : t.notesOf(day)}</h2>
      <textarea aria-labelledby="day-notes" dir={textDir(text)} value={text} maxLength={MAX_NOTE} rows={5} placeholder={t.notesHint} onChange={(e) => onWrite(e.target.value)} />
      {others.length > 0 && (
        <details>
          <summary>{t.otherNotes(others.length)}</summary>
          <ul>{others.map((d) => (
            <li key={d}><button onClick={() => onOpen(d)}><b>{t.date(d)}{d.slice(0, 4) !== today.slice(0, 4) && ` ${d.slice(0, 4)}`}</b><bdi>{notes[d].trim().split('\n')[0]}</bdi></button></li>
          ))}</ul>
        </details>
      )}
    </section>
  )
}
