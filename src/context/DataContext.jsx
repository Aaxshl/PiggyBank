import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useAuth } from './AuthContext'
import {
  fetchGoals, addGoal, updateGoal, deleteGoal, reorderGoals as fsReorderGoals,
  fetchTransactions, addTransaction, deleteTransaction, updateTransaction,
  fetchMonthlyPlans, upsertMonthlyPlan,
} from '../firebase/firestore'
import toast from 'react-hot-toast'

const DataContext = createContext(null)

export const DataProvider = ({ children }) => {
  const { user } = useAuth()
  const [goals, setGoals] = useState([])
  const [transactions, setTransactions] = useState([])
  const [monthlyPlans, setMonthlyPlans] = useState([])
  const [loading, setLoading] = useState(true)

  const loadAll = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [g, t, p] = await Promise.all([
        fetchGoals(user.uid),
        fetchTransactions(user.uid),
        fetchMonthlyPlans(user.uid),
      ])
      setGoals(g)
      setTransactions(t)
      setMonthlyPlans(p)
    } catch (e) {
      toast.error('Failed to load data')
    }
    setLoading(false)
  }, [user])

  useEffect(() => { loadAll() }, [loadAll])

  // ── Goals ──
  const createGoal = async (data) => {
    const id = await addGoal(user.uid, { ...data, order: goals.length })
    await loadAll()
    return id
  }
  const editGoal = async (id, data) => {
    await updateGoal(user.uid, id, data)
    await loadAll()
  }
  const removeGoal = async (id) => {
    await deleteGoal(user.uid, id)
    await loadAll()
  }
  const reorderGoals = async (orderedIds) => {
    // Optimistically update local state immediately for a snappy feel
    const reordered = orderedIds.map(id => goals.find(g => g.id === id)).filter(Boolean)
    setGoals(reordered)
    // Persist to Firestore
    await fsReorderGoals(user.uid, orderedIds.map((id, index) => ({ id, order: index })))
  }

  // ── Transactions ──
  const logTransaction = async (tx) => {
    await addTransaction(user.uid, tx)
    await loadAll()
  }
  const removeTransaction = async (tx) => {
    await deleteTransaction(user.uid, tx)
    await loadAll()
  }
  const editTransaction = async (tx, oldAmount) => {
    await updateTransaction(user.uid, tx, oldAmount)
    await loadAll()
  }

  // ── Monthly Plans ──
  const savePlan = async (planData) => {
    await upsertMonthlyPlan(user.uid, planData)
    await loadAll()
  }

  // ── Computed helpers ──
  const getGoalTransactions = (goalId) =>
    transactions.filter(t => t.goalId === goalId)

  const getMonthlyActual = (goalId, yearMonth) =>
    transactions
      .filter(t => t.goalId === goalId && t.date?.startsWith(yearMonth))
      .reduce((sum, t) => sum + t.amount, 0)

  const getPlan = (goalId, yearMonth) =>
    monthlyPlans.find(p => p.goalId === goalId && p.yearMonth === yearMonth)

  const totalSaved = goals.reduce((s, g) => s + (g.savedAmount || 0), 0)
  const activeGoals = goals.filter(g => (g.savedAmount || 0) < g.targetAmount)

  return (
    <DataContext.Provider value={{
      goals, transactions, monthlyPlans, loading,
      createGoal, editGoal, removeGoal, reorderGoals,
      logTransaction, removeTransaction, editTransaction,
      savePlan,
      getGoalTransactions, getMonthlyActual, getPlan,
      totalSaved, activeGoals,
      refresh: loadAll,
    }}>
      {children}
    </DataContext.Provider>
  )
}

export const useData = () => {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within DataProvider')
  return ctx
}
