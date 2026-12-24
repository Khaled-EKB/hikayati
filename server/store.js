import { promises as fs } from 'node:fs'
import path from 'node:path'
import { dayOf, emptyState, isValidState } from '../shared/model.js'

const KEEP_BACKUPS = 14

/** One JSON file, replaced atomically, with a copy kept for each day it was changed. */
export function createStore(dir) {
  const file = path.join(dir, 'hibr.json')
  const backups = path.join(dir, 'backups')
  let queue = Promise.resolve()

  async function read() {
    let raw
    try {
      raw = await fs.readFile(file, 'utf8')
    } catch (error) {
      if (error.code === 'ENOENT') return { rev: 0, state: emptyState() }
      throw error
    }
    let saved = null
    try { saved = JSON.parse(raw) } catch { /* reported below; the damaged file is left untouched */ }
    if (!saved || !Number.isInteger(saved.rev) || !isValidState(saved.state)) {
      throw Object.assign(new Error(`Unreadable data file: ${file}`), { code: 'DAMAGED' })
    }
    return saved
  }

  async function backup() {
    const copy = path.join(backups, `${dayOf(new Date())}.json`)
    await fs.mkdir(backups, { recursive: true })
    try {
      await fs.copyFile(file, copy, fs.constants.COPYFILE_EXCL)
    } catch (error) {
      if (error.code === 'EEXIST' || error.code === 'ENOENT') return
      throw error
    }
    const old = (await fs.readdir(backups)).filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f)).sort().slice(0, -KEEP_BACKUPS)
    await Promise.all(old.map((f) => fs.unlink(path.join(backups, f))))
  }

  async function write(rev, state) {
    const current = await read()
    if (rev !== current.rev) return { conflict: true, ...current }
    await backup()
    const next = { rev: rev + 1, state }
    const temp = `${file}.tmp`
    await fs.writeFile(temp, JSON.stringify(next, null, 2), { encoding: 'utf8', flush: true })
    await fs.rename(temp, file)
    return { conflict: false, ...next }
  }

  return {
    read,
    /** Writes run one at a time, so two windows can never interleave. */
    save(rev, state) {
      const job = queue.then(() => write(rev, state))
      queue = job.catch(() => {})
      return job
    },
  }
}
