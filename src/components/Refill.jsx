import { remaining } from '../../shared/model.js'
import { useLang } from '../i18n.js'

/** An ink tube: the ink still in it is the work still left. */
export default function Refill({ goal }) {
  const { t } = useLang()
  const left = remaining(goal)
  return (
    <div className="refill" data-ink={goal.ink} role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={left} aria-label={t.leftOf(goal.title)} aria-valuetext={left ? t.leftText(left) : t.finished}>
      <span className="refill-tube"><span className="refill-ink" style={{ inlineSize: `${left}%` }} /></span>
      <span className="refill-tip" />
    </div>
  )
}
