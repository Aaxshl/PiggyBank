import { useState, useMemo } from 'react'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import {
  formatCurrency, getGoalColor, getCurrentYearMonth,
  formatYearMonth, generateMonthRange,
} from '../utils/helpers'
import { PlannedVsActualChart } from '../components/charts/Charts'
import toast from 'react-hot-toast'
import { Check, Pencil, X, ChevronDown } from 'lucide-react'
import { format, subMonths, addMonths } from 'date-fns'

export default function MonthlyPlanner() {
  const { goals, transactions, monthlyPlans, savePlan, getMonthlyActual, loading } = useData()
  const { profile } = useAuth()
  const sym = profile?.currencySymbol || '₱'

  const [selectedGoalId, setSelectedGoalId] = useState(goals[0]?.id || null)
  const [editingCell, setEditingCell] = useState(null)
  const [editValue, setEditValue] = useState('')
  const [viewOffset, setViewOffset] = useState(0)
  const [goalsExpanded, setGoalsExpanded] = useState(false)
  const [totalsExpanded, setTotalsExpanded] = useState(false)

  const months = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = addMonths(subMonths(new Date(), 2 - viewOffset), i)
      return format(d, 'yyyy-MM')
    })
  }, [viewOffset])

  const selectedGoal = goals.find(g => g.id === selectedGoalId)
  const goalIndex = goals.findIndex(g => g.id === selectedGoalId)
  const color = getGoalColor(goalIndex >= 0 ? goalIndex : 0)

  const getPlanAmount = (goalId, ym) =>
    monthlyPlans.find(p => p.goalId === goalId && p.yearMonth === ym)?.plannedAmount || 0

  const startEdit = (ym, currentVal) => {
    setEditingCell(ym)
    setEditValue(String(currentVal || ''))
  }

  const saveEdit = async (ym) => {
    const amount = parseFloat(editValue) || 0
    try {
      await savePlan({ goalId: selectedGoalId, yearMonth: ym, plannedAmount: amount })
      toast.success('Plan saved! ✅')
    } catch {
      toast.error('Failed to save plan')
    }
    setEditingCell(null)
  }

  const chartData = useMemo(() => {
    if (!selectedGoalId) return []
    return months.map(ym => ({
      month: format(new Date(`${ym}-01`), 'MMM yy'),
      planned: getPlanAmount(selectedGoalId, ym),
      actual: getMonthlyActual(selectedGoalId, ym),
    }))
  }, [selectedGoalId, months, monthlyPlans, transactions])

  const monthTotals = useMemo(() => {
    return months.map(ym => ({
      ym,
      totalPlanned: goals.reduce((s, g) => s + getPlanAmount(g.id, ym), 0),
      totalActual: goals.reduce((s, g) => s + getMonthlyActual(g.id, ym), 0),
    }))
  }, [months, goals, monthlyPlans, transactions])

  const currentYM = getCurrentYearMonth()
  const allGoalsSummary = goals.map((g, i) => ({
    goal: g,
    color: getGoalColor(i),
    planned: getPlanAmount(g.id, currentYM),
    actual: getMonthlyActual(g.id, currentYM),
  }))
  const totalPlanned = allGoalsSummary.reduce((s, g) => s + g.planned, 0)
  const totalActual = allGoalsSummary.reduce((s, g) => s + g.actual, 0)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-bounce-slow">🐷</div>
    </div>
  )

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-display text-gray-800">Monthly Planner 📅</h1>
        <p className="text-gray-500 font-body mt-1">Plan and track your monthly savings</p>
      </div>

      {/* This Month Summary — stats always visible, per-goal rows collapsible */}
      <div className="card bg-gradient-to-r from-purple-50 to-pink-50 border-0">
        <h2 className="font-display text-lg text-gray-800 mb-4">
          {formatYearMonth(currentYM)} — All Goals Summary
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
          <div>
            <p className="text-xs text-gray-500">Total Planned</p>
            <p className="text-xl font-display font-bold text-candy-purple">{formatCurrency(totalPlanned, sym)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Total Actual</p>
            <p className="text-xl font-display font-bold text-candy-mint">{formatCurrency(totalActual, sym)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Difference</p>
            <p className={`text-xl font-display font-bold ${totalActual >= totalPlanned ? 'text-candy-mint' : 'text-candy-pink'}`}>
              {totalActual >= totalPlanned ? '+' : ''}{formatCurrency(totalActual - totalPlanned, sym)}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">On Track</p>
            <p className="text-xl font-display font-bold text-gray-700">
              {allGoalsSummary.filter(g => g.actual >= g.planned && g.planned > 0).length}/{allGoalsSummary.filter(g => g.planned > 0).length} goals
            </p>
          </div>
        </div>

        {/* Collapsible toggle for per-goal rows */}
        <button
          onClick={() => setGoalsExpanded(v => !v)}
          className="flex items-center gap-2 text-sm font-bold font-display text-gray-400 hover:text-candy-pink transition-colors"
        >
          <ChevronDown
            size={15}
            className={`transition-transform duration-200 ${goalsExpanded ? 'rotate-180' : ''}`}
          />
          {goalsExpanded ? 'Hide' : 'Show'} goal breakdown
        </button>

        {goalsExpanded && (
          <div className="space-y-2 mt-3 pt-3 border-t border-purple-100 animate-slide-up">
            {allGoalsSummary.map(({ goal, color, planned, actual }) => (
              <div key={goal.id} className="flex items-center gap-3 text-sm">
                <span className="text-lg w-6">{goal.emoji}</span>
                <span className="font-bold font-display text-gray-700 w-32 truncate">{goal.name}</span>
                <div className="flex-1 flex gap-2 items-center">
                  <span className="text-xs text-gray-500 w-24">Plan: {formatCurrency(planned, sym)}</span>
                  <span className="text-xs text-gray-500 w-34">Actual: {formatCurrency(actual, sym)}</span>
                  {planned > 0 && (
                    <span className={`text-xs font-bold ${actual >= planned ? 'text-candy-mint' : 'text-candy-pink'}`}>
                      {actual >= planned ? '✅ On track' : `⚠️ ${formatCurrency(planned - actual, sym)} short`}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Goal Selector */}
      {goals.length > 0 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {goals.map((g, i) => {
            const c = getGoalColor(i)
            const isSelected = g.id === selectedGoalId
            return (
              <button
                key={g.id}
                onClick={() => setSelectedGoalId(g.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold font-display text-sm whitespace-nowrap transition-all duration-150 border-2 ${
                  isSelected
                    ? 'text-white border-transparent shadow-md'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-opacity-60'
                }`}
                style={isSelected ? { background: c.hex, borderColor: c.hex } : {}}
              >
                {g.emoji} {g.name}
              </button>
            )
          })}
        </div>
      )}

      {selectedGoal ? (
        <>
          {/* Chart */}
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-lg text-gray-800">
                {selectedGoal.emoji} {selectedGoal.name} — 6 Month View
              </h2>
              <div className="flex gap-2">
                <button onClick={() => setViewOffset(v => v - 1)} className="btn-ghost text-xs px-3 py-1.5">← Prev</button>
                <button onClick={() => setViewOffset(0)} className="btn-ghost text-xs px-3 py-1.5">Today</button>
                <button onClick={() => setViewOffset(v => v + 1)} className="btn-ghost text-xs px-3 py-1.5">Next →</button>
              </div>
            </div>
            <PlannedVsActualChart data={chartData} />
          </div>

          {/* Monthly Table */}
          <div className="card overflow-x-auto">
            <h2 className="font-display text-lg text-gray-800 mb-4">Monthly Breakdown</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left pb-3 font-display text-gray-600 font-bold">Month</th>
                  <th className="text-right pb-3 font-display text-gray-600 font-bold">Planned</th>
                  <th className="text-right pb-3 font-display text-gray-600 font-bold">Actual</th>
                  <th className="text-right pb-3 font-display text-gray-600 font-bold">Diff</th>
                  <th className="pb-3"></th>
                </tr>
              </thead>
              <tbody>
                {months.map(ym => {
                  const planned = getPlanAmount(selectedGoalId, ym)
                  const actual = getMonthlyActual(selectedGoalId, ym)
                  const diff = actual - planned
                  const isEditing = editingCell === ym
                  const isCurrent = ym === currentYM
                  return (
                    <tr key={ym} className={`border-b border-gray-50 hover:bg-gray-50 transition-colors ${isCurrent ? 'bg-pink-50' : ''}`}>
                      <td className="py-3 pr-4">
                        <span className={`font-bold font-display ${isCurrent ? 'text-candy-pink' : 'text-gray-700'}`}>
                          {formatYearMonth(ym)}
                          {isCurrent && <span className="ml-2 text-xs bg-candy-pink text-white px-2 py-0.5 rounded-full">Now</span>}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {isEditing ? (
                          <input
                            autoFocus
                            type="number"
                            min="0"
                            step="0.01"
                            className="input-field w-32 text-right py-1 px-2 text-sm"
                            value={editValue}
                            onChange={e => setEditValue(e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') saveEdit(ym)
                              if (e.key === 'Escape') setEditingCell(null)
                            }}
                          />
                        ) : (
                          <span className="font-body text-gray-700">
                            {planned ? formatCurrency(planned, sym) : <span className="text-gray-300">—</span>}
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <span className={`font-body font-semibold ${actual > 0 ? 'text-candy-mint' : 'text-gray-300'}`}>
                          {actual > 0 ? formatCurrency(actual, sym) : '—'}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        {planned > 0 || actual > 0 ? (
                          <span className={`font-bold text-xs font-display ${diff >= 0 ? 'text-candy-mint' : 'text-candy-pink'}`}>
                            {diff >= 0 ? '+' : ''}{formatCurrency(diff, sym)}
                          </span>
                        ) : <span className="text-gray-200">—</span>}
                      </td>
                      <td className="py-3 pl-3">
                        {isEditing ? (
                          <div className="flex gap-1">
                            <button onClick={() => saveEdit(ym)} className="p-1.5 rounded-lg bg-candy-mint text-white hover:opacity-80">
                              <Check size={13} />
                            </button>
                            <button onClick={() => setEditingCell(null)} className="p-1.5 rounded-lg bg-gray-200 text-gray-600 hover:opacity-80">
                              <X size={13} />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEdit(ym, planned)}
                            className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
                          >
                            <Pencil size={13} />
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="card text-center py-20">
          <div className="text-5xl mb-3">📅</div>
          <p className="text-gray-500 font-body">Create a goal first to start planning!</p>
        </div>
      )}

      {/* Total Planned Savings — collapsible, always at the bottom */}
      {goals.length > 0 && (
        <div className="card overflow-hidden">
          <button
            onClick={() => setTotalsExpanded(v => !v)}
            className="flex items-center justify-between w-full text-left"
          >
            <div>
              <h2 className="font-display text-lg text-gray-800">📊 Total Planned Savings — All Goals</h2>
              {!totalsExpanded && (
                <p className="text-xs text-gray-400 mt-0.5 font-body">
                  6-month total:{' '}
                  <span className="font-bold text-candy-purple">
                    {formatCurrency(monthTotals.reduce((s, m) => s + m.totalPlanned, 0), sym)}
                  </span>
                </p>
              )}
            </div>
            <ChevronDown
              size={18}
              className={`text-gray-400 transition-transform duration-200 shrink-0 ml-4 ${totalsExpanded ? 'rotate-180' : ''}`}
            />
          </button>

          {totalsExpanded && (
            <div className="mt-4 overflow-x-auto animate-slide-up">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    <th className="text-left pb-3 font-display text-gray-600 font-bold">Month</th>
                    <th className="text-right pb-3 font-display text-gray-600 font-bold">Total Planned</th>
                    <th className="text-right pb-3 font-display text-gray-600 font-bold">Total Actual</th>
                    <th className="text-right pb-3 font-display text-gray-600 font-bold">Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {monthTotals.map(({ ym, totalPlanned, totalActual }) => {
                    const diff = totalActual - totalPlanned
                    const isCurrent = ym === currentYM
                    return (
                      <tr key={ym} className={`border-b border-gray-50 transition-colors ${isCurrent ? 'bg-pink-50' : 'hover:bg-gray-50'}`}>
                        <td className="py-3 pr-4">
                          <span className={`font-bold font-display ${isCurrent ? 'text-candy-pink' : 'text-gray-700'}`}>
                            {formatYearMonth(ym)}
                            {isCurrent && <span className="ml-2 text-xs bg-candy-pink text-white px-2 py-0.5 rounded-full">Now</span>}
                          </span>
                        </td>
                        <td className="py-3 text-right font-bold font-display text-candy-purple">
                          {totalPlanned ? formatCurrency(totalPlanned, sym) : <span className="text-gray-300 font-normal">—</span>}
                        </td>
                        <td className="py-3 text-right font-semibold font-body text-candy-mint">
                          {totalActual ? formatCurrency(totalActual, sym) : <span className="text-gray-300 font-normal">—</span>}
                        </td>
                        <td className="py-3 text-right">
                          {totalPlanned > 0 || totalActual > 0 ? (
                            <span className={`font-bold text-xs font-display ${diff >= 0 ? 'text-candy-mint' : 'text-candy-pink'}`}>
                              {diff >= 0 ? '+' : ''}{formatCurrency(diff, sym)}
                            </span>
                          ) : <span className="text-gray-200">—</span>}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-gray-200 bg-gray-50">
                    <td className="py-3 pr-4 font-display font-bold text-gray-700">6-Month Total</td>
                    <td className="py-3 text-right font-display font-bold text-candy-purple">
                      {formatCurrency(monthTotals.reduce((s, m) => s + m.totalPlanned, 0), sym)}
                    </td>
                    <td className="py-3 text-right font-display font-bold text-candy-mint">
                      {formatCurrency(monthTotals.reduce((s, m) => s + m.totalActual, 0), sym)}
                    </td>
                    <td className="py-3 text-right">
                      {(() => {
                        const diff = monthTotals.reduce((s, m) => s + m.totalActual - m.totalPlanned, 0)
                        return (
                          <span className={`font-bold text-xs font-display ${diff >= 0 ? 'text-candy-mint' : 'text-candy-pink'}`}>
                            {diff >= 0 ? '+' : ''}{formatCurrency(diff, sym)}
                          </span>
                        )
                      })()}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}