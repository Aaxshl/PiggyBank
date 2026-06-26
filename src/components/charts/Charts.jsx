import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend, PieChart, Pie, Cell,
} from 'recharts'
import { formatCurrency } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'

const CustomTooltip = ({ active, payload, label, sym }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white rounded-2xl shadow-xl p-3 border border-gray-100 text-sm font-body">
        <p className="font-bold font-display text-gray-700 mb-1">{label}</p>
        {payload.map(p => (
          <p key={p.dataKey} style={{ color: p.color }}>
            {p.name}: {formatCurrency(p.value, sym)}
          </p>
        ))}
      </div>
    )
  }
  return null
}

export function PlannedVsActualChart({ data }) {
  const { profile } = useAuth()
  const sym = profile?.currencySymbol || '₱'
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={18} barGap={4}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
        <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: 'DM Sans' }} />
        <YAxis tick={{ fontSize: 11, fontFamily: 'DM Sans' }} tickFormatter={v => `${sym}${v}`} />
        <Tooltip content={<CustomTooltip sym={sym} />} />
        <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'DM Sans' }} />
        <Bar dataKey="planned" name="Planned" fill="#C77DFF" radius={[6, 6, 0, 0]} />
        <Bar dataKey="actual" name="Actual" fill="#06D6A0" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function GoalsProgressPieChart({ goals, colors }) {
  const { profile } = useAuth()
  const sym = profile?.currencySymbol || '₱'
  const data = goals.map((g, i) => ({
    name: g.name,
    value: g.savedAmount || 0,
    color: colors[i % colors.length].hex,
  }))

  return (
    <ResponsiveContainer width="100%" height={200}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={55}
          outerRadius={80}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip
          formatter={(v) => formatCurrency(v, sym)}
          contentStyle={{ borderRadius: 16, fontFamily: 'DM Sans', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}
        />
        <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'DM Sans' }} />
      </PieChart>
    </ResponsiveContainer>
  )
}

export function SavingsTrendLine({ data }) {
  const { profile } = useAuth()
  const sym = profile?.currencySymbol || '₱'
  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
        <XAxis dataKey="month" tick={{ fontSize: 11, fontFamily: 'DM Sans' }} />
        <YAxis tick={{ fontSize: 11, fontFamily: 'DM Sans' }} tickFormatter={v => `${sym}${v}`} />
        <Tooltip content={<CustomTooltip sym={sym} />} />
        <Line
          type="monotone"
          dataKey="actual"
          name="Saved"
          stroke="#FF6B9D"
          strokeWidth={3}
          dot={{ fill: '#FF6B9D', r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
