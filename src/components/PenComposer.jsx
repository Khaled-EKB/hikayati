import { useRef, useState } from 'react'
import { INKS, REPEATS } from '../../shared/model.js'
import { inkName, textDir, useLang } from '../i18n.js'
import TaskPlan, { NO_PLAN, planFields } from './TaskPlan.jsx'

/** The four-colour pen. You write inside its barrel; pushing a slider changes the ink. */
export default function PenComposer({ inks, goals, ink, onInk, day, today, onWrite }) {
  const { t } = useLang()
  const [title, setTitle] = useState('')
  const [repeat, setRepeat] = useState('none')
  const [plan, setPlan] = useState(null) // null while its fields are closed
  const field = useRef(null)

  const submit = (e) => {
    e.preventDefault()
    if (title.trim()) {
      onWrite({ title: title.trim(), ink, repeat, ...planFields(plan ?? NO_PLAN) })
      setPlan(null)
      setTitle('')
      setRepeat('none')
    }
    field.current.focus()
  }

  return (
    <form className="pen" data-ink={ink} onSubmit={submit}>
      <div className="pen-plan">
        <button type="button" className="quiet" aria-expanded={plan !== null} onClick={() => setPlan(plan ? null : NO_PLAN)}>{t.plan}</button>
        {plan && <TaskPlan plan={plan} goals={goals} onChange={setPlan} />}
      </div>
      <fieldset className="sliders">
        <legend className="sr">{t.inkColour}</legend>
        {INKS.map((k) => (
          <label key={k} data-ink={k}>
            <input type="radio" name="ink" value={k} checked={ink === k} onChange={() => onInk(k)}
              onClick={(e) => { if (e.detail > 0) field.current.focus() /* a pointer click; arrow keys stay on the sliders */ }} />
            <span className="slider" />
            <span className="slider-name">{inkName(inks, k, t)}</span>
          </label>
        ))}
      </fieldset>
      <div className="barrel">
        <input ref={field} dir={textDir(title)} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={300} autoComplete="off"
          aria-label={t.newTask} placeholder={day === today ? t.askToday : t.askDay(day)} />
        <select aria-label={t.repeatLabel} value={repeat} onChange={(e) => setRepeat(e.target.value)}>
          {REPEATS.map((v) => <option key={v} value={v}>{t.repeat[v]}</option>)}
        </select>
      </div>
      <button className="nib"><span>{t.write}</span></button>
    </form>
  )
}
