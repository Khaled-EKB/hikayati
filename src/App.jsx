import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { averageRemaining, dayOf, dueCheckins, yearOf } from '../shared/model.js'
import { focusPage } from './focus.js'
import { LangContext, TEXT, applyLang, savedLang, textOf } from './i18n.js'
import { phraseOf } from './phrases.js'
import { useNotebook } from './useNotebook.js'
import { useNotices } from './notices.js'
import { online } from './storage.js'
import Entrance from './components/Entrance.jsx'
import LangButton from './components/LangButton.jsx'
import Today from './components/Today.jsx'
import Year from './components/Year.jsx'
import Review from './components/Review.jsx'
import Settings from './components/Settings.jsx'

const IN_APP = /LinkedInApp|FBAN|FBAV|Instagram|; wv\)/ // their built-in browsers keep what you write apart from your real one
const TABS = ['today', 'year', 'review']

function useToday() {
  const [today, setToday] = useState(() => dayOf(new Date()))
  useEffect(() => {
    const check = () => setToday(dayOf(new Date()))
    const timer = setInterval(check, 30_000)
    document.addEventListener('visibilitychange', check)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', check) }
  }, [])
  return today
}

const session = {
  get open() { try { return sessionStorage.getItem('hibr-open') === '1' } catch { return false } },
  set open(v) { try { v ? sessionStorage.setItem('hibr-open', '1') : sessionStorage.removeItem('hibr-open') } catch { /* private mode: the entrance shows again after a refresh */ } },
}

export default function App() {
  const [lang, setLang] = useState(savedLang)
  const t = textOf(lang)
  const words = useMemo(() => ({
    lang, t: textOf(lang),
    switchLang: () => { const next = TEXT[lang].otherLang; applyLang(next); setLang(next); setToast(null) },
  }), [lang])
  const today = useToday()
  const [open, setOpen] = useState(session.open)
  const [tab, setTab] = useState('today')
  const [settings, setSettings] = useState(false)
  const [toast, setToast] = useState(null)
  const toastTimer = useRef(0)
  const visit = useRef(0) // a new entrance each time, even while the last one is still turning away

  const hold = () => clearTimeout(toastTimer.current)
  const release = useCallback(() => {
    clearTimeout(toastTimer.current)
    toastTimer.current = setTimeout(() => setToast(null), 8000)
  }, [])
  const notify = useCallback((text, undo) => {
    setToast({ text, action: undo, key: Date.now() })
    release()
  }, [release])
  const { state, status, update, reload } = useNotebook()
  useNotices(state)

  useEffect(() => { if (state && (state.lang ?? 'ar') !== lang) update((s) => ({ ...s, lang })) }, [state?.lang, Boolean(state), lang]) // reminders follow the language

  const due = state ? dueCheckins(state.goals, today) : []
  useEffect(() => { document.title = open && due.length ? `(${due.length}) ${t.name}` : t.name }, [open, due.length, t])

  // Every page opens at its top, with its title focused.
  useEffect(() => {
    if (!open) return
    window.scrollTo(0, 0)
    focusPage()
  }, [open, tab])

  if (!state) {
    const messages = { loading: null, failed: t.failed, damaged: t.damaged, unpaired: t.unpaired }
    return messages[status] && (
      <main className="fatal">
        <p role="alert">{messages[status]}</p>
        <button className="button" onClick={reload}>{t.retry}</button>
      </main>
    )
  }

  const enter = () => {
    session.open = true
    setOpen(true)
  }
  const leave = () => { session.open = false; visit.current += 1; setOpen(false); setTab('today') }

  const goals = state.goals.filter((g) => g.year === yearOf(today))
  const page = { state, update, today, notify, due, goTo: setTab }

  return (
    <LangContext.Provider value={words}>
      <AnimatePresence>
        {!open && <Entrance key={visit.current} today={today} left={averageRemaining(goals)} onEnter={enter} />}
      </AnimatePresence>
      <div className="notebook" inert={!open}>
        <header className="top">
          <div className="brand">
            <button className="mark" onClick={leave} aria-label={t.leave}>
              <span className="wordmark">{t.name}</span>
            </button>
            <p className="day-phrase" title={t.phraseSource}>{phraseOf(today, lang)}</p>
          </div>
          <nav aria-label={t.pages}>
            {TABS.map((id) => (
              <button key={id} className="tab" aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
                {t.tabs[id]}
                {id === 'review' && due.length > 0 && <span className="count" aria-label={t.waiting(due.length)}>{due.length}</span>}
              </button>
            ))}
          </nav>
          <div className="top-end">
            <span className={`status ${status}`} role="status">{t.status[status]}</span>
            <button className="quiet" onClick={() => setSettings(true)}>{t.settings}</button>
            <LangButton />
          </div>
        </header>
        {online && IN_APP.test(navigator.userAgent) && <p className="in-app">{t.inApp}</p>}
        {tab === 'today' && <Today {...page} />}
        {tab === 'year' && <Year {...page} />}
        {tab === 'review' && <Review {...page} />}
      </div>
      {settings && <Settings state={state} update={update} notify={notify} onClose={() => setSettings(false)} />}
      <div className="toast-area" aria-live="polite">
          {toast && (
            <div className="toast" key={toast.key} onPointerEnter={hold} onFocus={hold} onPointerLeave={release} onBlur={release}>
              <span>{toast.text}</span>
              {toast.action && <button onClick={() => { toast.action(); setToast(null) }}>{t.undo}</button>}
            </div>
          )}
      </div>
    </LangContext.Provider>
  )
}
