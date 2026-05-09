/**
 * Local-date helpers. Parse YYYY-MM-DD with calendar components only (no UTC shifts).
 */

export function parseLocalDate(dateString) {
  if (!dateString || typeof dateString !== 'string') return null
  const parts = dateString.split('-').map(Number)
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null
  const [year, month, day] = parts
  const d = new Date(year, month - 1, day)
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null
  }
  return d
}

export function formatDateDisplay(dateString) {
  const d = parseLocalDate(dateString)
  if (!d) return ''
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(d)
}

/** Start of "today" in local timezone */
function startOfLocalDay(base = new Date()) {
  return new Date(base.getFullYear(), base.getMonth(), base.getDate())
}

export function getDaysUntil(dateString, from = new Date()) {
  const due = parseLocalDate(dateString)
  if (!due) return null
  const startFrom = startOfLocalDay(from)
  const dueStart = startOfLocalDay(due)
  const ms = dueStart.getTime() - startFrom.getTime()
  return Math.round(ms / (24 * 60 * 60 * 1000))
}

export function isOverdue(dateString, from = new Date()) {
  const days = getDaysUntil(dateString, from)
  return days !== null && days < 0
}

export function isToday(dateString, from = new Date()) {
  return getDaysUntil(dateString, from) === 0
}

export function isTomorrow(dateString, from = new Date()) {
  return getDaysUntil(dateString, from) === 1
}

/**
 * @returns {'overdue' | 'today' | 'tomorrow' | 'urgent7' | 'soon30' | 'future' | 'muted'}
 */
export function getCountdownTone(dateString, status) {
  if (status === 'done' || status === 'cancelled') return 'muted'
  const days = getDaysUntil(dateString)
  if (days === null) return 'muted'
  if (days < 0) return 'overdue'
  if (days === 0) return 'today'
  if (days === 1) return 'tomorrow'
  if (days <= 7) return 'urgent7'
  if (days <= 30) return 'soon30'
  return 'future'
}

export function getCountdownLabel(dateString, status) {
  if (status === 'done') return 'Done'
  if (status === 'cancelled') return 'Cancelled'
  const days = getDaysUntil(dateString)
  if (days === null) return '—'
  if (days < 0) return 'Overdue'
  if (days === 0) return 'Today'
  if (days === 1) return 'Tomorrow'
  return `${days} days`
}

function activeGroup(reminder) {
  if (reminder.status !== 'active') return 100
  const d = reminder.dueDate
  if (isOverdue(d)) return 0
  if (isToday(d)) return 1
  if (isTomorrow(d)) return 2
  return 3
}

function compareActive(a, b) {
  const ga = activeGroup(a)
  const gb = activeGroup(b)
  if (ga !== gb) return ga - gb
  if (a.important !== b.important) {
    if (a.important) return -1
    if (b.important) return 1
  }
  return a.dueDate.localeCompare(b.dueDate)
}

function compareInactive(a, b) {
  const order = { cancelled: 0, done: 1 }
  const sa = order[a.status] ?? 9
  const sb = order[b.status] ?? 9
  if (sa !== sb) return sa - sb
  return a.dueDate.localeCompare(b.dueDate)
}

/**
 * Active (overdue → today → tomorrow → future, important ties), then cancelled, then done.
 */
export function sortByDueDate(reminders) {
  const active = reminders.filter((r) => r.status === 'active')
  const inactive = reminders.filter((r) => r.status !== 'active')
  active.sort(compareActive)
  inactive.sort(compareInactive)
  return [...active, ...inactive]
}

function inCurrentMonth(dateString, from = new Date()) {
  const d = parseLocalDate(dateString)
  if (!d) return false
  return d.getMonth() === from.getMonth() && d.getFullYear() === from.getFullYear()
}

export function getThisMonthCount(reminders, from = new Date()) {
  return reminders.filter(
    (r) => r.status === 'active' && inCurrentMonth(r.dueDate, from),
  ).length
}

export function getOverdueCount(reminders, from = new Date()) {
  return reminders.filter(
    (r) => r.status === 'active' && isOverdue(r.dueDate, from),
  ).length
}

export function getNextDeadline(reminders) {
  const active = reminders.filter((r) => r.status === 'active')
  if (active.length === 0) return null
  const sorted = [...active].sort(compareActive)
  return sorted[0] ?? null
}

/** Human label for planned in-app reminder lead time (days before due date). */
export function formatRemindBeforeLabel(remindBeforeDays) {
  const d = Number(remindBeforeDays)
  if (d === 0) return 'Same day'
  if (d === 1) return '1 day before'
  if (d === 3) return '3 days before'
  if (d === 7) return '7 days before'
  return d > 0 ? `${d} days before` : 'Same day'
}
