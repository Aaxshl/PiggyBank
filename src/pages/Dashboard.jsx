import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext'
import { useAuth } from '../context/AuthContext'
import {
  formatCurrency, getProgress, getGoalColor, getCurrentYearMonth,
  formatYearMonth, GOAL_COLORS,
} from '../utils/helpers'
import ProgressBar from '../components/ui/ProgressBar'
import { PlannedVsActualChart, GoalsProgressPieChart, SavingsTrendLine } from '../components/charts/Charts'
import { PlusCircle, TrendingUp, Target, Wallet } from 'lucide-react'
import { format, subMonths } from 'date-fns'

export default function Dashboard() {
  const { user, profile } = useAuth()
  const { goals, transactions, monthlyPlans, totalSaved, activeGoals, loading } = useData()
  const sym = profile?.currencySymbol || '₱'
  const currentYM = getCurrentYearMonth()

  // Monthly planned vs actual for past 6 months
  const chartData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const d = subMonths(new Date(), 5 - i)
      const ym = format(d, 'yyyy-MM')
      const planned = monthlyPlans
        .filter(p => p.yearMonth === ym)
        .reduce((s, p) => s + (p.plannedAmount || 0), 0)
      const actual = transactions
        .filter(t => t.date?.startsWith(ym))
        .reduce((s, t) => s + t.amount, 0)
      return { month: format(d, 'MMM'), planned, actual }
    })
  }, [monthlyPlans, transactions])

  // This month planned
  const thisMonthPlanned = monthlyPlans
    .filter(p => p.yearMonth === currentYM)
    .reduce((s, p) => s + (p.plannedAmount || 0), 0)
  const thisMonthActual = transactions
    .filter(t => t.date?.startsWith(currentYM))
    .reduce((s, t) => s + t.amount, 0)

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-4xl animate-bounce-slow">🐷</div>
    </div>
  )

  const firstName = user?.displayName?.split(' ')[0] || 'there'

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-3xl font-display text-gray-800">
          Hey {firstName}! 👋
        </h1>
        <p className="text-gray-500 font-body mt-1">Here's how your savings are looking</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Saved',
            value: formatCurrency(totalSaved, sym),
            icon: '💰',
            color: '#FF6B9D',
            bg: 'from-pink-50 to-white',
          },
          {
            label: 'Active Goals',
            value: activeGoals.length,
            icon: '🎯',
            color: '#C77DFF',
            bg: 'from-purple-50 to-white',
          },
          {
            label: 'Saved This Month',
            value: formatCurrency(thisMonthActual, sym),
            icon: '📅',
            color: '#4CC9F0',
            bg: 'from-blue-50 to-white',
          },
          {
            label: 'Planned This Month',
            value: formatCurrency(thisMonthPlanned, sym),
            icon: '📋',
            color: '#06D6A0',
            bg: 'from-emerald-50 to-white',
          },
        ].map((stat, i) => (
          <div key={i} className={`card bg-gradient-to-br ${stat.bg} border-0 animate-slide-up`}
            style={{ animationDelay: `${i * 80}ms` }}>
            <div className="text-3xl mb-2">{stat.icon}</div>
            <p className="text-2xl font-display font-bold" style={{ color: stat.color }}>{stat.value}</p>
            <p className="text-xs text-gray-500 font-body mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Goals + Pie */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Goals Progress */}
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-display text-gray-800">Goals Progress</h2>
            <Link to="/goals" className="text-sm text-candy-pink font-bold hover:underline">
              Manage →
            </Link>
          </div>
          {goals.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-3">🌱</div>
              <p className="text-gray-500 font-body">No goals yet!</p>
              <Link to="/goals" className="btn-primary inline-block mt-4 text-sm">
                Create your first goal
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {goals.slice(0, 5).map((g, i) => {
                const color = getGoalColor(i)
                const pct = getProgress(g.savedAmount || 0, g.targetAmount)
                return (
                  <div key={g.id} className="animate-slide-up" style={{ animationDelay: `${i * 60}ms` }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span>{g.emoji || '🎯'}</span>
                        <span className="font-bold font-display text-sm text-gray-700">{g.name}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold font-display" style={{ color: color.hex }}>{pct}%</span>
                        <span className="text-xs text-gray-400 ml-2">
                          {formatCurrency(g.savedAmount || 0, sym)} / {formatCurrency(g.targetAmount, sym)}
                        </span>
                      </div>
                    </div>
                    <ProgressBar percent={pct} color={color.hex} height={10} />
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Pie Chart */}
        {goals.length > 0 && (
          <div className="card">
            <h2 className="text-lg font-display text-gray-800 mb-4">Savings Split</h2>
            <GoalsProgressPieChart goals={goals} colors={GOAL_COLORS} />
          </div>
        )}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-display text-gray-800 mb-4">Planned vs Actual (6 months)</h2>
          <PlannedVsActualChart data={chartData} />
        </div>
        <div className="card">
          <h2 className="text-lg font-display text-gray-800 mb-4">Monthly Savings Trend</h2>
          <SavingsTrendLine data={chartData} />
        </div>
      </div>

      {/* This month comparison */}
      {(thisMonthPlanned > 0 || thisMonthActual > 0) && (
        <div className="card bg-gradient-to-r from-purple-50 to-pink-50 border-0">
          <h2 className="text-lg font-display text-gray-800 mb-4">
            {formatYearMonth(currentYM)} Overview
          </h2>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-xs text-gray-500 mb-1">Planned</p>
              <p className="text-xl font-display font-bold text-candy-purple">
                {formatCurrency(thisMonthPlanned, sym)}
              </p>
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-1">Actual</p>
              <p className="text-xl font-display font-bold text-candy-mint">
                {formatCurrency(thisMonthActual, sym)}
              </p>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Progress toward plan</span>
              <span>{thisMonthPlanned > 0 ? Math.round((thisMonthActual / thisMonthPlanned) * 100) : 0}%</span>
            </div>
            <ProgressBar
              percent={thisMonthPlanned > 0 ? (thisMonthActual / thisMonthPlanned) * 100 : 0}
              color="#C77DFF"
            />
          </div>
        </div>
      )}
    </div>
  )
}
