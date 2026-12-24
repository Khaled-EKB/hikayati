import { carryGoal, remaining, unfinishedBefore, yearOf } from '../../shared/model.js'
import { focusPage } from '../focus.js'
import { useLang } from '../i18n.js'
import { newId } from '../id.js'
import Percent from './Percent.jsx'

/** Asks what to do with last year's unfinished goals, until each one is carried on or left. */
export default function NewYear({ state, update, today, notify }) {
  const { t } = useLang()
  const year = yearOf(today)
  const goals = unfinishedBefore(state.goals, year)
  if (!goals.length) return null

  const carry = (list) => {
    const copies = list.map((g) => carryGoal(g, year, today, newId))
    const ids = new Set(copies.map((g) => g.id))
    focusPage()
    update((s) => ({ ...s, goals: [...s.goals, ...copies] }))
    notify(t.carried(year), () => update((s) => ({ ...s, goals: s.goals.filter((g) => !ids.has(g.id)) })))
  }
  const leave = (goal) => {
    const mark = (leftBehind) => update((s) => ({ ...s, goals: s.goals.map((g) => (g.id === goal.id ? { ...g, leftBehind } : g)) }))
    focusPage()
    mark(true)
    notify(t.leftBehind(year - 1), () => mark(false))
  }
  return (
    <aside className="slip new-year" aria-labelledby="new-year">
      <h2 id="new-year">{t.newYear(year - 1)}</h2>
      <ul>
        {goals.map((g) => (
          <li key={g.id}>
            <span><b><bdi>{g.title}</bdi></b> {t.left(<Percent value={remaining(g)} />)}</span>
            <button className="button" onClick={() => carry([g])} aria-label={`${t.carryOn}: ${g.title}`}>{t.carryOn}</button>
            <button className="button plain" onClick={() => leave(g)} aria-label={`${t.letGo}: ${g.title}`}>{t.letGo}</button>
          </li>
        ))}
      </ul>
      {goals.length > 1 && <button className="button" onClick={() => carry(goals)}>{t.carryAll}</button>}
    </aside>
  )
}
