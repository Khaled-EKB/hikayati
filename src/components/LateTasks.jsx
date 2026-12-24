import { useLang } from '../i18n.js'

/** Unfinished tasks from earlier days: each one is answered on its own, or all move to today. */
export default function LateTasks({ tasks, onOpen, onDone, onMove, onDrop, onBringAll }) {
  const { t } = useLang()
  const act = (label, task, run) => <button className="quiet" onClick={run} aria-label={`${label}: ${task.title}`}>{label}</button>
  return (
    <aside className="slip late" aria-labelledby="late">
      <p id="late"><b>{t.late(tasks.length)}.</b> {t.lateAsk}</p>
      {tasks.length > 1 && <button className="button" onClick={onBringAll}>{t.bringLate}</button>}
      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <span><button className="link" onClick={() => onOpen(task.date)}><bdi>{task.title}</bdi></button> <small>{t.date(task.date)}</small></span>
            <span className="late-acts">
              {act(t.bringOne, task, () => onMove(task, 0))}
              {act(t.toTomorrow, task, () => onMove(task, 1))}
              {act(t.doneLate, task, () => onDone(task))}
              {act(t.dropOne, task, () => onDrop(task))}
            </span>
          </li>
        ))}
      </ul>
    </aside>
  )
}
