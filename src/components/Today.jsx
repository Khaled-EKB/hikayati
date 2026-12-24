import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { addDays, editTask, goalOf, isDone, overdue, remaining, removeTask, tasksOn, tickTask, weekOf, writeNote, yearOf } from '../../shared/model.js'
import { textDir, useLang } from '../i18n.js'
import { newId } from '../id.js'
import { focusPage } from '../focus.js'
import DayNotes from './DayNotes.jsx'
import LateTasks from './LateTasks.jsx'
import NewYear from './NewYear.jsx'
import PenComposer from './PenComposer.jsx'
import Percent from './Percent.jsx'
import Refill from './Refill.jsx'
import TaskForm from './TaskForm.jsx'

function relative(day, today, t) {
  if (day === today) return t.today
  if (day === addDays(today, 1)) return t.tomorrow
  if (day === addDays(today, -1)) return t.yesterday
  return null
}

function Task({ task, goal, day, today, actions }) {
  const { t } = useLang()
  const done = isDone(task, day)
  const [draft, setDraft] = useState(null)
  const [more, setMore] = useState(false)
  const cancelled = useRef(false)
  const title = useRef(null), byKeyboard = useRef(false)
  useEffect(() => { if (draft === null && byKeyboard.current) { byKeyboard.current = false; title.current?.focus() } }, [draft])
  const save = () => {
    if (!cancelled.current && draft.trim() && draft.trim() !== task.title) actions.rename(task, draft.trim())
    cancelled.current = false
    setDraft(null)
  }
  return (
    <motion.li layout="position" className="task" data-ink={task.ink} data-done={done || undefined} data-more={more || undefined}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
      <input type="checkbox" checked={done} onChange={() => actions.toggle(task)} aria-label={t.done(task.title)} />
      {draft === null ? (
        <p className="task-title"><button ref={title} onClick={() => setDraft(task.title)} title={t.editText}><span className="strike" dir="auto">{task.title}</span></button></p>
      ) : (
        <input className="task-edit" autoFocus value={draft} maxLength={300} dir={textDir(draft)} aria-label={t.taskText} onChange={(e) => setDraft(e.target.value)} onBlur={save}
          onKeyDown={(e) => { if (e.key === 'Escape') cancelled.current = true; if (e.key === 'Enter' || e.key === 'Escape') { byKeyboard.current = true; e.currentTarget.blur() } }} />
      )}
      <span className="task-facts">
        {goal && <span className="task-goal" data-ink={goal.ink}><bdi>{goal.title}</bdi></span>}
        {task.repeat !== 'none' && <span>{t.repeat[task.repeat]}</span>}
        {task.time && <time dir="ltr">{task.time}</time>}
      </span>
      <button className="task-more" aria-expanded={more} aria-label={t.options(task.title)} onClick={() => setMore(!more)}>⋮</button>
      <span className="task-actions">
        {task.repeat === 'none' && !done && <button className="quiet" onClick={() => actions.move(task, addDays(day, 1))}>{day === today ? t.toTomorrow : t.toNextDay}</button>}
        <button className="quiet" onClick={() => actions.edit(task)} aria-label={`${t.edit}: ${task.title}`}>{t.edit}</button>
        <button className="quiet" onClick={() => actions.remove(task)} aria-label={t.removeItem(task.title)}>{t.remove}</button>
      </span>
    </motion.li>
  )
}

export default function Today({ state, update, today, notify, due, goTo }) {
  const { t } = useLang()
  const [day, setDay] = useState(today)
  const [ink, setInk] = useState('blue')
  const [editing, setEditing] = useState(null)
  const lastToday = useRef(today)
  // When midnight passes while today's page is open, follow it to the new day.
  useEffect(() => {
    if (day === lastToday.current) setDay(today)
    lastToday.current = today
  }, [today]) // eslint-disable-line react-hooks/exhaustive-deps

  const list = tasksOn(state.tasks, day)
  const done = list.filter((task) => isDone(task, day)).length
  const notes = state.notes ?? {}
  const late = day === today ? overdue(state.tasks, today) : []
  const goals = state.goals.filter((g) => g.year === yearOf(today)).sort((a, b) => remaining(b) - remaining(a))

  const goalsOf = (d) => state.goals.filter((g) => g.year === yearOf(d))
  const change = (id, fn) => update((s) => ({ ...s, tasks: s.tasks.map((task) => (task.id === id ? fn(task) : task)) }))
  const restore = (old) => update((s) => ({ ...s, tasks: s.tasks.some((task) => task.id === old.id) ? s.tasks.map((task) => (task.id === old.id ? old : task)) : [...s.tasks, old] }))
  const actions = {
    toggle: (task) => {
      const next = tickTask(state, task.id, day), goal = goalOf(next.goals, task, day)
      update((s) => tickTask(s, task.id, day))
      if (goal && !isDone(task, day)) notify(t.goalMoved(goal.title, remaining(goal)))
    },
    edit: setEditing,
    rename: (task, title) => change(task.id, (x) => ({ ...x, title })),
    move: (task, date) => { focusPage(); change(task.id, (x) => ({ ...x, date })); notify(t.movedTo(date), () => change(task.id, (x) => ({ ...x, date: task.date }))) },
    remove: (task) => {
      focusPage()
      update((s) => ({ ...s, tasks: removeTask(s.tasks, task.id, day) }))
      notify(task.repeat !== 'none' && task.date < day ? t.stopped : t.removed, () => restore(task))
    },
  }
  const write = (fields) => update((s) => ({ ...s, tasks: [...s.tasks, { id: newId(), date: day, doneOn: [], endedOn: null, ...fields }] }))
  const bringLate = () => {
    focusPage()
    const ids = new Map(late.map((task) => [task.id, task.date]))
    update((s) => ({ ...s, tasks: s.tasks.map((task) => (ids.has(task.id) ? { ...task, date: today } : task)) }))
    notify(t.broughtLate, () => update((s) => ({ ...s, tasks: s.tasks.map((task) => (ids.has(task.id) ? { ...task, date: ids.get(task.id) } : task)) })))
  }

  return (
    <main className="spread">
      <section className="sheet">
        <div className="sheet-head">
          <h1 tabIndex={-1}>{t.weekday(day)} <span>{t.date(day)}</span></h1>
          <p className="day-note">
            {relative(day, today, t)}
            {list.length > 0 && <span className={done === list.length ? 'highlight' : undefined}>{done === list.length ? t.allDone : t.doneOf(done, list.length)}</span>}
          </p>
        </div>

        <div className="week">
          <button className="quiet" onClick={() => setDay(addDays(day, -7))} aria-label={t.weekBeforeLabel}>{t.weekBefore}</button>
          <ol>
            {weekOf(day).map((d) => {
              const items = tasksOn(state.tasks, d)
              const finished = items.filter((task) => isDone(task, d)).length
              return (
                <li key={d}>
                  <button aria-current={d === day ? 'date' : undefined} data-today={d === today || undefined} onClick={() => setDay(d)}
                    aria-label={t.dayLabel(d, finished, items.length) + (notes[d] ? t.hasNote : '')}>
                    <span>{t.weekdayShort(d)}</span>
                    <b data-note={notes[d] ? true : undefined}>{Number(d.slice(8))}</b>
                    <span className="dots">{items.slice(0, 6).map((task) => <i key={task.id} data-ink={task.ink} data-done={isDone(task, d) || undefined} />)}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <button className="quiet" onClick={() => setDay(addDays(day, 7))} aria-label={t.weekAfterLabel}>{t.weekAfter}</button>
          {day !== today && <button className="quiet back" onClick={() => setDay(today)}>{t.backToToday}</button>}
        </div>

        {day === today && <NewYear state={state} update={update} today={today} notify={notify} />}
        {day === today && due.length > 0 && (
          <aside className="slip">
            <p><b>{t.reviewTime}</b> {t.reviewWaiting(due.length)}</p>
            <button className="button" onClick={() => goTo('review')}>{t.answerNow}</button>
          </aside>
        )}
        {late.length > 0 && (
          <LateTasks tasks={late} onOpen={setDay} onBringAll={bringLate}
            onDone={(task) => { focusPage(); update((s) => tickTask(s, task.id, task.date)); notify(t.done(task.title), () => update((s) => tickTask(s, task.id, task.date))) }}
            onMove={(task, days) => actions.move(task, addDays(today, days))} onDrop={actions.remove} />
        )}

        <ul className="lines" key={day}>
          <AnimatePresence initial={false}>
            {list.map((task) => <Task key={task.id} task={task} goal={goalOf(state.goals, task, day)} day={day} today={today} actions={actions} />)}
          </AnimatePresence>
          {list.length === 0 && <li className="blank">{day === today ? t.emptyToday : t.emptyDay}</li>}
        </ul>
        <PenComposer inks={state.inks} goals={goalsOf(day)} ink={ink} onInk={setInk} day={day} today={today} onWrite={write} />
      </section>

      <aside className="margin">
        <DayNotes notes={notes} day={day} today={today} onOpen={(d) => { setDay(d); focusPage() }} onWrite={(text) => update((s) => ({ ...s, notes: writeNote(s.notes, day, text) }))} />
        <section className="margin-notes" aria-labelledby="year-left">
          <h2 id="year-left">{t.yearLeft}</h2>
          {goals.length === 0 ? (
            <p>{t.noGoals(yearOf(today))}</p>
          ) : (
            <ul>
              {goals.map((g) => (
                <li key={g.id} data-ink={g.ink}>
                  <span><bdi>{g.title}</bdi></span><b>{remaining(g) ? <Percent value={remaining(g)} /> : t.finished}</b>
                  <Refill goal={g} />
                </li>
              ))}
            </ul>
          )}
          <button className="button" onClick={() => goTo('year')}>{goals.length ? t.openYear : t.writeGoal}</button>
        </section>
      </aside>
      {editing && (
        <TaskForm task={editing} goals={goalsOf(day)} goal={goalOf(state.goals, editing, day)} inks={state.inks} onClose={() => setEditing(null)}
          onSave={(patch) => { update((s) => editTask(s, editing.id, patch)); setEditing(null) }} />
      )}
    </main>
  )
}
