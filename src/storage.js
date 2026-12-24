import { emptyState, isValidState } from '../shared/model.js'

/** True in the public version, where each person's notebook lives in their own browser. */
export const online = import.meta.env?.MODE === 'web'

const problem = (code) => Object.assign(new Error(code), { code })

const program = {
  async read() {
    let res = await fetch('/api/state')
    const key = res.status === 401 && new URLSearchParams(location.hash.slice(1)).get('key')
    if (key) { // a phone's home screen app starts without the browser's cookie
      await fetch(`/pair?key=${encodeURIComponent(key)}`)
      res = await fetch('/api/state')
    }
    const body = await res.json()
    if (!res.ok) throw problem(body.error)
    return body
  },
  async save(rev, state) {
    const res = await fetch('/api/state', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rev, state }) })
    if (res.status === 409) return { conflict: true, ...await res.json() }
    if (!res.ok) throw new Error(`save failed: ${res.status}`)
    return res.json()
  },
}

const BOOK = 'hikayati-notebook'
const browser = {
  async read() {
    const raw = localStorage.getItem(BOOK)
    if (raw === null) return { rev: 0, state: emptyState() }
    let saved = null
    try { saved = JSON.parse(raw) } catch { /* reported below */ }
    if (!Number.isInteger(saved?.rev) || !isValidState(saved.state)) throw problem('DAMAGED')
    return saved
  },
  async save(rev, state) { // done before the first pause, so a closing page still saves
    const saved = JSON.parse(localStorage.getItem(BOOK)) ?? { rev: 0, state: emptyState() }
    if (saved.rev !== rev) return { conflict: true, ...saved } // another tab wrote meanwhile
    localStorage.setItem(BOOK, JSON.stringify({ rev: rev + 1, state }))
    return { rev: rev + 1 }
  },
}
export const storage = online ? browser : program

// What the program has not saved yet is also kept in the browser, so closing the page while it is off loses nothing.
const DRAFT = 'hibr-unsaved'
export const draft = online ? { read: () => null, write: () => true, clear() {} } : {
  read() { try { const d = JSON.parse(localStorage.getItem(DRAFT)); return d && isValidState(d.state) ? d : null } catch { return null } },
  write(rev, state, base) { try { localStorage.setItem(DRAFT, JSON.stringify({ rev, state, base })); return true } catch { return false } },
  clear() { try { localStorage.removeItem(DRAFT) } catch { /* it was never written */ } },
}
