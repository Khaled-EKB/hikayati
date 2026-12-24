import { useLang } from '../i18n.js'

export const NO_PLAN = { time: '', goal: '', amount: '1' }
export const planOf = (task, goal) => ({
  time: task.time ?? '',
  goal: goal ? `${goal.id}|${task.stepId ?? ''}` : '',
  amount: String(task.amount ?? 1),
})
/** What a task keeps of its plan. */
export function planFields({ time, goal, amount }) {
  const [goalId, stepId] = goal.split('|')
  return { time: time || null, goalId: goalId || null, stepId: stepId || null, amount: goalId && !stepId ? Number(amount) : null }
}

/** The time of a task, and the yearly goal it moves when it is done. */
export default function TaskPlan({ plan, goals, onChange }) {
  const { t } = useLang()
  const [goalId, stepId] = plan.goal.split('|')
  const chosen = goals.find((g) => g.id === goalId)
  const set = (patch) => onChange({ ...plan, ...patch })
  return (
    <div className="plan">
      <label>{t.time}<input type="time" value={plan.time} onChange={(e) => set({ time: e.target.value.slice(0, 5) })} /></label>
      {plan.time && <button type="button" className="quiet" onClick={() => set({ time: '' })}>{t.noTime}</button>}
      {goals.length > 0 && (
        <label>{t.forGoal}
          <select value={plan.goal} onChange={(e) => set({ goal: e.target.value })}>
            <option value="">{t.noGoal}</option>
            {goals.map((g) => (g.kind === 'count'
              ? <option key={g.id} value={`${g.id}|`}>{g.title}</option>
              : (
                <optgroup key={g.id} label={g.title}>
                  {g.steps.filter((s) => !s.done || s.id === stepId).map((s) => <option key={s.id} value={`${g.id}|${s.id}`}>{s.title}</option>)}
                </optgroup>
              )))}
          </select>
        </label>
      )}
      {chosen?.kind === 'count' && (
        <label>{t.amount}<span className="amount"><input type="number" dir="ltr" min="0.01" max="1000000" step="any" required value={plan.amount} onChange={(e) => set({ amount: e.target.value })} /> <bdi>{chosen.unit}</bdi></span></label>
      )}
    </div>
  )
}
