import { format, addMonths, differenceInMonths, differenceInCalendarDays, parseISO, isValid } from 'date-fns'

export const CURRENCIES = [
  { code: 'PHP', symbol: '₱', name: 'Philippine Peso' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
]

export const formatCurrency = (amount, symbol = '₱') => {
  if (isNaN(amount)) return `${symbol}0.00`
  return `${symbol}${Number(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

export const getProgress = (saved, target) => {
  if (!target || target === 0) return 0
  return Math.min(100, Math.round((saved / target) * 100))
}

export const getRemaining = (saved, target) => Math.max(0, target - saved)

export const getSuggestedMonthly = (remaining, targetDate) => {
  if (!targetDate || !remaining) return null
  const months = differenceInMonths(parseISO(targetDate), new Date())
  if (months <= 0) return remaining
  return remaining / months
}

export const getMonthsUntilTarget = (targetDate) => {
  if (!targetDate) return null
  const months = differenceInMonths(parseISO(targetDate), new Date())
  return Math.max(0, months)
}

export const generateMonthRange = (startDate, count = 12) => {
  const months = []
  for (let i = 0; i < count; i++) {
    const d = addMonths(startDate, i)
    months.push(format(d, 'yyyy-MM'))
  }
  return months
}

export const formatYearMonth = (ym) => {
  // "2024-06" → "June 2024"
  try {
    const d = parseISO(`${ym}-01`)
    return format(d, 'MMMM yyyy')
  } catch {
    return ym
  }
}

export const getCurrentYearMonth = () => format(new Date(), 'yyyy-MM')

export const GOAL_COLORS = [
  { bg: 'bg-candy-pink', text: 'text-candy-pink', hex: '#FF6B9D', light: 'bg-pink-50' },
  { bg: 'bg-candy-purple', text: 'text-candy-purple', hex: '#C77DFF', light: 'bg-purple-50' },
  { bg: 'bg-candy-blue', text: 'text-candy-blue', hex: '#4CC9F0', light: 'bg-blue-50' },
  { bg: 'bg-candy-mint', text: 'text-candy-mint', hex: '#06D6A0', light: 'bg-emerald-50' },
  { bg: 'bg-candy-yellow', text: 'text-candy-yellow', hex: '#FFD166', light: 'bg-yellow-50' },
  { bg: 'bg-candy-orange', text: 'text-candy-orange', hex: '#FF9F1C', light: 'bg-orange-50' },
]

export const getGoalColor = (index) => GOAL_COLORS[index % GOAL_COLORS.length]

export const GOAL_EMOJIS = ['🎯', '🏠', '✈️', '🚗', '📚', '💻', '💍', '🎓', '🏖️', '💪', '🎮', '🌟']

/**
 * Returns urgency status for a goal based on its deadline and recent savings rate.
 * @param {object} goal - The goal object (needs targetDate, savedAmount, targetAmount)
 * @param {number} recentMonthlyActual - How much the user actually saved last month for this goal
 * @returns {{ level: 'ok'|'behind'|'soon'|'overdue'|'none', label: string, color: string, emoji: string }}
 */
export const getUrgencyStatus = (goal, recentMonthlyActual = 0) => {
  if (!goal.targetDate || goal.savedAmount >= goal.targetAmount) {
    return { level: 'none', label: '', color: '', emoji: '' }
  }

  const now = new Date()
  const target = parseISO(goal.targetDate)
  if (!isValid(target)) return { level: 'none', label: '', color: '', emoji: '' }

  const daysLeft = differenceInCalendarDays(target, now)
  const monthsLeft = differenceInMonths(target, now)
  const remaining = Math.max(0, (goal.targetAmount || 0) - (goal.savedAmount || 0))

  if (daysLeft < 0) {
    return { level: 'overdue', label: 'Overdue', color: '#ef4444', emoji: '🚨' }
  }

  if (daysLeft <= 31) {
    return { level: 'soon', label: 'Due soon', color: '#f97316', emoji: '⏰' }
  }

  if (monthsLeft > 0) {
    const requiredMonthly = remaining / monthsLeft
    // Behind if last month's savings covered less than 70% of what's needed
    if (recentMonthlyActual < requiredMonthly * 0.7) {
      return { level: 'behind', label: 'Behind pace', color: '#f59e0b', emoji: '⚠️' }
    }
  }

  return { level: 'ok', label: 'On track', color: '#06D6A0', emoji: '✅' }
}
