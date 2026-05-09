import {
  getNextDeadline,
  getOverdueCount,
  getThisMonthCount,
  getCountdownLabel,
  formatDateDisplay,
} from '../utils/dateUtils.js'

export default function DashboardStats({ reminders }) {
  const next = getNextDeadline(reminders)
  const overdue = getOverdueCount(reminders)
  const month = getThisMonthCount(reminders)

  return (
    <section className="dashboard-stats dashboard-stats--compact" aria-label="Summary">
      <div className="dashboard-stats__grid">
        <div className="dashboard-stat dashboard-stat--hero">
          <p className="dashboard-stat__label">Next deadline</p>
          {next ? (
            <>
              <p className="dashboard-stat__title">{next.title}</p>
              <p className="dashboard-stat__meta">
                <span className="dashboard-stat__date">
                  {formatDateDisplay(next.dueDate)}
                </span>
                <span className="dashboard-stat__sep" aria-hidden>
                  ·
                </span>
                <span>{getCountdownLabel(next.dueDate, next.status)}</span>
              </p>
            </>
          ) : (
            <p className="dashboard-stat__empty">No active reminders</p>
          )}
        </div>
        <div className="dashboard-stat">
          <p className="dashboard-stat__label">Overdue</p>
          <p className="dashboard-stat__value">{overdue}</p>
        </div>
        <div className="dashboard-stat">
          <p className="dashboard-stat__label">Due this month</p>
          <p className="dashboard-stat__value">{month}</p>
        </div>
      </div>
    </section>
  )
}
