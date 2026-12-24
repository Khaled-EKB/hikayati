import { useState } from 'react'
import { INKS, dayOf, isValidState } from '../../shared/model.js'
import { inkName, storedInkName, textDir, useLang } from '../i18n.js'
import { downloadCopy } from '../download.js'
import { online } from '../storage.js'
import Dialog from './Dialog.jsx'
import InstallApp from './InstallApp.jsx'
import PhoneSettings from './PhoneSettings.jsx'
import ReminderSettings from './ReminderSettings.jsx'

const reveal = (el) => el?.scrollIntoView({ block: 'nearest' }) // on a phone these can appear below the fold

export default function Settings({ state, update, notify, onClose }) {
  const { t } = useLang()
  const [names, setNames] = useState(() => Object.fromEntries(INKS.map((k) => [k, inkName(state.inks, k, t)])))
  const [error, setError] = useState(null) // { at: 'names' | 'copy', text }, shown beside what caused it
  const [incoming, setIncoming] = useState(null) // a checked copy waiting for a yes

  const saveNames = (e) => {
    e.preventDefault()
    const inks = Object.fromEntries(INKS.map((k) => [k, storedInkName(names[k].trim(), k, t)]))
    if (Object.values(inks).some((n) => !n)) return setError({ at: 'names', text: t.needNames })
    update((s) => ({ ...s, inks }))
    notify(t.savedNames)
    onClose()
  }
  const importCopy = async (e) => {
    const [file] = e.target.files
    e.target.value = ''
    if (!file) return
    let next = null
    try { next = JSON.parse(await file.text()) } catch { /* reported below */ }
    if (next?.state) next = next.state // the daily copies in data/backups also hold a revision number
    if (!isValidState(next)) { setIncoming(null); return setError({ at: 'copy', text: t.notACopy }) }
    setError(null)
    setIncoming(next)
  }
  const replace = () => {
    const before = state
    update(() => incoming)
    notify(t.replaced, () => update(() => before))
    onClose()
  }

  return (
    <Dialog title={t.settings} onClose={onClose}>
      {online ? <InstallApp /> : <PhoneSettings />}
      <ReminderSettings state={state} update={update} />
      <form className="form" onSubmit={saveNames}>
        <fieldset className="ink-names">
          <legend>{t.inkMeaning}</legend>
          {INKS.map((k) => <label key={k} data-ink={k}><i /><input dir={textDir(names[k])} aria-label={t.inkLabel[k]} value={names[k]} maxLength={20} onChange={(e) => setNames({ ...names, [k]: e.target.value })} /></label>)}
        </fieldset>
        {error?.at === 'names' && <p className="error" role="alert" ref={reveal}>{error.text}</p>}
        <button className="button solid">{t.saveNames}</button>
      </form>
      <div className="form">
        <h3>{t.copyTitle}</h3>
        <p>{t.copyHelp}</p>
        <div className="row">
          <button className="button" onClick={() => downloadCopy(state, `hikayati-${dayOf(new Date())}`)}>{t.downloadCopy}</button>
          <label className="button file">{t.restoreCopy}<input type="file" accept="application/json,.json" onChange={importCopy} /></label>
        </div>
        {error?.at === 'copy' && <p className="error" role="alert" ref={reveal}>{error.text}</p>}
        {incoming && (
          <div className="confirm" role="alert" ref={reveal}>
            <p>{t.copyHolds(incoming.tasks.length, incoming.goals.length)}</p>
            <div className="row"><button className="button solid" onClick={replace}>{t.replace}</button><button className="button" onClick={() => setIncoming(null)}>{t.keepMine}</button></div>
          </div>
        )}
      </div>
    </Dialog>
  )
}
