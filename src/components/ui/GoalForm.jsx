import { useState, useEffect } from 'react'
import { GOAL_EMOJIS } from '../../utils/helpers'

const defaultForm = {
  name: '',
  targetAmount: '',
  targetDate: '',
  description: '',
  emoji: '🎯',
}

export default function GoalForm({ initial, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(defaultForm)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)

  useEffect(() => {
    if (initial) setForm({ ...defaultForm, ...initial })
    else setForm(defaultForm)
  }, [initial])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...form,
      targetAmount: parseFloat(form.targetAmount),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Emoji + Name */}
      <div className="flex gap-3">
        <div>
          <label className="label">Icon</label>
          <button
            type="button"
            onClick={() => setShowEmojiPicker(p => !p)}
            className="w-14 h-[50px] text-2xl rounded-2xl border-2 border-gray-200 hover:border-candy-pink transition-colors flex items-center justify-center bg-gray-50"
          >
            {form.emoji}
          </button>
          {showEmojiPicker && (
            <div className="absolute z-10 bg-white shadow-xl rounded-2xl p-3 grid grid-cols-6 gap-1 border border-gray-100 mt-1">
              {GOAL_EMOJIS.map(em => (
                <button
                  key={em}
                  type="button"
                  onClick={() => { set('emoji', em); setShowEmojiPicker(false) }}
                  className="text-xl p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {em}
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex-1">
          <label className="label">Goal Name *</label>
          <input
            className="input-field"
            placeholder="e.g. Dream Vacation"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            required
          />
        </div>
      </div>

      {/* Target Amount */}
      <div>
        <label className="label">Target Amount *</label>
        <input
          className="input-field"
          type="number"
          min="1"
          step="0.01"
          placeholder="0.00"
          value={form.targetAmount}
          onChange={e => set('targetAmount', e.target.value)}
          required
        />
      </div>

      {/* Target Date */}
      <div>
        <label className="label">Target Date (optional)</label>
        <input
          className="input-field"
          type="date"
          value={form.targetDate}
          onChange={e => set('targetDate', e.target.value)}
          min={new Date().toISOString().split('T')[0]}
        />
      </div>

      {/* Description */}
      <div>
        <label className="label">Description (optional)</label>
        <textarea
          className="input-field resize-none"
          rows={2}
          placeholder="What's this goal for?"
          value={form.description}
          onChange={e => set('description', e.target.value)}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary flex-1">
          Cancel
        </button>
        <button type="submit" disabled={loading} className="btn-primary flex-1">
          {loading ? 'Saving...' : initial?.id ? '✏️ Update Goal' : '🎯 Create Goal'}
        </button>
      </div>
    </form>
  )
}
