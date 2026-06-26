import { Target, Calendar, Pencil, Trash2, TrendingUp } from 'lucide-react'
import ProgressBar from './ProgressBar'
import { formatCurrency, getProgress, getRemaining, getSuggestedMonthly, formatYearMonth } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'

export default function GoalCard({ goal, color, index, onEdit, onDelete, onAddTransaction }) {
  const { profile } = useAuth()
  const sym = profile?.currencySymbol || '₱'
  const progress = getProgress(goal.savedAmount || 0, goal.targetAmount)
  const remaining = getRemaining(goal.savedAmount || 0, goal.targetAmount)
  const suggested = getSuggestedMonthly(remaining, goal.targetDate)
  const isComplete = progress >= 100

  return (
    <div className={`card animate-slide-up border-0 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 relative overflow-hidden`}
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Top accent */}
      <div className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl" style={{ background: color.hex }} />

      {/* Completion badge */}
      {isComplete && (
        <div className="absolute top-4 right-4 bg-candy-mint text-white text-xs font-bold px-3 py-1 rounded-full font-display">
          🎉 Complete!
        </div>
      )}

      <div className="flex items-start justify-between mb-4 mt-1">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-sm"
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

        {!isComplete && (
          <div className="flex gap-1">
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
            <p className="text-sm font-bold text-gray-500">
              {formatCurrency(remaining, sym)} left
            </p>
          )}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-4">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs font-bold font-display" style={{ color: color.hex }}>{progress}%</span>
          {goal.targetDate && (
            <span className="text-xs text-gray-400 flex items-center gap-1">
              <Calendar size={11} />
              {new Date(goal.targetDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
            </span>
          )}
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

      {/* Add Savings button */}
      {!isComplete && (
        <button
          onClick={onAddTransaction}
          className="w-full py-2.5 rounded-2xl text-sm font-bold font-display transition-all duration-150 active:scale-95"
          style={{
            background: `${color.hex}22`,
            color: color.hex,
          }}
          onMouseEnter={e => e.currentTarget.style.background = `${color.hex}33`}
          onMouseLeave={e => e.currentTarget.style.background = `${color.hex}22`}
        >
          + Add Savings
        </button>
      )}
    </div>
  )
}
