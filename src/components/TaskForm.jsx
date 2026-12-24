import { useState } from 'react'
import { INKS } from '../../shared/model.js'
import { inkName, textDir, useLang } from '../i18n.js'
import Dialog from './Dialog.jsx'
import TaskPlan, { planFields, planOf } from './TaskPlan.jsx'

export default function TaskForm({ task, goal, goals, inks, onSave, onClose }) {
  const { t } = useLang()
  const [title, setTitle] = useState(task.title)
  const [ink, setInk] = useState(task.ink)
  const [plan, setPlan] = useState(() => planOf(task, goal))
  const submit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    const fields = planFields(plan)
    // Still the same goal, though it was carried on to a new year since: the task stays tied to where it began.
    if (goal && fields.goalId === goal.id) fields.goalId = task.goalId
    onSave({ title: title.trim(), ink, ...fields })
  }
  return (
    <Dialog title={t.editTask} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label>{t.taskText}<input autoFocus required dir={textDir(title)} value={title} maxLength={300} onChange={(e) => setTitle(e.target.value)} /></label>
        <fieldset className="ink-pick">
          <legend>{t.inkColour}</legend>
          {INKS.map((k) => <label key={k} data-ink={k}><input type="radio" name="task-ink" checked={ink === k} onChange={() => setInk(k)} /><span>{inkName(inks, k, t)}</span></label>)}
        </fieldset>
        <TaskPlan plan={plan} goals={goals} onChange={setPlan} />
        <button className="button solid">{t.saveEdit}</button>
      </form>
    </Dialog>
  )
}
