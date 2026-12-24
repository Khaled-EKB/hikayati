import { useLayoutEffect, useRef } from 'react'
import { useLang } from '../i18n.js'

export default function Dialog({ title, onClose, children }) {
  const { t } = useLang()
  const ref = useRef(null)
  useLayoutEffect(() => {
    const dialog = ref.current, opener = document.activeElement
    dialog.showModal()
    return () => { dialog.close(); opener?.focus() }
  }, [])
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose() }}>
      <div className="dialog-head"><h2>{title}</h2><button className="quiet" type="button" onClick={onClose}>{t.close}</button></div>
      {children}
    </dialog>
  )
}
