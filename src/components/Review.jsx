import { useState } from 'react'
import { addDays, answerCheckin, isComplete, monthOf, remaining, yearOf } from '../../shared/model.js'
import { textDir, useLang } from '../i18n.js'
import { newId } from '../id.js'
import { focusPage } from '../focus.js'
import GoalProgress from './GoalProgress.jsx'
import Percent from './Percent.jsx'
import Refill from './Refill.jsx'

function Question({ goal, today, onProgress, onStart, onAnswer, onLater, onCancel, notify }) {
  const { t } = useLang()
  const old = goal.checkins[monthOf(today)]
  const [moved, setMoved] = useState(old?.moved ?? null)
  const [note, setNote] = useState(old?.note ?? '')
  const [next, setNext] = useState('')
  const pick = (value) => { onStart(); setMoved(value) }
  const save = (e) => { e.preventDefault(); onAnswer({ moved, note, progress: {} }, moved ? '' : next.trim()) }
  return (
    <li data-ink={goal.ink}>
      <h2>{t.question(goal.title, t.month(today))}</h2>
      <Refill goal={goal} />
      <p>{remaining(goal) ? t.left(<Percent value={remaining(goal)} />) : t.allFinished}</p>
      <div className="answers">
        <button className="button" aria-pressed={moved === true} onClick={() => pick(true)}>{t.yes}</button>
        <button className="button" aria-pressed={moved === false} onClick={() => pick(false)}>{t.no}</button>
        {old ? <button className="quiet" onClick={onCancel}>{t.keepAnswer}</button> : <button className="quiet" onClick={onLater}>{t.remindTomorrow}</button>}
      </div>
      {moved !== null && (
        <form className="form" onSubmit={save}>
          {moved && <div><p>{t.whereNow}</p><GoalProgress goal={goal} onChange={onProgress} notify={notify} /></div>}
          <label>{moved ? t.whatMoved : t.whatStopped}<textarea dir={textDir(note)} rows={2} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} /></label>
          {!moved && <label>{t.smallStep}<input dir={textDir(next)} maxLength={300} value={next} onChange={(e) => setNext(e.target.value)} /></label>}
          <button className="button solid">{t.saveAnswer}</button>
        </form>
      )}
    </li>
  )
}

export default function Review({ state, update, today, notify, due, goTo }) {
  const { t } = useLang()
  const month = monthOf(today)
  const goals = state.goals.filter((g) => g.year === yearOf(today))
  // Goals being answered now. They stay on screen even when progress completes them, until the answer is saved.
  const [active, setActive] = useState([])
  const start = (id) => setActive((x) => (x.includes(id) ? x : [...x, id]))
  const stop = (id) => { setActive((x) => x.filter((y) => y !== id)); focusPage() }
  const asked = goals.filter((g) => due.includes(g) || active.includes(g.id))
  const answered = goals.filter((g) => g.checkins[month] && !active.includes(g.id))
  const early = goals.filter((g) => !isComplete(g) && !g.checkins[month] && !asked.includes(g))

  const put = (id, fn) => update((s) => ({ ...s, goals: s.goals.map((g) => (g.id === id ? fn(g) : g)) }))
  const answer = (goal, reply, nextStep) => {
    const tomorrow = addDays(today, 1)
    update((s) => ({
      ...s,
      goals: s.goals.map((g) => (g.id === goal.id ? answerCheckin(g, today, reply) : g)),
      tasks: nextStep ? [...s.tasks, { id: newId(), title: nextStep, ink: goal.ink, date: tomorrow, repeat: 'none', doneOn: [], endedOn: null }] : s.tasks,
    }))
    stop(goal.id)
    notify(nextStep ? t.savedWithStep : t.savedAnswer)
  }
  return (
    <main className="spread single">
      <section className="sheet">
        <div className="sheet-head"><h1 tabIndex={-1}>{t.reviewOf(t.month(today))}</h1></div>
        {goals.length === 0 ? (
          <div className="blank"><p>{t.reviewNoGoals}</p><button className="button solid" onClick={() => goTo('year')}>{t.writeGoal}</button></div>
        ) : (
          <>
            {asked.length === 0 && <p className="blank">{answered.length ? <span className="highlight">{t.allAnswered}</span> : t.nothingDue}</p>}
            <ul className="questions">
              {asked.map((g) => (
                <Question key={g.id} goal={g} today={today} notify={notify} onStart={() => start(g.id)}
                  onProgress={(patch) => put(g.id, (x) => ({ ...x, ...patch }))} onAnswer={(r, n) => answer(g, r, n)} onCancel={() => stop(g.id)}
                  onLater={() => { put(g.id, (x) => ({ ...x, snoozedUntil: addDays(today, 1) })); stop(g.id); notify(t.willRemind) }} />
              ))}
            </ul>
            {early.length > 0 && (
              <div className="early"><h2>{t.early}</h2>{early.map((g) => <button key={g.id} className="button" onClick={() => start(g.id)}><bdi>{g.title}</bdi></button>)}</div>
            )}
            {answered.length > 0 && (
              <div className="answered">
                <h2>{t.yourAnswers}</h2>
                <ul>{answered.map((g) => (
                  <li key={g.id} data-ink={g.ink}><b><bdi>{g.title}</bdi></b><span>{g.checkins[month].moved ? t.moved : t.notMoved}{t.comma}{t.left(<Percent value={remaining(g)} />)}</span>{g.checkins[month].note && <p dir="auto">{g.checkins[month].note}</p>}<button className="quiet" onClick={() => start(g.id)}>{t.changeAnswer}</button></li>
                ))}</ul>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  )
}
