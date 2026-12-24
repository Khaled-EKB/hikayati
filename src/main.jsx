import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'motion/react'
import '@fontsource/aref-ruqaa/arabic-400.css'
import '@fontsource/aref-ruqaa/arabic-700.css'
import '@fontsource/aref-ruqaa/latin-400.css'
import '@fontsource/aref-ruqaa/latin-700.css'
import '@fontsource/great-vibes/latin-400.css' // the English name only
import '@fontsource/ibm-plex-sans-arabic/arabic-400.css'
import '@fontsource/ibm-plex-sans-arabic/latin-400.css'
import '@fontsource/ibm-plex-sans-arabic/arabic-600.css'
import '@fontsource/ibm-plex-sans-arabic/latin-600.css'
import './styles.css'
import App from './App.jsx'
import { applyLang, savedLang } from './i18n.js'
import { online } from './storage.js'

if (online && import.meta.env.PROD) {
  navigator.serviceWorker?.register('./sw.js').catch((error) => console.error(error)) // opens without internet
  navigator.storage?.persist?.() // asks the browser not to clear the notebook when it runs out of space
}
applyLang(savedLang()) // before the first paint, so the page never flips direction

createRoot(document.getElementById('root')).render(
  <MotionConfig reducedMotion="user"><App /></MotionConfig>,
)
