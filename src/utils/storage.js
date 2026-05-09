export const STORAGE_KEY = 'duetrack_reminders'

/** Set to false to disable seeding demo reminders on first load */
export const SEED_DEMO_REMINDERS = true

/** Allowed lead times (days) for future notifications UI */
export const REMIND_BEFORE_OPTIONS = [0, 1, 3, 7]

function normalizeReminder(raw) {
  if (!raw || typeof raw !== 'object') return null
  const n = Number(raw.remindBeforeDays)
  const remindBeforeDays = REMIND_BEFORE_OPTIONS.includes(n) ? n : 1
  const currency = typeof raw.currency === 'string' ? raw.currency : ''
  return { ...raw, remindBeforeDays, currency: currency || '€' }
}

function pad2(n) {
  return String(n).padStart(2, '0')
}

function toYyyyMmDd(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

function offsetDate(base, days) {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate())
  d.setDate(d.getDate() + days)
  return d
}

function buildDemoReminders(now = new Date()) {
  const t = startOfDay(now)
  const iso = (offset) => toYyyyMmDd(offsetDate(t, offset))

  const created = new Date().toISOString()

  return [
    {
      id: crypto.randomUUID(),
      title: 'MacBook Pro warranty',
      category: 'warranty',
      dueDate: iso(-12),
      amount: '',
      currency: '€',
      provider: 'Apple',
      note: 'Check AppleCare+ renewal before expiry.',
      status: 'active',
      important: true,
      remindBeforeDays: 1,
      createdAt: created,
      updatedAt: created,
    },
    {
      id: crypto.randomUUID(),
      title: 'Spotify Premium',
      category: 'subscription',
      dueDate: iso(6),
      amount: '$10.99',
      currency: '$',
      provider: 'Spotify',
      note: 'Annual plan renewal',
      status: 'active',
      important: false,
      remindBeforeDays: 3,
      createdAt: created,
      updatedAt: created,
    },
    {
      id: crypto.randomUUID(),
      title: 'Amazon return window',
      category: 'return',
      dueDate: iso(1),
      amount: '$84.50',
      currency: '$',
      provider: 'Amazon',
      note: 'Headphones — ship before cutoff.',
      status: 'active',
      important: true,
      remindBeforeDays: 1,
      createdAt: created,
      updatedAt: created,
    },
    {
      id: crypto.randomUUID(),
      title: 'Adobe trial',
      category: 'trial',
      dueDate: iso(3),
      amount: '',
      currency: '€',
      provider: 'Adobe',
      note: 'Creative Cloud — cancel if not keeping.',
      status: 'active',
      important: false,
      remindBeforeDays: 7,
      createdAt: created,
      updatedAt: created,
    },
    {
      id: crypto.randomUUID(),
      title: 'Gym membership',
      category: 'insurance',
      dueDate: iso(28),
      amount: '$49',
      currency: '$',
      provider: 'City Gym',
      note: 'Review annual contract terms.',
      status: 'active',
      important: false,
      remindBeforeDays: 1,
      createdAt: created,
      updatedAt: created,
    },
  ]
}

function startOfDay(d) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate())
}

export function loadReminders() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      if (SEED_DEMO_REMINDERS) {
        const seeded = buildDemoReminders()
        saveReminders(seeded)
        return seeded
      }
      return []
    }
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeReminder).filter(Boolean)
  } catch {
    return []
  }
}

export function saveReminders(reminders) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(reminders))
  } catch {
    /* ignore quota / private mode */
  }
}
