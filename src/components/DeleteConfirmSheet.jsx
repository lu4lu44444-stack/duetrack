import { Trash2, X } from 'lucide-react'

export default function DeleteConfirmSheet({ reminder, onCancel, onConfirm }) {
  if (!reminder) return null

  return (
    <div
      className="sheet-backdrop"
      role="presentation"
      onClick={onCancel}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onCancel()
      }}
    >
      <div
        className="sheet sheet--confirm"
        role="dialog"
        aria-modal="true"
        aria-labelledby="delete-sheet-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sheet__handle" aria-hidden />
        <h2 id="delete-sheet-title" className="sheet__title">
          Delete “{reminder.title}”?
        </h2>
        <p className="sheet__text">Can’t be undone.</p>
        <div className="sheet__actions">
          <button
            type="button"
            className="btn btn--secondary btn--lg"
            onClick={onCancel}
          >
            <X className="btn__icon" aria-hidden />
            Cancel
          </button>
          <button
            type="button"
            className="btn btn--danger btn--lg"
            onClick={onConfirm}
          >
            <Trash2 className="btn__icon" aria-hidden />
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}
