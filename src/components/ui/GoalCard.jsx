import { useRef, useEffect, useState } from 'react'
import { Target, Calendar, Pencil, Trash2, TrendingUp, GripVertical } from 'lucide-react'
import ProgressBar from './ProgressBar'
import Confetti from './Confetti'
import {
  formatCurrency, getProgress, getRemaining,
  getSuggestedMonthly, getUrgencyStatus,
} from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'

export default function GoalCard({
  goal,
  color,
  index,
  recentActual,
  onEdit,
  onDelete,
  onAddTransaction,
  // Drag-and-drop props
  draggable,
  onDragStart,
  onDragEnter,
  onDragEnd,
  isDragOver,
}) {
  const { profile } = useAuth()
  const sym = profile?.currencySymbol || '₱'
  const progress = getProgress(goal.savedAmount || 0, goal.targetAmount)
  const remaining = getRemaining(goal.savedAmount || 0, goal.targetAmount)
  const suggested = getSuggestedMonthly(remaining, goal.targetDate)
  const isComplete = progress >= 100

  // ── Confetti: fire once when goal transitions to complete ──────────────────
  const wasCompleteRef = useRef(isComplete)
  const [showConfetti, setShowConfetti] = useState(false)

  useEffect(() => {
    if (isComplete && !wasCompleteRef.current) {
      setShowConfetti(true)
      setTimeout(() => setShowConfetti(false), 1800)
    }
    wasCompleteRef.current = isComplete
  }, [isComplete])

  // ── Urgency ────────────────────────────────────────────────────────────────
  const urgency = getUrgencyStatus(goal, recentActual ?? 0)

  return (
    <div
      className={`card animate-slide-up border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden ${
        isDragOver ? 'ring-2 ring-candy-pink ring-offset-2 scale-[1.02]' : ''
      }`}
      style={{ animationDelay: `${index * 60}ms` }}
      onDragOver={e => { e.preventDefault(); onDragEnter?.() }}
      onDrop={onDragEnd}
    >
      {/* Confetti burst */}
      <Confetti active={showConfetti} />

      {/* Top color accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl" style={{ background: color.hex }} />

      {/* Completion badge */}
      {isComplete && (
        <div className="absolute top-4 right-4 bg-candy-mint text-white text-xs font-bold px-3 py-1 rounded-full font-display animate-slide-up">
          🎉 Complete!
        </div>
      )}

      {/* Header row: drag handle + emoji/name + action buttons */}
      <div className="flex items-start justify-between mb-4 mt-1">
        <div className="flex items-center gap-2">
          {/* Drag handle */}
          <div
            draggable={draggable}
            onDragStart={onDragStart}
            className="cursor-grab active:cursor-grabbing p-1 rounded-lg hover:bg-gray-100 text-gray-300 hover:text-gray-400 transition-colors shrink-0 touch-none mt-1"
            title="Drag to reorder"
          >
            <GripVertical size={16} />
          </div>

          <div className="flex items-center gap-2">
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm shrink-0"
              style={{ background: `${color.hex}22` }}
            >
              {goal.emoji || '🎯'}
            </div>
            <div>
              <h3 className="font-display font-bold text-gray-800 text-lg leading-tight">{goal.name}</h3>
              {goal.description && (
                <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{goal.description}</p>
              )}
            </div>
          </div>
        </div>

        {!isComplete && (
          <div className="flex gap-1 shrink-0">
            <button
              onClick={onEdit}
              className="p-2 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <Pencil size={15} />
            </button>
            <button
              onClick={onDelete}
              className="p-2 rounded-xl hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
            >
              <Trash2 size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Amounts */}
      <div className="flex items-end justify-between mb-3">
        <div>
          <p className="text-xs text-gray-400 font-body">Saved</p>
          <p className="text-2xl font-display font-bold" style={{ color: color.hex }}>
            {formatCurrency(goal.savedAmount || 0, sym)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-400">of {formatCurrency(goal.targetAmount, sym)}</p>
          {!isComplete && (
            <p className="text-sm font-bold text-gray-500">{formatCurrency(remaining, sym)} left</p>
          )}
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-3">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-bold font-display" style={{ color: color.hex }}>{progress}%</span>
          <div className="flex items-center gap-2">
            {/* Urgency badge */}
            {urgency.level !== 'none' && urgency.level !== 'ok' && (
              <span
                className="text-xs font-bold font-display px-2 py-0.5 rounded-full"
                style={{ background: `${urgency.color}18`, color: urgency.color }}
              >
                {urgency.emoji} {urgency.label}
              </span>
            )}
            {goal.targetDate && (
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Calendar size={11} />
                {new Date(goal.targetDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
              </span>
            )}
          </div>
        </div>
        <ProgressBar percent={progress} color={color.hex} />
      </div>

      {/* Suggested monthly */}
      {suggested && !isComplete && (
        <div className="flex items-center gap-2 p-3 rounded-2xl mb-4" style={{ background: `${color.hex}11` }}>
          <TrendingUp size={14} style={{ color: color.hex }} />
          <span className="text-xs font-body text-gray-600">
            Save <span className="font-bold" style={{ color: color.hex }}>{formatCurrency(suggested, sym)}/mo</span> to reach goal
          </span>
        </div>
      )}

      {/* Add Savings / Withdrawal buttons */}
      {!isComplete && (
        <button
          onClick={onAddTransaction}
          className="w-full py-2.5 rounded-2xl text-sm font-bold font-display transition-all duration-150 active:scale-95"
          style={{ background: `${color.hex}22`, color: color.hex }}
          onMouseEnter={e => e.currentTarget.style.background = `${color.hex}33`}
          onMouseLeave={e => e.currentTarget.style.background = `${color.hex}22`}
        >
          + Add Savings
        </button>
      )}
    </div>
  )
}
