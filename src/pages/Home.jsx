import { useMemo, useCallback, useState } from 'react'
import { Plus, Search, Shield } from 'lucide-react'
import DashboardStats from '../components/DashboardStats.jsx'
import ReminderCard from '../components/ReminderCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { sortByDueDate } from '../utils/dateUtils.js'

const FILTER_CHIPS = [
  { id: 'all', label: 'All' },
  { id: 'warranty', label: 'Warranty' },
  { id: 'subscription', label: 'Subscriptions' },
  { id: 'contract', label: 'Contracts' },
  { id: 'return', label: 'Returns' },
  { id: 'trial', label: 'Trials' },
  { id: 'other', label: 'Other' },
]

function matchesFilter(reminder, filterId) {
  if (filterId === 'all') return true
  if (filterId === 'other') {
    return reminder.category === 'other' || reminder.category === 'insurance'
  }
  return reminder.category === filterId
}

function matchesSearch(reminder, q) {
  const s = q.trim().toLowerCase()
  if (!s) return true
  const hay = [reminder.title, reminder.provider, reminder.note, reminder.amount]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return hay.includes(s)
}

export default function Home({
  reminders,
  onAdd,
  onEdit,
  onDelete,
  onUpdateReminder,
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [expandedIds, setExpandedIds] = useState([])

  const handleToggle = useCallback((id) => {
    setExpandedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id)
      if (prev.length >= 3) return [...prev.slice(1), id]
      return [...prev, id]
    })
  }, [])

  const filteredSorted = useMemo(() => {
    const list = reminders.filter(
      (r) => matchesFilter(r, filter) && matchesSearch(r, search),
    )
    return sortByDueDate(list)
  }, [reminders, filter, search])

  const hasAnyReminders = reminders.length > 0
  const emptyFiltered = hasAnyReminders && filteredSorted.length === 0

  return (
    <div className="home">
      <header className="app-header">
        <div className="app-header__brand">
          <span className="app-header__icon-wrap" aria-hidden>
            <Shield className="app-header__icon" />
          </span>
          <div>
            <h1 className="app-header__title">DueTrack</h1>
            <p className="app-header__tagline">Never miss a deadline.</p>
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onAdd}
          aria-label="Add reminder"
        >
          <Plus className="icon-btn__glyph" />
        </button>
      </header>

      <label className="search-wrap">
        <Search className="search-wrap__icon" aria-hidden />
        <input
          type="search"
          className="search-input"
          placeholder="Search…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          enterKeyHint="search"
          aria-label="Search reminders"
        />
      </label>

      <div className="filter-scroll" role="toolbar" aria-label="Category filters">
        <div className="filter-chips">
          {FILTER_CHIPS.map((chip) => (
            <button
              key={chip.id}
              type="button"
              className={`filter-chip ${filter === chip.id ? 'filter-chip--on' : ''}`}
              onClick={() => setFilter(chip.id)}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      <main className="home__main">
        {hasAnyReminders ? <DashboardStats reminders={reminders} /> : null}

        {!hasAnyReminders ? (
          <EmptyState />
        ) : emptyFiltered ? (
          <EmptyState variant="no-results" />
        ) : (
          <ul className="reminder-list" aria-live="polite">
            {filteredSorted.map((r) => (
              <li key={r.id}>
                <ReminderCard
                  reminder={r}
                  expanded={expandedIds.includes(r.id)}
                  onToggle={handleToggle}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onStatusChange={(id, status) =>
                    onUpdateReminder(id, { status })
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </main>

      <div className="fab-wrap">
        <button type="button" className="fab" onClick={onAdd}>
          <Plus className="fab__icon" aria-hidden />
          Add reminder
        </button>
      </div>
    </div>
  )
}
