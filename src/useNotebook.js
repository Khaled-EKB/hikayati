import { useCallback, useEffect, useRef, useState } from 'react'
import { mergeStates } from '../shared/merge.js'
import { emptyState, isValidState } from '../shared/model.js'
import { draft, storage } from './storage.js'

const SAVE_DELAY = 250
const RETRY_DELAY = 3000
const LOOK_DELAY = 10_000 // how often to look for what another device wrote

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

/**
 * Loads the notebook and saves every change shortly after it is made. What another window or device
 * wrote meanwhile is merged in.
 * status: loading | failed | damaged | unpaired | saved | saving | offline
 */
export function useNotebook() {
  const [state, setState] = useState(null)
  const [status, setStatus] = useState('loading')
  const latest = useRef(null) // newest state on screen
  const base = useRef(null) // the saved state it grew from
  const rev = useRef(0)
  const dirty = useRef(false)
  const busy = useRef(false)
  const timer = useRef(0)

  const show = useCallback((next) => { latest.current = next; setState(next) }, [])
  /** Continues from what is saved now, with my unsaved changes on top. */
  const join = useCallback((saved, mine, from) => {
    const merged = mergeStates(from, mine, saved.state)
    rev.current = saved.rev
    base.current = saved.state
    dirty.current = !same(merged, saved.state)
    if (!dirty.current) draft.clear()
    show(merged)
  }, [show])

  const save = useCallback(async () => {
    if (busy.current || !dirty.current) return
    busy.current = true
    dirty.current = false
    const sent = latest.current
    draft.write(rev.current, sent, base.current)
    let retry = false
    try {
      const saved = await storage.save(rev.current, sent)
      if (saved.conflict) join(saved, latest.current, base.current)
      else {
        rev.current = saved.rev
        base.current = sent
        if (!dirty.current) draft.clear()
      }
      setStatus(dirty.current ? 'saving' : 'saved')
    } catch (error) {
      console.error(error)
      dirty.current = true
      retry = true
      setStatus('offline')
    }
    busy.current = false
    if (dirty.current) {
      clearTimeout(timer.current)
      timer.current = setTimeout(save, retry ? RETRY_DELAY : 0)
    }
  }, [join])

  const load = useCallback(async () => {
    if (dirty.current || busy.current) return
    try {
      const saved = await storage.read()
      if (dirty.current || busy.current) return
      const unsaved = latest.current ? null : draft.read() // written while the program was off
      if (unsaved) join(saved, unsaved.state, unsaved.rev === saved.rev ? saved.state : unsaved.base ?? emptyState())
      else if (saved.rev !== rev.current || !latest.current) {
        rev.current = saved.rev
        base.current = saved.state
        show(saved.state)
      }
      setStatus(dirty.current ? 'saving' : 'saved')
      save()
    } catch (error) {
      if (!latest.current) setStatus({ DAMAGED: 'damaged', unpaired: 'unpaired' }[error.code] ?? 'failed')
    }
  }, [join, save, show])

  /** change: (state) => newState */
  const update = useCallback((change) => {
    const next = change(latest.current)
    if (next === latest.current) return
    if (!isValidState(next)) throw new Error('This change would break the notebook')
    show(next)
    dirty.current = true
    setStatus((s) => (s === 'offline' ? s : 'saving'))
    clearTimeout(timer.current)
    timer.current = setTimeout(save, SAVE_DELAY)
  }, [save, show])

  useEffect(() => {
    load()
    const looking = setInterval(() => { if (document.visibilityState === 'visible' && latest.current) load() }, LOOK_DELAY)
    const onVisible = () => {
      if (document.visibilityState === 'visible') load()
      else { clearTimeout(timer.current); save() }
    }
    const onLeave = (event) => {
      if (!dirty.current && !busy.current) return
      const kept = draft.write(rev.current, latest.current, base.current)
      save()
      if (!kept) event.preventDefault()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('beforeunload', onLeave)
    return () => {
      clearTimeout(timer.current)
      clearInterval(looking)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('beforeunload', onLeave)
    }
  }, [load, save])

  return { state, status, update, reload: load }
}
