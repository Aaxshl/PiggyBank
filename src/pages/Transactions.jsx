import { useState, useMemo } from 'react'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import { formatCurrency, getGoalColor } from '../utils/helpers'
import Modal from '../components/ui/Modal'
import TransactionForm from '../components/ui/TransactionForm'
import toast from 'react-hot-toast'
import { PlusCircle, Trash2, Pencil, Search } from 'lucide-react'
import { format } from 'date-fns'

export default function Transactions() {
  const { transactions, goals, logTransaction, removeTransaction, editTransaction, loading } = useData()
  const { profile } = useAuth()
  const sym = profile?.currencySymbol || '₱'

  const [modal, setModal] = useState(false)
  const [editingTx, setEditingTx] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [filter, setFilter] = useState({ goalId: '', search: '' })

  const getGoal = (id) => goals.find(g => g.id === id)
  const getGoalIdx = (id) => goals.findIndex(g => g.id === id)

  const filtered = useMemo(() => {
    return transactions.filter(tx => {
      if (filter.goalId && tx.goalId !== filter.goalId) return false
      if (filter.search) {
        const goal = getGoal(tx.goalId)
        const haystack = `${goal?.name || ''} ${tx.note || ''} ${tx.date}`.toLowerCase()
        if (!haystack.includes(filter.search.toLowerCase())) return false
      }
      return true
    })
  }, [transactions, filter, goals])

  const totalFiltered = filtered.reduce((s, t) => s + t.amount, 0)

  const openAdd = () => { setEditingTx(null); setModal(true) }
  const openEdit = (tx) => { setEditingTx(tx); setModal(true) }

  const handleSubmit = async (data) => {
    setSubmitting(true)
    try {
      if (editingTx?.id) {
        await editTransaction({ ...data, id: editingTx.id }, editingTx.amount)
        toast.success('Transaction updated ✅')
      } else {
        await logTransaction(data)
        toast.success('Savings logged! 💰')
      }
      setModal(false)
    } catch {
      toast.error('Something went wrong')
    }
    setSubmitting(false)
  }

  const handleDelete = async (tx) => {
    if (!confirm('Delete this transaction?')) return
    try {
      await removeTransaction(tx)
      toast.success('Deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-bounce-slow">🐷</div>
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-display text-gray-800">Transactions 💸</h1>
          <p className="text-gray-500 font-body mt-1">{transactions.length} entries</p>
        </div>
        <button onClick={openAdd} className="btn-primary flex items-center gap-2">
          <PlusCircle size={18} />
          Log Savings
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input-field pl-10"
            placeholder="Search transactions..."
            value={filter.search}
            onChange={e => setFilter(f => ({ ...f, search: e.target.value }))}
          />
        </div>
        <select
          className="input-field sm:w-52"
          value={filter.goalId}
          onChange={e => setFilter(f => ({ ...f, goalId: e.target.value }))}
        >
          <option value="">All Goals</option>
          {goals.map(g => (
            <option key={g.id} value={g.id}>{g.emoji} {g.name}</option>
          ))}
        </select>
      </div>

      {/* Summary Bar */}
      {filtered.length > 0 && (
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-2xl px-5 py-3 flex items-center justify-between">
          <span className="text-sm text-gray-500 font-body">
            Showing {filtered.length} transaction{filtered.length !== 1 ? 's' : ''}
          </span>
          <span className={`font-display font-bold text-lg ${totalFiltered >= 0 ? 'text-candy-pink' : 'text-red-500'}`}>
            {totalFiltered >= 0 ? '' : '−'}{formatCurrency(Math.abs(totalFiltered), sym)}
          </span>
        </div>
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card text-center py-20">
          <div className="text-5xl mb-3">📭</div>
          <p className="text-gray-500 font-body">
            {transactions.length === 0 ? "No transactions yet — log your first savings!" : "No results match your filters"}
          </p>
          {transactions.length === 0 && (
            <button onClick={openAdd} className="btn-primary mt-5">
              💰 Log First Savings
            </button>
          )}
        </div>
      ) : (
        <div className="card p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50">
                  <th className="text-left py-4 px-5 font-display text-gray-600 font-bold">Date</th>
                  <th className="text-left py-4 px-5 font-display text-gray-600 font-bold">Goal</th>
                  <th className="text-left py-4 px-5 font-display text-gray-600 font-bold">Note</th>
                  <th className="text-right py-4 px-5 font-display text-gray-600 font-bold">Amount</th>
                  <th className="py-4 px-5"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tx, i) => {
                  const goal = getGoal(tx.goalId)
                  const idx = getGoalIdx(tx.goalId)
                  const color = getGoalColor(idx >= 0 ? idx : 0)
                  return (
                    <tr
                      key={tx.id}
                      className="border-b border-gray-50 hover:bg-gray-50 transition-colors animate-slide-up"
                      style={{ animationDelay: `${i * 30}ms` }}
                    >
                      <td className="py-3.5 px-5">
                        <span className="text-gray-600 font-body">
                          {tx.date ? format(new Date(tx.date), 'MMM d, yyyy') : '—'}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        {goal ? (
                          <div className="flex items-center gap-2">
                            <span
                              className="w-2 h-2 rounded-full shrink-0"
                              style={{ background: color.hex }}
                            />
                            <span className="font-bold font-display text-gray-700">{goal.emoji} {goal.name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400">Deleted goal</span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <span className="text-gray-500 font-body text-xs">{tx.note || '—'}</span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {tx.amount < 0 ? (
                          <div className="flex flex-col items-end gap-0.5">
                            <span className="font-bold font-display text-red-500">
                              −{formatCurrency(Math.abs(tx.amount), sym)}
                            </span>
                            <span className="text-[10px] font-bold bg-red-100 text-red-500 px-1.5 py-0.5 rounded-full font-display">
                              Withdrawal
                            </span>
                          </div>
                        ) : (
                          <span className="font-bold font-display" style={{ color: color.hex }}>
                            +{formatCurrency(tx.amount, sym)}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex gap-1 justify-end">
                          <button
                            onClick={() => openEdit(tx)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            <Pencil size={13} />
                          </button>
                          <button
                            onClick={() => handleDelete(tx)}
                            className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        isOpen={modal}
        onClose={() => setModal(false)}
        title={editingTx ? '✏️ Edit Transaction' : '💰 Log Savings'}
      >
        <TransactionForm
          initial={editingTx}
          onSubmit={handleSubmit}
          onCancel={() => setModal(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  )
}
