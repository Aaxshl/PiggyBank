import {
  collection, doc, addDoc, updateDoc, deleteDoc,
  getDocs, getDoc, query, where, orderBy, serverTimestamp, writeBatch
} from 'firebase/firestore'
import { db } from './config'

// ─── GOALS ───────────────────────────────────────────────────────────────────

export const goalsCollection = (uid) => collection(db, 'users', uid, 'goals')

export const fetchGoals = async (uid) => {
  try {
    // Order by 'order' asc for drag-to-reorder support.
    // Falls back to createdAt desc for existing goals that don't have 'order' set yet.
    const q = query(goalsCollection(uid), orderBy('order', 'asc'))
    const snap = await getDocs(q)
    const withOrder = snap.docs.map(d => ({ id: d.id, ...d.data() }))
    // If none have an 'order' field, fall back to createdAt desc
    if (withOrder.length > 0 && withOrder[0].order === undefined) {
      throw new Error('no-order-field')
    }
    return withOrder
  } catch {
    const q = query(goalsCollection(uid), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    return snap.docs.map(d => ({ id: d.id, ...d.data() }))
  }
}

export const addGoal = async (uid, goal) => {
  const ref = await addDoc(goalsCollection(uid), {
    ...goal,
    savedAmount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
  return ref.id
}

export const updateGoal = async (uid, goalId, updates) => {
  const ref = doc(db, 'users', uid, 'goals', goalId)
  await updateDoc(ref, { ...updates, updatedAt: serverTimestamp() })
}

export const deleteGoal = async (uid, goalId) => {
  const batch = writeBatch(db)
  // Delete goal
  batch.delete(doc(db, 'users', uid, 'goals', goalId))
  // Also delete all transactions for this goal
  const txSnap = await getDocs(
    query(collection(db, 'users', uid, 'transactions'), where('goalId', '==', goalId))
  )
  txSnap.docs.forEach(d => batch.delete(d.ref))
  // Delete monthly plans
  const planSnap = await getDocs(
    query(collection(db, 'users', uid, 'monthlyPlans'), where('goalId', '==', goalId))
  )
  planSnap.docs.forEach(d => batch.delete(d.ref))
  await batch.commit()
}

/**
 * Batch-updates the `order` field on a list of goals.
 * @param {string} uid
 * @param {Array<{id: string, order: number}>} orderedGoals
 */
export const reorderGoals = async (uid, orderedGoals) => {
  const batch = writeBatch(db)
  orderedGoals.forEach(({ id, order }) => {
    batch.update(doc(db, 'users', uid, 'goals', id), { order })
  })
  await batch.commit()
}

// ─── TRANSACTIONS ─────────────────────────────────────────────────────────────

export const txCollection = (uid) => collection(db, 'users', uid, 'transactions')

export const fetchTransactions = async (uid) => {
  const q = query(txCollection(uid), orderBy('date', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

export const addTransaction = async (uid, tx) => {
  // Add transaction
  const ref = await addDoc(txCollection(uid), {
    ...tx,
    createdAt: serverTimestamp(),
  })
  // Update goal's savedAmount
  const goalRef = doc(db, 'users', uid, 'goals', tx.goalId)
  const goalSnap = await getDoc(goalRef)
  if (goalSnap.exists()) {
    const current = goalSnap.data().savedAmount || 0
    // Clamp to 0 — withdrawals cannot push savedAmount below zero
    await updateDoc(goalRef, {
      savedAmount: Math.max(0, current + tx.amount),
      updatedAt: serverTimestamp(),
    })
  }
  return ref.id
}

export const deleteTransaction = async (uid, tx) => {
  await deleteDoc(doc(db, 'users', uid, 'transactions', tx.id))
  // Reverse the amount from goal
  const goalRef = doc(db, 'users', uid, 'goals', tx.goalId)
  const goalSnap = await getDoc(goalRef)
  if (goalSnap.exists()) {
    const current = goalSnap.data().savedAmount || 0
    await updateDoc(goalRef, {
      savedAmount: Math.max(0, current - tx.amount),
      updatedAt: serverTimestamp(),
    })
  }
}

export const updateTransaction = async (uid, tx, oldAmount) => {
  const { id, ...data } = tx
  await updateDoc(doc(db, 'users', uid, 'transactions', id), {
    ...data,
    updatedAt: serverTimestamp(),
  })
  // Adjust goal saved amount: remove old, add new
  const goalRef = doc(db, 'users', uid, 'goals', tx.goalId)
  const goalSnap = await getDoc(goalRef)
  if (goalSnap.exists()) {
    const current = goalSnap.data().savedAmount || 0
    await updateDoc(goalRef, {
      savedAmount: Math.max(0, current - oldAmount + tx.amount),
      updatedAt: serverTimestamp(),
    })
  }
}

// ─── MONTHLY PLANS ────────────────────────────────────────────────────────────

export const plansCollection = (uid) => collection(db, 'users', uid, 'monthlyPlans')

export const fetchMonthlyPlans = async (uid) => {
  const snap = await getDocs(plansCollection(uid))
  return snap.docs.map(d => ({ id: d.id, ...d.data() }))
}

// key format: "YYYY-MM_goalId"
export const upsertMonthlyPlan = async (uid, { goalId, yearMonth, plannedAmount }) => {
  const key = `${yearMonth}_${goalId}`
  const ref = doc(db, 'users', uid, 'monthlyPlans', key)
  await updateDoc(ref, { goalId, yearMonth, plannedAmount, updatedAt: serverTimestamp() })
    .catch(async () => {
      // doc doesn't exist yet — use setDoc via addDoc workaround
      const { setDoc } = await import('firebase/firestore')
      await setDoc(ref, {
        goalId, yearMonth, plannedAmount,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    })
}

// ─── USER PROFILE ─────────────────────────────────────────────────────────────

export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, 'users', uid))
  return snap.exists() ? snap.data() : null
}

export const upsertUserProfile = async (uid, data) => {
  const { setDoc } = await import('firebase/firestore')
  await setDoc(doc(db, 'users', uid), { ...data, updatedAt: serverTimestamp() }, { merge: true })
}
