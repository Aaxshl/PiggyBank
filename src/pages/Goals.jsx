import { useState, useRef } from 'react'
import { useData } from '../context/DataContext'
import { getGoalColor } from '../utils/helpers'
import { format, subMonths } from 'date-fns'
import GoalCard from '../components/ui/GoalCard'
import GoalForm from '../components/ui/GoalForm'
import TransactionForm from '../components/ui/TransactionForm'
import Modal from '../components/ui/Modal'
import toast from 'react-hot-toast'
import { PlusCircle } from 'lucide-react'

export default function Goals() {
  const { goals, createGoal, editGoal, removeGoal, logTransaction, reorderGoals, getMonthlyActual, loading } = useData()
  const [goalModal, setGoalModal] = useState(false)
  const [txModal, setTxModal] = useState(false)
  const [editingGoal, setEditingGoal] = useState(null)
  const [txGoalId, setTxGoalId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // ── Drag-and-drop state ────────────────────────────────────────────────────
  const dragIndexRef = useRef(null)
  const [dragOverIndex, setDragOverIndex] = useState(null)

  const openCreate = () => { setEditingGoal(null); setGoalModal(true) }
  const openEdit = (goal) => { setEditingGoal(goal); setGoalModal(true) }
  const openTx = (goalId) => { setTxGoalId(goalId); setTxModal(true) }

  const handleGoalSubmit = async (data) => {
    setSubmitting(true)
    try {
      if (editingGoal?.id) {
        await editGoal(editingGoal.id, data)
        toast.success('Goal updated! ✅')
      } else {
        await createGoal(data)
        toast.success('Goal created! 🎯')
      }
      setGoalModal(false)
    } catch (e) {
      toast.error('Something went wrong')
    }
    setSubmitting(false)
  }

  const handleDelete = async (goal) => {
    if (!confirm(`Delete "${goal.name}"? This will also remove all related transactions.`)) return
    try {
      await removeGoal(goal.id)
      toast.success('Goal deleted')
    } catch {
      toast.error('Failed to delete goal')
    }
  }

  const handleTxSubmit = async (data) => {
    setSubmitting(true)
    try {
      await logTransaction(data)
      const isWithdrawal = data.amount < 0
      toast.success(isWithdrawal ? 'Withdrawal logged 📤' : 'Savings logged! 💰')
      setTxModal(false)
    } catch {
      toast.error('Failed to log transaction')
    }
    setSubmitting(false)
  }

  // ── Drag handlers ──────────────────────────────────────────────────────────
  const handleDragStart = (index) => {
    dragIndexRef.current = index
  }

  const handleDragEnter = (index) => {
    setDragOverIndex(index)
  }

  const handleDrop = async (dropIndex) => {
    const fromIndex = dragIndexRef.current
    if (fromIndex === null || fromIndex === dropIndex) {
      dragIndexRef.current = null
      setDragOverIndex(null)
      return
    }

    const reordered = [...goals]
    const [moved] = reordered.splice(fromIndex, 1)
    reordered.splice(dropIndex, 0, moved)

    dragIndexRef.current = null
    setDragOverIndex(null)

    try {
      await reorderGoals(reordered.map(g => g.id))
    } catch {
      toast.error('Failed to save order')
    }
  }

  const handleDragEnd = () => {
    dragIndexRef.current = null
    setDragOverIndex(null)
  }

  // ── Recent monthly actual (last month) for urgency indicator ───────────────
  const lastMonth = format(subMonths(new Date(), 1), 'yyyy-MM')

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-bounce-slow">🐷</div>
    </div>
  )

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display text-gray-800">My Goals 🎯</h1>
          <p className="text-gray-500 font-body mt-1">{goals.length} goal{goals.length !== 1 ? 's' : ''} total</p>
        </div>
        <button onClick={openCreate} className="btn-primary flex items-center gap-2">
          <PlusCircle size={18} />
          New Goal
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="card text-center py-20">
          <div className="text-7xl mb-4">🌱</div>
          <h2 className="text-2xl font-display text-gray-700 mb-2">No goals yet!</h2>
          <p className="text-gray-400 font-body mb-6">Create your first savings goal to get started</p>
          <button onClick={openCreate} className="btn-primary">
            🎯 Create First Goal
          </button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          onDragLeave={() => setDragOverIndex(null)}
        >
          {goals.map((goal, i) => (
            <GoalCard
              key={goal.id}
              goal={goal}
              color={getGoalColor(i)}
              index={i}
              recentActual={getMonthlyActual(goal.id, lastMonth)}
              onEdit={() => openEdit(goal)}
              onDelete={() => handleDelete(goal)}
              onAddTransaction={() => openTx(goal.id)}
              // Drag-and-drop
              draggable
              isDragOver={dragOverIndex === i}
              onDragStart={() => handleDragStart(i)}
              onDragEnter={() => handleDragEnter(i)}
              onDragEnd={() => handleDrop(i)}
            />
          ))}

          {/* Add new card */}
          <button
            onClick={openCreate}
            className="rounded-3xl border-2 border-dashed border-gray-200 hover:border-candy-pink p-6 flex flex-col items-center justify-center gap-3 text-gray-400 hover:text-candy-pink transition-all duration-200 min-h-[200px] hover:bg-pink-50 group"
          >
            <div className="text-4xl group-hover:scale-110 transition-transform">➕</div>
            <span className="font-bold font-display text-sm">Add New Goal</span>
          </button>
        </div>
      )}

      {/* Drag hint */}
      {goals.length > 1 && (
        <p className="text-center text-xs text-gray-400 mt-4 font-body">
          ☰ Drag the grip handle to reorder your goals
        </p>
      )}

      {/* Goal Modal */}
      <Modal
        isOpen={goalModal}
        onClose={() => setGoalModal(false)}
        title={editingGoal ? '✏️ Edit Goal' : '🎯 New Goal'}
      >
        <GoalForm
          initial={editingGoal}
          onSubmit={handleGoalSubmit}
          onCancel={() => setGoalModal(false)}
          loading={submitting}
        />
      </Modal>

      {/* Transaction Modal */}
      <Modal
        isOpen={txModal}
        onClose={() => setTxModal(false)}
        title="💰 Log Transaction"
      >
        <TransactionForm
          defaultGoalId={txGoalId}
          onSubmit={handleTxSubmit}
          onCancel={() => setTxModal(false)}
          loading={submitting}
        />
      </Modal>
    </div>
  )
}
