import { CalendarClock, SearchX } from 'lucide-react'

export default function EmptyState({ variant = 'empty' }) {
  if (variant === 'no-results') {
    return (
      <div className="empty-state empty-state--compact empty-state--dim">
        <div className="empty-state__icon-wrap empty-state__icon-wrap--sm" aria-hidden>
          <SearchX className="empty-state__icon empty-state__icon--sm" />
        </div>
        <h2 className="empty-state__title empty-state__title--sm">No matches</h2>
        <p className="empty-state__text">Try a different search or filter.</p>
      </div>
    )
  }

  return (
    <div className="empty-state empty-state--compact">
      <div className="empty-state__icon-wrap empty-state__icon-wrap--sm" aria-hidden>
        <CalendarClock className="empty-state__icon empty-state__icon--sm" />
      </div>
      <h2 className="empty-state__title empty-state__title--sm">Nothing here yet</h2>
      <p className="empty-state__text">
        Add your first warranty, subscription, trial, or contract deadline.
      </p>
    </div>
  )
}
