import { useState } from 'react'
import { averageRemaining, carryGoal, isComplete, remaining, yearElapsed, yearOf } from '../../shared/model.js'
import { useLang } from '../i18n.js'
import { newId } from '../id.js'
import { focusPage } from '../focus.js'
import GoalForm from './GoalForm.jsx'
import GoalProgress from './GoalProgress.jsx'
import NewYear from './NewYear.jsx'
import Percent from './Percent.jsx'
import Refill from './Refill.jsx'

function MonthMarks({ goal }) {
  const { t } = useLang()
  return (
    <ol className="months" aria-label={t.monthAnswers}>
      {t.months.map((name, i) => {
        const c = goal.checkins[`${goal.year}-${String(i + 1).padStart(2, '0')}`]
        const label = `${name}: ${c ? [c.moved ? t.moved : t.notMoved, t.leftText(c.left), c.note].filter(Boolean).join(t.comma) : t.noAnswer}`
        return <li key={name} data-mark={c ? (c.moved ? 'yes' : 'no') : undefined} title={label}><span aria-hidden="true">{i + 1}</span><span className="sr">{label}</span></li>
      })}
    </ol>
  )
}

function Answers({ goal }) {
  const { t } = useLang()
  const list = Object.entries(goal.checkins).sort(([a], [b]) => a.localeCompare(b))
  return list.length > 0 && (
    <details className="answers-log">
      <summary>{t.answersLog}</summary>
      <ul>{list.map(([month, c]) => <li key={month}><b>{t.month(month)}</b> {c.moved ? t.moved : t.notMoved}{t.comma}{t.left(<Percent value={c.left} />)}{c.note && <p dir="auto">{c.note}</p>}</li>)}</ul>
    </details>
  )
}

export default function Year({ state, update, today, notify }) {
  const { t } = useLang()
  const now = yearOf(today)
  const [year, setYear] = useState(now)
  const [form, setForm] = useState(null) // null | 'new' | goal
  const goals = state.goals.filter((g) => g.year === year)
  const left = averageRemaining(goals)
  const first = Math.min(now, ...state.goals.map((g) => g.year))
  const carried = new Set(state.goals.map((g) => g.carriedFrom).filter(Boolean))

  const change = (id, patch) => update((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? { ...g, ...patch } : g)) }))
  const save = (fields) => {
    if (form === 'new') update((s) => ({ ...s, goals: [...s.goals, { ...fields, id: newId(), year, createdOn: today, checkins: {}, snoozedUntil: null }] }))
    else change(form.id, fields)
    setForm(null)
  }
  const remove = (g) => {
    const index = state.goals.indexOf(g)
    focusPage()
    update((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== g.id) }))
    notify(t.removedGoal, () => update((s) => ({ ...s, goals: s.goals.toSpliced(index, 0, g) })))
  }
  const carry = (g) => {
    const copy = carryGoal(g, year + 1, today, newId)
    update((s) => ({ ...s, goals: [...s.goals, copy] }))
    notify(t.carried(year + 1), () => update((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== copy.id) })))
  }

  return (
    <main className="spread single">
      <section className="sheet">
        <div className="sheet-head year-head">
          <div className="year-nav">
            <button className="quiet" disabled={year <= first} onClick={() => setYear(year - 1)}>{year - 1}</button>
            <h1 tabIndex={-1}>{year}</h1>
            <button className="quiet" disabled={year > now} onClick={() => setYear(year + 1)}>{year + 1}</button>
          </div>
          {left !== null && (
            <p className="year-left">
              {left === 0 ? <span className="highlight">{t.yearDone}</span> : <span>{t.leftOfGoals(<b><Percent value={left} /></b>)}</span>}
              {year === now && left > 0 && <small>{t.elapsed(<Percent value={yearElapsed(today)} />)}</small>}
            </p>
          )}
          <button className="button solid" onClick={() => setForm('new')}>{t.writeGoal}</button>
        </div>
        {year === now && <NewYear state={state} update={update} today={today} notify={notify} />}
        {goals.length === 0 && <p className="blank">{t.emptyYear(year)}</p>}
        <ul className="goals">
          {goals.map((g) => (
            <li key={g.id} data-ink={g.ink}>
              <div className="goal-title"><h2><bdi>{g.title}</bdi></h2><p>{isComplete(g) ? <span className="highlight">{t.finished}</span> : t.left(<b><Percent value={remaining(g)} /></b>)}</p></div>
              <Refill goal={g} />
              <GoalProgress goal={g} onChange={(patch) => change(g.id, patch)} notify={notify} />
              <div className="goal-foot">
                <MonthMarks goal={g} />
                <span>
                  {year === now && !isComplete(g) && today.slice(5, 7) === '12' && !carried.has(g.id) && <button className="quiet" onClick={() => carry(g)}>{t.carry(year + 1)}</button>}
                  {year < now && !isComplete(g) && year + 1 === now && !carried.has(g.id) && <button className="quiet" onClick={() => carry(g)}>{t.carry(now)}</button>}
                  <button className="quiet" onClick={() => setForm(g)}>{t.edit}</button>
                  <button className="quiet" onClick={() => remove(g)} aria-label={t.removeItem(g.title)}>{t.remove}</button>
                </span>
              </div>
              <Answers goal={g} />
            </li>
          ))}
        </ul>
      </section>
      {form && <GoalForm goal={form === 'new' ? null : form} year={year} inks={state.inks} onSave={save} onClose={() => setForm(null)} />}
    </main>
  )
}
