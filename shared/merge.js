// Brings together a notebook that was written in from two places at once, such as a phone and a computer.
import { MAX_NOTE, isValidState } from './model.js'

const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v)
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
const has = (o, k) => Object.hasOwn(o, k)
const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]))
const records = (list) => Array.isArray(list) && list.every((x) => obj(x) && typeof x.id === 'string')
const days = (list) => Array.isArray(list) && list.every((x) => typeof x === 'string')

/** What both sides did since `base`. When both changed the same thing, mine stays. */
function merge(base, mine, theirs, key) {
  if (same(mine, theirs) || same(mine, base)) return theirs
  if (same(theirs, base)) return mine
  if (key === 'current' && [base, mine, theirs].every(Number.isFinite)) return Math.max(0, +(theirs + mine - base).toFixed(2))
  if (records(mine) && records(theirs)) {
    const merged = fields(byId(records(base) ? base : []), byId(mine), byId(theirs))
    return [...new Set([...theirs, ...mine].map((x) => x.id))].filter((id) => has(merged, id)).map((id) => merged[id])
  }
  if (days(mine) && days(theirs)) {
    const before = days(base) ? base : []
    return [...new Set([...theirs, ...mine])].filter((x) => (before.includes(x) ? mine.includes(x) && theirs.includes(x) : true))
  }
  if (obj(mine) && obj(theirs)) return fields(obj(base) ? base : {}, mine, theirs)
  return mine
}

function fields(base, mine, theirs) {
  const out = {}
  for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine)])) {
    // Removed on one side: it stays removed, unless the other side changed it meanwhile.
    if (!has(mine, key)) { if (!has(base, key) || !same(theirs[key], base[key])) out[key] = theirs[key] }
    else if (!has(theirs, key)) { if (!has(base, key) || !same(mine[key], base[key])) out[key] = mine[key] }
    else out[key] = merge(base[key], mine[key], theirs[key], key)
  }
  return out
}

export function mergeStates(base, mine, theirs) {
  const merged = merge(base, mine, theirs)
  const notes = {}
  for (const [day, text] of Object.entries(merged.notes ?? {})) {
    const [b, m, t] = [base, mine, theirs].map((s) => s.notes?.[day] ?? '')
    const clash = m && t && m !== b && t !== b && !m.includes(t) && !t.includes(m)
    notes[day] = clash ? `${t}\n${m}`.slice(0, MAX_NOTE) : m && t && m !== b && t !== b ? (m.length > t.length ? m : t) : text // both texts are kept
  }
  const whole = { ...merged, notes }
  return isValidState(whole) ? whole : mine
}
