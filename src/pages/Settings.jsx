import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { CURRENCIES } from '../utils/helpers'
import toast from 'react-hot-toast'
import { Bell, User, Palette, ChevronRight } from 'lucide-react'

export default function Settings() {
  const { user, profile, updateUserProfile } = useAuth()
  const [form, setForm] = useState({
    displayName: '',
    currency: 'PHP',
    monthStartDay: 1,
    notifications: { monthly: true, goalNearCompletion: true },
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (profile) {
      setForm({
        displayName: user?.displayName || '',
        currency: profile.currency || 'PHP',
        monthStartDay: profile.monthStartDay || 1,
        notifications: profile.notifications || { monthly: true, goalNearCompletion: true },
      })
    }
  }, [profile, user])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const setNotif = (k, v) => setForm(f => ({ ...f, notifications: { ...f.notifications, [k]: v } }))

  const selectedCurrency = CURRENCIES.find(c => c.code === form.currency)

  const handleSave = async () => {
    setSaving(true)
    try {
      const currencyObj = CURRENCIES.find(c => c.code === form.currency)
      await updateUserProfile({
        displayName: form.displayName,
        currency: form.currency,
        currencySymbol: currencyObj?.symbol || '₱',
        monthStartDay: form.monthStartDay,
        notifications: form.notifications,
      })
      toast.success('Settings saved! ✅')
    } catch {
      toast.error('Failed to save settings')
    }
    setSaving(false)
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-3xl font-display text-gray-800">Settings ⚙️</h1>
        <p className="text-gray-500 font-body mt-1">Manage your account preferences</p>
      </div>

      {/* Profile */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-pink-100 flex items-center justify-center">
            <User size={18} className="text-candy-pink" />
          </div>
          <h2 className="font-display text-lg text-gray-800">Profile</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="label">Display Name</label>
            <input
              className="input-field"
              value={form.displayName}
              onChange={e => set('displayName', e.target.value)}
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input-field bg-gray-100 cursor-not-allowed" value={user?.email || ''} disabled />
            <p className="text-xs text-gray-400 mt-1">Email cannot be changed here</p>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 flex items-center justify-center">
            <Palette size={18} className="text-candy-purple" />
          </div>
          <h2 className="font-display text-lg text-gray-800">Preferences</h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="label">Currency</label>
            <select
              className="input-field"
              value={form.currency}
              onChange={e => set('currency', e.target.value)}
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>
                  {c.symbol} — {c.name} ({c.code})
                </option>
              ))}
            </select>
            {selectedCurrency && (
              <p className="text-xs text-gray-400 mt-1">
                Amounts will display as: {selectedCurrency.symbol}1,000.00
              </p>
            )}
          </div>

          <div>
            <label className="label">Month Start Day</label>
            <select
              className="input-field"
              value={form.monthStartDay}
              onChange={e => set('monthStartDay', parseInt(e.target.value))}
            >
              {Array.from({ length: 28 }, (_, i) => i + 1).map(d => (
                <option key={d} value={d}>Day {d} of each month</option>
              ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              Your "month" will start on day {form.monthStartDay} — useful for aligning with your paycheck
            </p>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="card">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-yellow-100 flex items-center justify-center">
            <Bell size={18} className="text-candy-yellow" />
          </div>
          <h2 className="font-display text-lg text-gray-800">Notifications</h2>
        </div>
        <div className="space-y-4">
          {[
            {
              key: 'monthly',
              label: 'Monthly Reminder',
              desc: 'Remind me to log my savings each month',
            },
            {
              key: 'goalNearCompletion',
              label: 'Goal Near Completion',
              desc: 'Alert when a goal reaches 90% progress',
            },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between p-4 rounded-2xl bg-gray-50">
              <div>
                <p className="font-bold font-display text-gray-700 text-sm">{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </div>
              <button
                onClick={() => setNotif(key, !form.notifications[key])}
                className={`relative w-12 h-6 rounded-full transition-colors duration-200 ${
                  form.notifications[key] ? 'bg-candy-pink' : 'bg-gray-200'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform duration-200 ${
                    form.notifications[key] ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
          <div className="p-4 rounded-2xl bg-blue-50 text-xs text-blue-600 font-body">
            💡 Push notifications require browser permission. Email notifications are sent to <strong>{user?.email}</strong> via Firebase Cloud Messaging.
          </div>
        </div>
      </div>

      {/* Save */}
      <button
        onClick={handleSave}
        disabled={saving}
        className="btn-primary w-full py-3 text-base"
      >
        {saving ? 'Saving...' : '💾 Save Settings'}
      </button>

      {/* Danger Zone */}
      <div className="card border-2 border-red-100">
        <h2 className="font-display text-lg text-red-500 mb-3">Danger Zone</h2>
        <p className="text-sm text-gray-500 font-body mb-4">
          Deleting your account is permanent and cannot be undone. All your goals, transactions, and plans will be erased.
        </p>
        <button
          className="text-sm font-bold text-red-400 hover:text-red-600 border-2 border-red-200 hover:border-red-400 px-4 py-2 rounded-xl transition-colors"
          onClick={() => toast('Contact support to delete your account', { icon: '⚠️' })}
        >
          Delete Account
        </button>
      </div>
    </div>
  )
}
