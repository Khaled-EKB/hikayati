import { useState } from 'react'
import { parseNumber } from '../../shared/model.js'
import { textDir, useLang } from '../i18n.js'
import { newId } from '../id.js'
import { focusPage } from '../focus.js'

const round = (n) => Math.max(0, +n.toFixed(2))

/** Edits how far a goal has come. onChange receives only the changed fields. */
export default function GoalProgress({ goal, onChange, notify }) {
  const { t } = useLang()
  const [step, setStep] = useState('')
  const [typing, setTyping] = useState(null)
  const [wrong, setWrong] = useState(false)
  if (goal.kind === 'count') {
    const commit = () => {
      const n = parseNumber(typing)
      setWrong(n === null)
      if (n !== null) onChange({ current: round(n) })
      setTyping(null)
    }
    return (
      <div className="stepper">
        <button type="button" onClick={() => onChange({ current: round(goal.current - 1) })} disabled={goal.current <= 0} aria-label={t.less}>−</button>
        <input inputMode="decimal" dir="ltr" aria-label={t.reached(goal.title)} value={typing ?? goal.current}
          onFocus={(e) => { setTyping(String(goal.current)); e.target.select() }} onChange={(e) => setTyping(e.target.value)} onBlur={commit}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur() } }} />
        <button type="button" onClick={() => onChange({ current: round(goal.current + 1) })} aria-label={t.more}>+</button>
        <span>{t.ofTarget(goal.target, goal.unit)}</span>
        {wrong && <span className="error" role="alert">{t.wrongNumber}</span>}
      </div>
    )
  }
  const add = () => {
    if (!step.trim()) return
    onChange({ steps: [...goal.steps, { id: newId(), title: step.trim(), done: false }] })
    setStep('')
  }
  const removeStep = (s) => {
    const before = goal.steps
    onChange({ steps: before.filter((x) => x.id !== s.id) })
    notify(t.removedStep, () => onChange({ steps: before }))
    focusPage()
  }
  return (
    <div className="steps" data-ink={goal.ink}>
      {goal.steps.length === 0 && <p className="blank">{t.noSteps}</p>}
      <ul>
        {goal.steps.map((s) => (
          <li key={s.id}>
            <label><input type="checkbox" checked={s.done} onChange={() => onChange({ steps: goal.steps.map((x) => (x.id === s.id ? { ...x, done: !x.done } : x)) })} /><span className={s.done ? 'step-done' : undefined}><bdi>{s.title}</bdi></span></label>
            <button type="button" className="quiet" aria-label={t.removeStep(s.title)} onClick={() => removeStep(s)}>{t.remove}</button>
          </li>
        ))}
      </ul>
      <div className="add-step">
        <input value={step} dir={textDir(step)} maxLength={300} placeholder={t.newStep} aria-label={t.newStep} onChange={(e) => setStep(e.target.value)} onBlur={add} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
        <button type="button" className="button" onClick={add}>{t.addStep}</button>
      </div>
    </div>
  )
}
