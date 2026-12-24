import { useState } from 'react'
import { INKS, parseNumber } from '../../shared/model.js'
import { inkName, textDir, useLang } from '../i18n.js'
import { newId } from '../id.js'
import Dialog from './Dialog.jsx'

export default function GoalForm({ goal, year, inks, onSave, onClose }) {
  const { t } = useLang()
  const [title, setTitle] = useState(goal?.title ?? '')
  const [ink, setInk] = useState(goal?.ink ?? 'blue')
  const [kind, setKind] = useState(goal?.kind ?? 'count')
  const [target, setTarget] = useState(String(goal?.target ?? ''))
  const [unit, setUnit] = useState(goal?.unit ?? '')
  const [steps, setSteps] = useState('')
  const [error, setError] = useState(null)

  const submit = (e) => {
    e.preventDefault()
    const base = { title: title.trim(), ink }
    if (!base.title) return setError(t.needTitle)
    if (kind === 'count') {
      const n = parseNumber(target)
      if (!n) return setError(t.needTarget)
      return onSave({ ...base, kind, target: n, unit: unit.trim(), ...(goal ? {} : { current: 0 }) })
    }
    if (goal) return onSave(base)
    const lines = steps.split('\n').map((s) => s.trim().slice(0, 300)).filter(Boolean)
    if (!lines.length) return setError(t.needSteps)
    onSave({ ...base, kind, steps: lines.map((title) => ({ id: newId(), title, done: false })) })
  }

  return (
    <Dialog title={goal ? t.editGoal : t.newGoal(year)} onClose={onClose}>
      <form onSubmit={submit} className="form" noValidate>
        <label>{t.askGoal}<input autoFocus dir={textDir(title)} value={title} maxLength={300} onChange={(e) => setTitle(e.target.value)} placeholder={t.goalExample} /></label>
        <fieldset className="ink-pick">
          <legend>{t.inkColour}</legend>
          {INKS.map((k) => <label key={k} data-ink={k}><input type="radio" name="goal-ink" checked={ink === k} onChange={() => setInk(k)} /><span>{inkName(inks, k, t)}</span></label>)}
        </fieldset>
        {!goal && (
          <fieldset className="kind-pick">
            <legend>{t.measure}</legend>
            <label><input type="radio" name="kind" checked={kind === 'count'} onChange={() => setKind('count')} />{t.byNumber}</label>
            <label><input type="radio" name="kind" checked={kind === 'steps'} onChange={() => setKind('steps')} />{t.bySteps}</label>
          </fieldset>
        )}
        {kind === 'count' && (
          <div className="pair">
            <label>{t.target}<input inputMode="decimal" dir="ltr" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="12" /></label>
            <label>{t.unit}<input dir={textDir(unit)} value={unit} maxLength={40} onChange={(e) => setUnit(e.target.value)} placeholder={t.unitExample} /></label>
          </div>
        )}
        {kind === 'steps' && !goal && <label>{t.stepsLabel}<textarea dir={textDir(steps)} rows={5} value={steps} onChange={(e) => setSteps(e.target.value)} placeholder={t.stepsExample} /></label>}
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button solid">{goal ? t.saveEdit : t.saveGoal}</button>
      </form>
    </Dialog>
  )
}
