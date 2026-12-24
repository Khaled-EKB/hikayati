import { useEffect, useRef, useState } from 'react'
import { animate, motion, useReducedMotion } from 'motion/react'
import { yearOf } from '../../shared/model.js'
import { writingLine, writingLines } from '../handwriting.js'
import { useLang } from '../i18n.js'
import { phraseOf } from '../phrases.js'
import LangButton from './LangButton.jsx'
import Percent from './Percent.jsx'

const WRITE = 1.6 // seconds to colour the word in

/** A page with the notebook's name traced on it. The quill takes ink, colours the name in, writes the day's phrase, and the page turns. */
export default function Entrance({ today, left, onEnter }) {
  const still = useReducedMotion()
  const { lang, t } = useLang()
  const rtl = t.dir === 'rtl'
  const page = useRef(null), canvas = useRef(null), word = useRef(null), phrase = useRef(null), baseline = useRef(null)
  const desk = useRef(null), quill = useRef(null), motionNow = useRef(null), done = useRef(false)
  const [writing, setWriting] = useState(false)

  const place = () => {
    const from = page.current.getBoundingClientRect(), r = desk.current.getBoundingClientRect()
    const x = r.left - from.left + r.width / 2, bottom = r.top - from.top + r.height - 62 // the label sits below
    const length = Math.min((r.height - 62) * 1.08, r.width * 1.05, 480)
    quill.current?.place(page.current.clientWidth, page.current.clientHeight, {
      length, quill: { x: x + length * 0.06, y: bottom - 16 }, inkwell: { x: x - length * 0.27, y: bottom - length * 0.11 },
    })
  }

  useEffect(() => {
    let gone = false
    import('../quill3d.js').then((m) => m.createQuill(canvas.current, { still })).then((made) => {
      if (gone) return made.dispose()
      quill.current = made
      place()
    }).catch((error) => console.warn('The 3D quill could not be shown; the button still works.', error))
    const watcher = new ResizeObserver(() => place())
    watcher.observe(page.current)
    return () => { gone = true; watcher.disconnect(); motionNow.current?.stop(); quill.current?.dispose(); quill.current = null }
  }, [still])
  useEffect(() => { place() }, [lang]) // eslint-disable-line react-hooks/exhaustive-deps

  const finish = () => {
    if (done.current) return
    done.current = true
    motionNow.current?.stop()
    word.current.style.clipPath = phrase.current.style.clipPath = 'none'
    onEnter()
  }

  const open = async () => {
    if (writing) return
    setWriting(true)
    if (still) return finish()
    setTimeout(finish, 10_000) // never leave anyone waiting on an animation
    await document.fonts.ready
    const box = word.current, from = page.current.getBoundingClientRect(), r = box.getBoundingClientRect()
    const line = writingLine(t.name, box, baseline.current.getBoundingClientRect().bottom - r.top, rtl)
    const x0 = r.left - from.left, y0 = r.top - from.top
    const delay = quill.current?.dip(x0 + line[0].x, y0 + line[0].y) ?? 0
    motionNow.current = animate(0, 1, {
      delay, duration: WRITE, ease: [0.4, 0, 0.4, 1],
      onUpdate: (p) => {
        const at = p * (line.length - 1), i = Math.min(line.length - 2, Math.floor(at)), k = at - i
        const x = line[i].x + (line[i + 1].x - line[i].x) * k, y = line[i].y + (line[i + 1].y - line[i].y) * k
        const shown = p === 0 ? 1 : p === 1 ? -0.2 : rtl ? x / r.width : 1 - x / r.width
        box.style.clipPath = rtl ? `inset(-20% -20% -20% ${shown * 100}%)` : `inset(-20% ${shown * 100}% -20% -20%)`
        quill.current?.move(x0 + x, y0 + y)
      },
      onComplete: () => writePhrase({ x: x0 + line.at(-1).x, y: y0 + line.at(-1).y }, from),
    })
  }

  const writePhrase = (pen, from) => {
    const box = phrase.current, r = box.getBoundingClientRect(), text = box.textContent
    const x0 = r.left - from.left, y0 = r.top - from.top
    const at = writingLines(box, rtl)
    if (!at) return finish()
    const first = at(0), to = { x: x0 + first.x, y: y0 + first.y }
    const lift = () => {
      const end = at(1)
      motionNow.current = animate(0, 1, { duration: 0.3, onUpdate: (p) => quill.current?.move(x0 + end.x, y0 + end.y, p * 130), onComplete: finish })
    }
    const write = () => {
      motionNow.current = animate(0, 1, {
        duration: Math.min(1.8, 0.5 + text.length * 0.013), ease: [0.3, 0, 0.7, 1], onComplete: lift,
        onUpdate: (p) => { const pen = at(p); box.style.clipPath = pen.clip; quill.current?.move(x0 + pen.x, y0 + pen.y, pen.up) },
      })
    }
    // Up from the end of the name and down where the phrase begins.
    motionNow.current = animate(0, 1, {
      duration: quill.current ? 0.3 : 0, ease: 'easeInOut', onComplete: write,
      onUpdate: (p) => quill.current?.move(pen.x + (to.x - pen.x) * p, pen.y + (to.y - pen.y) * p, Math.sin(p * Math.PI) * 60),
    })
  }

  const look = (e) => quill.current?.look((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1)
  const hover = (on) => () => quill.current?.hover(on)

  return (
    <motion.main
      ref={page} className="entrance" onPointerMove={look} onPointerDown={writing ? finish : undefined}
      exit={still ? { opacity: 0 } : { rotateY: rtl ? 105 : -105, transition: { duration: 0.95, ease: [0.6, 0, 0.25, 1] } }}
      style={{ transformOrigin: rtl ? 'right center' : 'left center', transformPerspective: 2200 }}
    >
      <div className="entrance-top" inert={writing}>
        <div>
          <p className="entrance-date">{t.weekday(today)} {t.date(today)} {yearOf(today)}</p>
          {left !== null && <p className="entrance-left">{t.leftOfYear(<Percent value={left} />)}</p>}
        </div>
        <LangButton />
      </div>
      <h1 key={lang}>
        <span className="to-trace">{t.name}<i ref={baseline} /></span>
        <span className="written" data-writing={writing || undefined} ref={word} aria-hidden="true">{t.name}</span>
      </h1>
      <p className="phrase" key={`${lang}${today}`}>
        <span className="to-trace">{phraseOf(today, lang)}</span>
        <span className="written" data-writing={writing || undefined} ref={phrase} aria-hidden="true">{phraseOf(today, lang)}</span>
      </p>
      <button ref={desk} className="desk" aria-disabled={writing} onClick={open} onPointerEnter={hover(true)} onPointerLeave={hover(false)} onFocus={hover(true)} onBlur={hover(false)}>
        <span>{t.dipQuill}</span>
      </button>
      <canvas ref={canvas} className="scene" aria-hidden="true" />
    </motion.main>
  )
}
