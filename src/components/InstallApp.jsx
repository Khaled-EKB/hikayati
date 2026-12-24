import { useSyncExternalStore } from 'react'
import { useLang } from '../i18n.js'
import { online } from '../storage.js'

let offer = null // the browser's own invitation to install, kept until the person asks for it
const watchers = new Set()
const setOffer = (next) => { offer = next; watchers.forEach((tell) => tell()) }
if (online) {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); setOffer(e) })
  window.addEventListener('appinstalled', () => setOffer(null))
}

export default function InstallApp() {
  const { t } = useLang()
  const ready = useSyncExternalStore((tell) => { watchers.add(tell); return () => watchers.delete(tell) }, () => offer)
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return null
  return (
    <div className="form">
      <h3>{t.installTitle}</h3>
      <p>{t.installHelp}</p>
      {ready ? <button type="button" className="button solid" onClick={() => { ready.prompt(); setOffer(null) }}>{t.install}</button> : <p>{t.installPhone}</p>}
    </div>
  )
}
