import { useState, useEffect } from 'react'
import Home from './pages/Home.jsx'
import AddReminderFlow from './components/AddReminderFlow.jsx'
import DeleteConfirmSheet from './components/DeleteConfirmSheet.jsx'
import { loadReminders, saveReminders } from './utils/storage.js'

export default function App() {
  const [reminders, setReminders] = useState(() => loadReminders())

  useEffect(() => {
    saveReminders(reminders)
  }, [reminders])

  const [flowMode, setFlowMode] = useState(null)
  const [editingReminder, setEditingReminder] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [addSessionKey, setAddSessionKey] = useState(0)

  function handleSaveReminder(payload) {
    setReminders((prev) => {
      const exists = prev.some((r) => r.id === payload.id)
      if (exists) {
        return prev.map((r) => (r.id === payload.id ? payload : r))
      }
      return [...prev, payload]
    })
    setFlowMode(null)
    setEditingReminder(null)
  }

  function handleUpdateReminder(id, partial) {
    const now = new Date().toISOString()
    setReminders((prev) =>
      prev.map((r) =>
        r.id === id ? { ...r, ...partial, updatedAt: now } : r,
      ),
    )
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return
    const id = deleteTarget.id
    setReminders((prev) => prev.filter((r) => r.id !== id))
    setDeleteTarget(null)
    setFlowMode(null)
    setEditingReminder(null)
  }

  return (
    <div className="app-root">
      <Home
        reminders={reminders}
        onAdd={() => {
          setEditingReminder(null)
          setAddSessionKey((k) => k + 1)
          setFlowMode('add')
        }}
        onEdit={(r) => {
          setEditingReminder(r)
          setFlowMode('edit')
        }}
        onDelete={setDeleteTarget}
        onUpdateReminder={handleUpdateReminder}
      />

      {flowMode ? (
        <AddReminderFlow
          key={
            flowMode === 'edit' && editingReminder
              ? `edit-${editingReminder.id}`
              : `add-${addSessionKey}`
          }
          mode={flowMode}
          initialReminder={editingReminder}
          onCancel={() => {
            setFlowMode(null)
            setEditingReminder(null)
          }}
          onSave={handleSaveReminder}
        />
      ) : null}

      <DeleteConfirmSheet
        reminder={deleteTarget}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
