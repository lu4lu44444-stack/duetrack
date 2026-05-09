import { Pencil, Star, CheckCircle2, Ban } from 'lucide-react'
import CategoryIcon from './CategoryIcon.jsx'
import { CATEGORY_LABELS } from '../constants/categories.js'
import {
  formatDateDisplay,
  formatRemindBeforeLabel,
  getCountdownLabel,
  getCountdownTone,
} from '../utils/dateUtils.js'

export default function ReminderCard({
  reminder,
  expanded,
  onToggle,
  onEdit,
  onDelete,
  onStatusChange,
}) {
  const tone = getCountdownTone(reminder.dueDate, reminder.status)
  const label = getCountdownLabel(reminder.dueDate, reminder.status)
  const isInactive = reminder.status !== 'active'
  const leadDays =
    typeof reminder.remindBeforeDays === 'number'
      ? reminder.remindBeforeDays
      : 1
  const amountDisplay = formatAmountDisplay(reminder)

  return (
    <article
      className={`reminder-card ${expanded ? 'reminder-card--expanded' : ''} ${isInactive ? 'reminder-card--muted' : ''}`}
    >
      <button
        type="button"
        className="reminder-card__main"
        onClick={() => onToggle(reminder.id)}
        aria-expanded={expanded}
      >
        <div className="reminder-card__left">
          <span className="reminder-card__icon-wrap">
            <CategoryIcon
              category={reminder.category}
              className="reminder-card__icon"
            />
          </span>
        </div>
        <div className="reminder-card__mid">
          <h3 className="reminder-card__title">{reminder.title}</h3>
          {reminder.provider ? (
            <p className="reminder-card__provider">{reminder.provider}</p>
          ) : null}
          <p className="reminder-card__duedate">
            {formatDateDisplay(reminder.dueDate)}
          </p>
        </div>
        <div className="reminder-card__right">
          <span className={`countdown-badge countdown-badge--${tone}`}>
            {label}
          </span>
          <span className="reminder-card__cat">
            {CATEGORY_LABELS[reminder.category] ?? 'Other'}
          </span>
          <div className="reminder-card__flags">
            {reminder.important ? (
              <Star
                className="reminder-card__star"
                aria-label="Important"
                fill="currentColor"
              />
            ) : null}
            {reminder.status === 'done' ? (
              <CheckCircle2
                className="reminder-card__status-icon reminder-card__status-icon--done"
                aria-label="Done"
              />
            ) : null}
            {reminder.status === 'cancelled' ? (
              <Ban
                className="reminder-card__status-icon reminder-card__status-icon--cancelled"
                aria-label="Cancelled"
              />
            ) : null}
          </div>
        </div>
      </button>

      {expanded ? (
        <div className="reminder-card__detail" id={`detail-${reminder.id}`}>
          <dl className="reminder-detail">
            <div className="reminder-detail__row">
              <dt>Provider</dt>
              <dd>{reminder.provider || '—'}</dd>
            </div>
            <div className="reminder-detail__row">
              <dt>Amount</dt>
              <dd>{amountDisplay || '—'}</dd>
            </div>
            <div className="reminder-detail__row reminder-detail__row--block">
              <dt>Note</dt>
              <dd>{reminder.note || '—'}</dd>
            </div>
            <div className="reminder-detail__row">
              <dt>Status</dt>
              <dd className="reminder-detail__status">{reminder.status}</dd>
            </div>
            <div className="reminder-detail__row">
              <dt>Important</dt>
              <dd>{reminder.important ? 'Yes' : 'No'}</dd>
            </div>
            <div className="reminder-detail__row">
              <dt>Alerts</dt>
              <dd>
                Reminder: {formatRemindBeforeLabel(leadDays)}
              </dd>
            </div>
          </dl>
          <div className="reminder-card__actions">
            {reminder.status === 'active' ? (
              <button
                type="button"
                className="btn btn--ghost btn--block"
                onClick={(e) => {
                  e.stopPropagation()
                  onStatusChange(reminder.id, 'done')
                }}
              >
                <CheckCircle2 className="btn__icon" aria-hidden />
                Mark done
              </button>
            ) : (
              <button
                type="button"
                className="btn btn--ghost btn--block"
                onClick={(e) => {
                  e.stopPropagation()
                  onStatusChange(reminder.id, 'active')
                }}
              >
                Reactivate
              </button>
            )}
            <button
              type="button"
              className="btn btn--secondary btn--block"
              onClick={(e) => {
                e.stopPropagation()
                onEdit(reminder)
              }}
            >
              <Pencil className="btn__icon" aria-hidden />
              Edit
            </button>
            <button
              type="button"
              className="btn btn--danger-ghost btn--block"
              onClick={(e) => {
                e.stopPropagation()
                onDelete(reminder)
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ) : null}
    </article>
  )
}

function formatAmountDisplay(reminder) {
  const amount = typeof reminder.amount === 'string' ? reminder.amount.trim() : ''
  if (!amount) return ''
  const hasNumber = /^[0-9]+([.][0-9]+)?$/.test(amount)
  if (!hasNumber) return amount
  const currency =
    typeof reminder.currency === 'string' && reminder.currency.trim()
      ? reminder.currency.trim()
      : '€'
  return `${amount} ${currency}`
}
