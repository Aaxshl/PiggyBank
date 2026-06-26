import { useState, useEffect } from 'react'
import { useData } from '../../context/DataContext'
import { format } from 'date-fns'

const today = format(new Date(), 'yyyy-MM-dd')

export default function TransactionForm({ initial, defaultGoalId, onSubmit, onCancel, loading }) {
  const { goals } = useData()
  const [form, setForm] = useState({
    goalId: defaultGoalId || '',
    amount: '',
    date: today,
    note: '',
  })

  useEffect(() => {
    if (initial) setForm({ ...form, ...initial, amount: String(initial.amount) })
    else setForm(f => ({ ...f, goalId: defaultGoalId || goals[0]?.id || '', amount: '', date: today, note: '' }))
  }, [initial, defaultGoalId, goals])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({ ...form, amount: parseFloat(form.amount) })
  }

  const activeGoals = goals.filter(g => (g.savedAmount || 0) < g.targetAmount)

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Goal *</label>
        <select
          className="input-field"
          value={form.goalId}
          onChange={e => set('goalId', e.target.value)}
          required
        >
          <option value="">Select a goal</option>
          {activeGoals.map(g => (
            <option key={g.id} value={g.id}>{g.emoji} {g.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="label">Amount *</label>
        <input
          className="input-field"
          type="number"
          min="0.01"
          step="0.01"
          placeholder="0.00"
          value={form.amount}
          onChange={e => set('amount', e.target.value)}
          required
        />
      </div>

      <div>
        <label className="label">Date *</label>
        <input
          className="input-field"
          type="date"
          value={form.date}
          onChange={e => set('date', e.target.value)}
          max={today}
          required
        />
      </div>

      <div>
        <label className="label">Note (optional)</label>
        <input
          className="input-field"
          placeholder="e.g. Monthly deposit"
          value={form.note}
          onChange={e => set('note', e.target.value)}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn-primary flex-1">
          {loading ? 'Saving...' : initial?.id ? '✏️ Update' : '💰 Log Savings'}
        </button>
      </div>
    </form>
  )
}
