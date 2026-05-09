import { useState, useMemo, useRef } from 'react'
import { ArrowLeft, Save } from 'lucide-react'
import CategoryIcon from './CategoryIcon.jsx'
import { formatDateDisplay, parseLocalDate } from '../utils/dateUtils.js'
import { REMIND_BEFORE_OPTIONS } from '../utils/storage.js'

const REMIND_LABELS = {
  0: 'Same day',
  1: '1 day before',
  3: '3 days before',
  7: '7 days before',
}

const CURRENCY_OPTIONS = ['€', '$', '£', '¥', '₹', 'CHF', 'OTHER']

const CATEGORY_OPTIONS = [
  {
    id: 'warranty',
    label: 'Warranty',
    subtitle: 'Devices & repairs',
  },
  {
    id: 'subscription',
    label: 'Subscription',
    subtitle: 'Recurring renewals',
  },
  {
    id: 'contract',
    label: 'Contract',
    subtitle: 'Cancellation windows',
  },
  {
    id: 'return',
    label: 'Return deadline',
    subtitle: 'Send it back in time',
  },
  {
    id: 'trial',
    label: 'Free trial',
    subtitle: 'Trials ending soon',
  },
  {
    id: 'insurance',
    label: 'Insurance / membership',
    subtitle: 'Coverage & clubs',
  },
  {
    id: 'other',
    label: 'Other',
    subtitle: 'Anything else',
  },
]

function emptyForm() {
  return {
    category: '',
    title: '',
    provider: '',
    dueDate: '',
    amount: '',
    currency: '€',
    customCurrency: '',
    note: '',
    status: 'active',
    important: false,
    remindBeforeDays: 1,
  }
}

function getInitialForm(mode, initialReminder) {
  if (mode === 'edit' && initialReminder) {
    const rd = Number(initialReminder.remindBeforeDays)
    const rawCurrency =
      typeof initialReminder.currency === 'string'
        ? initialReminder.currency.trim()
        : ''
    const useCustomCurrency =
      rawCurrency && !CURRENCY_OPTIONS.includes(rawCurrency)
    return {
      category: initialReminder.category,
      title: initialReminder.title,
      provider: initialReminder.provider ?? '',
      dueDate: initialReminder.dueDate ?? '',
      amount: initialReminder.amount ?? '',
      currency: useCustomCurrency ? 'OTHER' : rawCurrency || '€',
      customCurrency: useCustomCurrency ? rawCurrency : '',
      note: initialReminder.note ?? '',
      status: initialReminder.status ?? 'active',
      important: Boolean(initialReminder.important),
      remindBeforeDays: REMIND_BEFORE_OPTIONS.includes(rd) ? rd : 1,
    }
  }
  return emptyForm()
}

export default function AddReminderFlow({
  mode,
  initialReminder,
  onCancel,
  onSave,
}) {
  const [step, setStep] = useState(1)
  const [form, setForm] = useState(() => getInitialForm(mode, initialReminder))
  const [errors, setErrors] = useState({})
  const dateInputRef = useRef(null)

  const stepTitle = useMemo(() => {
    if (step === 1) return 'Type'
    if (step === 2) return 'Basics'
    if (step === 3) return 'Due date'
    return 'Details'
  }, [step])

  const canSave = useMemo(
    () =>
      Boolean(
        form.category &&
          form.title.trim() &&
          form.dueDate &&
          parseLocalDate(form.dueDate),
      ),
    [form.category, form.title, form.dueDate],
  )

  function setField(key, value) {
    setForm((f) => ({ ...f, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  function sanitizeAmount(value) {
    const normalized = value.replace(',', '.')
    return normalized
      .replace(/[^0-9.]/g, '')
      .replace(/(\..*?)\..*/g, '$1')
  }

  function validateStep(n) {
    const next = {}
    if (n === 1 && !form.category) {
      next.category = 'Choose a category.'
    }
    if (n === 2) {
      if (!form.title.trim()) next.title = 'Title is required.'
    }
    if (n === 3) {
      if (!form.dueDate || !parseLocalDate(form.dueDate)) {
        next.dueDate = 'Choose a valid due date.'
      }
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function handleContinue() {
    if (!validateStep(step)) return
    setStep((s) => Math.min(4, s + 1))
  }

  function handleBack() {
    setErrors({})
    if (step === 1) onCancel()
    else setStep((s) => s - 1)
  }

  function handleSave() {
    const next = {}
    if (!form.category) next.category = 'Category is required.'
    if (!form.title.trim()) next.title = 'Title is required.'
    if (!form.dueDate || !parseLocalDate(form.dueDate)) {
      next.dueDate = 'Choose a valid due date.'
    }
    setErrors(next)
    if (Object.keys(next).length > 0) {
      if (!form.category) setStep(1)
      else if (!form.title.trim()) setStep(2)
      else if (!form.dueDate) setStep(3)
      return
    }
    const now = new Date().toISOString()
    const rd = REMIND_BEFORE_OPTIONS.includes(Number(form.remindBeforeDays))
      ? Number(form.remindBeforeDays)
      : 1
    const amount = sanitizeAmount(String(form.amount).trim())
    const currency =
      form.currency === 'OTHER'
        ? form.customCurrency.trim().slice(0, 8)
        : form.currency
    if (mode === 'edit' && initialReminder) {
      onSave({
        ...initialReminder,
        title: form.title.trim(),
        category: form.category,
        dueDate: form.dueDate,
        amount,
        currency: currency || '€',
        provider: form.provider.trim(),
        note: form.note.trim(),
        status: form.status,
        important: form.important,
        remindBeforeDays: rd,
        updatedAt: now,
      })
    } else {
      onSave({
        id: crypto.randomUUID(),
        title: form.title.trim(),
        category: form.category,
        dueDate: form.dueDate,
        amount,
        currency: currency || '€',
        provider: form.provider.trim(),
        note: form.note.trim(),
        status: form.status,
        important: form.important,
        remindBeforeDays: rd,
        createdAt: now,
        updatedAt: now,
      })
    }
  }

  return (
    <div
      className="flow-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="flow-title"
    >
      <div className="flow">
        <header className="flow__header">
          <button
            type="button"
            className="flow__back"
            onClick={handleBack}
            aria-label={step === 1 ? 'Close' : 'Back'}
          >
            <ArrowLeft className="flow__back-icon" aria-hidden />
          </button>
          <div className="flow__headline">
            <h1 id="flow-title" className="flow__title">
              {mode === 'edit' ? 'Edit reminder' : 'New reminder'}
            </h1>
            <p className="flow__step-label">{stepTitle}</p>
          </div>
          <span className="flow__spacer" aria-hidden />
        </header>

        <div className="flow__progress" aria-hidden>
          {[1, 2, 3, 4].map((n) => (
            <span
              key={n}
              className={`flow__dot ${n <= step ? 'flow__dot--on' : ''}`}
            />
          ))}
        </div>

        <div className="flow__body">
          {step === 1 ? (
            <div className="flow-step">
              <p className="flow-hint">What kind of deadline?</p>
              <div className="category-grid">
                {CATEGORY_OPTIONS.map((c) => {
                  const selected = form.category === c.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={`category-tile ${selected ? 'category-tile--selected' : ''}`}
                      onClick={() => setField('category', c.id)}
                    >
                      <CategoryIcon
                        category={c.id}
                        className="category-tile__icon"
                      />
                      <span className="category-tile__label">{c.label}</span>
                      <span className="category-tile__sub">{c.subtitle}</span>
                    </button>
                  )
                })}
              </div>
              {errors.category ? (
                <p className="field-error" role="alert">
                  {errors.category}
                </p>
              ) : null}
            </div>
          ) : null}

          {step === 2 ? (
            <div className="flow-step">
              <label className="field">
                <span className="field__label">Title</span>
                <input
                  className="input"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  placeholder="e.g. Netflix subscription"
                  autoComplete="off"
                  enterKeyHint="next"
                  required
                />
                {errors.title ? (
                  <span className="field-error" role="alert">
                    {errors.title}
                  </span>
                ) : null}
              </label>
              <label className="field">
                <span className="field__label">Provider (optional)</span>
                <input
                  className="input"
                  value={form.provider}
                  onChange={(e) => setField('provider', e.target.value)}
                  placeholder="e.g. Netflix"
                  autoComplete="off"
                  enterKeyHint="next"
                />
              </label>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="flow-step">
              <div className="date-card">
                <p className="date-card__label" id="due-date-label">
                  Due date
                </p>
                <p className="date-card__value" aria-labelledby="due-date-label">
                  {form.dueDate && parseLocalDate(form.dueDate)
                    ? formatDateDisplay(form.dueDate)
                    : 'Choose date'}
                </p>
                <input
                  ref={dateInputRef}
                  id="flow-due-date"
                  type="date"
                  className="sr-only"
                  value={form.dueDate}
                  onChange={(e) => setField('dueDate', e.target.value)}
                  aria-labelledby="due-date-label"
                />
                <button
                  type="button"
                  className="btn btn--secondary btn--block date-card__choose"
                  onClick={() => {
                    const el = dateInputRef.current
                    if (!el) return
                    if (typeof el.showPicker === 'function') {
                      el.showPicker()
                    } else {
                      el.click()
                    }
                  }}
                >
                  Choose due date
                </button>
                {errors.dueDate ? (
                  <p className="field-error" role="alert">
                    {errors.dueDate}
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {step === 4 ? (
            <div className="flow-step flow-step--details">
              <fieldset className="field field--fieldset">
                <legend className="field__label">Remind me</legend>
                <p className="field__hint">
                  Lead time for future alerts (no push yet).
                </p>
                <div className="remind-row" role="group" aria-label="Remind me">
                  {REMIND_BEFORE_OPTIONS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      className={`remind-chip ${form.remindBeforeDays === d ? 'remind-chip--on' : ''}`}
                      onClick={() => setField('remindBeforeDays', d)}
                    >
                      {REMIND_LABELS[d]}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="field">
                <span className="field__label">Amount (optional)</span>
                <div className="amount-row">
                  <input
                    className="input amount-row__amount"
                    value={form.amount}
                    onChange={(e) => setField('amount', sanitizeAmount(e.target.value))}
                    placeholder="12.99"
                    inputMode="decimal"
                    enterKeyHint="next"
                  />
                  <select
                    className="input amount-row__currency"
                    value={form.currency}
                    onChange={(e) => setField('currency', e.target.value)}
                    aria-label="Currency"
                  >
                    <option value="€">€</option>
                    <option value="$">$</option>
                    <option value="£">£</option>
                    <option value="¥">¥</option>
                    <option value="₹">₹</option>
                    <option value="CHF">CHF</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
                {form.currency === 'OTHER' ? (
                  <input
                    className="input amount-row__custom"
                    value={form.customCurrency}
                    onChange={(e) => setField('customCurrency', e.target.value)}
                    placeholder="Currency code"
                    maxLength={8}
                    enterKeyHint="next"
                    aria-label="Custom currency"
                  />
                ) : null}
              </label>
              <label className="field">
                <span className="field__label">Note (optional)</span>
                <textarea
                  className="input input--textarea"
                  value={form.note}
                  onChange={(e) => setField('note', e.target.value)}
                  placeholder="Anything to remember…"
                  rows={3}
                  enterKeyHint="done"
                />
              </label>
              <fieldset className="field field--fieldset">
                <legend className="field__label">Status</legend>
                <div className="segmented">
                  {['active', 'cancelled', 'done'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`segmented__btn ${form.status === s ? 'segmented__btn--on' : ''}`}
                      onClick={() => setField('status', s)}
                    >
                      {s === 'active'
                        ? 'Active'
                        : s === 'cancelled'
                          ? 'Cancelled'
                          : 'Done'}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="toggle">
                <input
                  type="checkbox"
                  className="toggle__input"
                  checked={form.important}
                  onChange={(e) => setField('important', e.target.checked)}
                />
                <span className="toggle__ui" aria-hidden />
                <span className="toggle__text">Important</span>
              </label>
            </div>
          ) : null}
        </div>

        <footer className="flow__footer">
          {step < 4 ? (
            <button
              type="button"
              className="btn btn--primary btn--lg btn--block"
              onClick={handleContinue}
              disabled={
                (step === 1 && !form.category) ||
                (step === 2 && !form.title.trim()) ||
                (step === 3 && (!form.dueDate || !parseLocalDate(form.dueDate)))
              }
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--primary btn--lg btn--block"
              onClick={handleSave}
              disabled={!canSave}
            >
              <Save className="btn__icon" aria-hidden />
              Save
            </button>
          )}
        </footer>
      </div>
    </div>
  )
}
