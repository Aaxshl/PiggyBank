import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { CURRENCIES } from '../utils/helpers'
import toast from 'react-hot-toast'

export default function AuthPage() {
  const { signup, login, resetPassword } = useAuth()
  const [mode, setMode] = useState('login') // login | signup | reset
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', password: '', currency: 'PHP'
  })

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(form.email, form.password)
        toast.success('Welcome back! 🎉')
      } else if (mode === 'signup') {
        await signup(form.email, form.password, form.name)
        toast.success('Account created! Let\'s start saving 🐷')
      } else {
        await resetPassword(form.email)
        toast.success('Reset email sent! Check your inbox 📬')
        setMode('login')
      }
    } catch (err) {
      const msg = err.code === 'auth/wrong-password' ? 'Incorrect password'
        : err.code === 'auth/user-not-found' ? 'No account with that email'
        : err.code === 'auth/email-already-in-use' ? 'Email already in use'
        : err.code === 'auth/weak-password' ? 'Password must be 6+ characters'
        : 'Something went wrong'
      toast.error(msg)
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center p-4">
      {/* Decorative blobs */}
      <div className="fixed top-0 left-0 w-96 h-96 bg-candy-pink opacity-10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
      <div className="fixed bottom-0 right-0 w-96 h-96 bg-candy-purple opacity-10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />

      <div className="w-full max-w-md animate-pop">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-7xl mb-3 animate-bounce-slow inline-block">🐷</div>
          <h1 className="text-4xl font-display text-gray-800">PiggyBank</h1>
          <p className="text-gray-500 mt-1 font-body">Your playful savings tracker</p>
        </div>

        {/* Card */}
        <div className="card shadow-xl border-0">
          {/* Tabs */}
          {mode !== 'reset' && (
            <div className="flex bg-gray-100 rounded-2xl p-1 mb-6">
              {['login', 'signup'].map(m => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`flex-1 py-2.5 rounded-xl font-bold font-display text-sm transition-all duration-200 ${
                    mode === m
                      ? 'bg-white shadow text-candy-pink'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {m === 'login' ? 'Sign In' : 'Sign Up'}
                </button>
              ))}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label className="label">Your Name</label>
                <input
                  className="input-field"
                  placeholder="e.g. Alex Santos"
                  value={form.name}
                  onChange={e => set('name', e.target.value)}
                  required
                />
              </div>
            )}

            <div>
              <label className="label">Email</label>
              <input
                className="input-field"
                type="email"
                placeholder="you@email.com"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                required
              />
            </div>

            {mode !== 'reset' && (
              <div>
                <label className="label">Password</label>
                <input
                  className="input-field"
                  type="password"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={e => set('password', e.target.value)}
                  required
                  minLength={6}
                />
              </div>
            )}

            {mode === 'signup' && (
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
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2 text-base disabled:opacity-60"
            >
              {loading ? '...' : mode === 'login' ? '✨ Sign In' : mode === 'signup' ? '🐷 Create Account' : '📬 Send Reset Email'}
            </button>
          </form>

          {mode === 'login' && (
            <button
              onClick={() => setMode('reset')}
              className="text-sm text-candy-pink hover:underline mt-4 block text-center w-full font-body"
            >
              Forgot password?
            </button>
          )}
          {mode === 'reset' && (
            <button
              onClick={() => setMode('login')}
              className="text-sm text-gray-500 hover:underline mt-4 block text-center w-full"
            >
              ← Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
