import { useState, useEffect } from 'react'
import { useData } from '../../context/DataContext'
import { format } from 'date-fns'
import { ArrowDownCircle, ArrowUpCircle } from 'lucide-react'

const today = format(new Date(), 'yyyy-MM-dd')

export default function TransactionForm({ initial, defaultGoalId, onSubmit, onCancel, loading }) {
  const { goals } = useData()
  const [form, setForm] = useState({
    goalId: defaultGoalId || '',
    amount: '',
    date: today,
    note: '',
    type: 'deposit', // 'deposit' | 'withdrawal'
  })

  useEffect(() => {
    if (initial) {
      setForm({
        ...form,
        ...initial,
        amount: String(Math.abs(initial.amount)),
        type: initial.amount < 0 ? 'withdrawal' : 'deposit',
      })
    } else {
      setForm(f => ({
        ...f,
        goalId: defaultGoalId || goals[0]?.id || '',
        amount: '',
        date: today,
        note: '',
        type: 'deposit',
      }))
    }
  }, [initial, defaultGoalId, goals])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    const rawAmount = parseFloat(form.amount)
    const finalAmount = form.type === 'withdrawal' ? -Math.abs(rawAmount) : Math.abs(rawAmount)
    onSubmit({ ...form, amount: finalAmount })
  }

  // For withdrawals, allow all goals (not just active) so user can withdraw from completed ones too
  const selectableGoals = form.type === 'withdrawal'
    ? goals
    : goals.filter(g => (g.savedAmount || 0) < g.targetAmount)

  const isWithdrawal = form.type === 'withdrawal'

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Deposit / Withdrawal Toggle */}
      <div className="flex rounded-2xl overflow-hidden border-2 border-gray-200">
        <button
          type="button"
          onClick={() => set('type', 'deposit')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 font-bold font-display text-sm transition-all duration-150 ${
            !isWithdrawal
              ? 'bg-emerald-500 text-white'
              : 'bg-white text-gray-400 hover:bg-gray-50'
          }`}
        >
          <ArrowDownCircle size={16} />
          Deposit
        </button>
        <button
          type="button"
          onClick={() => set('type', 'withdrawal')}
          className={`flex-1 flex items-center justify-center gap-2 py-2.5 font-bold font-display text-sm transition-all duration-150 ${
            isWithdrawal
              ? 'bg-red-500 text-white'
              : 'bg-white text-gray-400 hover:bg-gray-50'
          }`}
        >
          <ArrowUpCircle size={16} />
          Withdrawal
        </button>
      </div>

      {isWithdrawal && (
        <div className="bg-red-50 border border-red-100 rounded-2xl px-4 py-3 text-xs text-red-600 font-body">
          ⚠️ A withdrawal will reduce the saved amount on this goal.
        </div>
      )}

      {/* Goal */}
      <div>
        <label className="label">Goal *</label>
        <select
          className="input-field"
          value={form.goalId}
          onChange={e => set('goalId', e.target.value)}
          required
        >
          <option value="">Select a goal</option>
          {selectableGoals.map(g => (
            <option key={g.id} value={g.id}>{g.emoji} {g.name}</option>
          ))}
        </select>
      </div>

      {/* Amount */}
      <div>
        <label className="label">Amount *</label>
        <div className="relative">
          <input
            className={`input-field ${isWithdrawal ? 'border-red-200 focus:border-red-400' : 'focus:border-emerald-400'}`}
            type="number"
            min="0.01"
            step="0.01"
            placeholder="0.00"
            value={form.amount}
            onChange={e => set('amount', e.target.value)}
            required
          />
        </div>
      </div>

      {/* Date */}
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

      {/* Note */}
      <div>
        <label className="label">Note (optional)</label>
        <input
          className="input-field"
          placeholder={isWithdrawal ? 'e.g. Emergency expense' : 'e.g. Monthly deposit'}
          value={form.note}
          onChange={e => set('note', e.target.value)}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className={`flex-1 font-bold py-2.5 px-5 rounded-2xl shadow-md transition-all duration-150 active:scale-95 font-display text-white ${
            isWithdrawal
              ? 'bg-red-500 hover:bg-red-600'
              : 'bg-emerald-500 hover:bg-emerald-600'
          }`}
        >
          {loading
            ? 'Saving...'
            : initial?.id
              ? '✏️ Update'
              : isWithdrawal
                ? '↑ Log Withdrawal'
                : '↓ Log Deposit'}
        </button>
      </div>
    </form>
  )
}
