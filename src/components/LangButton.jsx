import { useLang } from '../i18n.js'

export default function LangButton() {
  const { t, switchLang } = useLang()
  return <button className="quiet" lang={t.otherLang} onClick={switchLang}>{t.other}</button>
}
