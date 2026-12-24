import { useEffect, useState } from 'react'
import qrcode from 'qrcode-generator'
import { useLang } from '../i18n.js'

const ask = async (options) => {
  const res = await fetch('/api/phone', options)
  if (!res.ok) throw new Error(`phone: ${res.status}`)
  return res.json()
}

function Code({ url, label }) {
  const qr = qrcode(0, 'M')
  qr.addData(url)
  qr.make()
  const n = qr.getModuleCount()
  let path = ''
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) path += `M${x + 4} ${y + 4}h1v1h-1z`
  return <svg className="qr" viewBox={`0 0 ${n + 8} ${n + 8}`} role="img" aria-label={label} shapeRendering="crispEdges"><path d={path} /></svg>
}

/** Connects the person's phone to this notebook over their Wi-Fi. Only the computer itself shows this. */
export default function PhoneSettings() {
  const { t } = useLang()
  const [door, setDoor] = useState(null) // null until known, and on a phone, which may not ask
  const [failed, setFailed] = useState(false)
  useEffect(() => { ask().then(setDoor, () => {}) }, [])
  if (!door) return null
  const set = (on) => {
    setFailed(false)
    ask({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ on }) }).then(setDoor, () => setFailed(true))
  }
  return (
    <div className="form">
      <h3>{t.phoneTitle}</h3>
      <p>{t.phoneHelp}</p>
      {door.on && door.url && (
        <div className="phone">
          <Code url={door.url} label={t.phoneCode} />
          <ol>{t.phoneSteps.map((step) => <li key={step}>{step}</li>)}</ol>
          <p>{t.phoneCare}</p>
        </div>
      )}
      {door.on && !door.url && <p className="error" role="alert">{t.phoneNoWifi}</p>}
      {failed && <p className="error" role="alert">{t.phoneFailed}</p>}
      <button type="button" className={door.on ? 'button' : 'button solid'} onClick={() => set(!door.on)}>{door.on ? t.phoneClose : t.phoneOpen}</button>
    </div>
  )
}
