export default function ProgressBar({ percent, color = '#FF6B9D', height = 12, showLabel = false, animated = true }) {
  const clamped = Math.min(100, Math.max(0, percent))

  return (
    <div className="w-full">
      <div
        className="w-full rounded-full bg-gray-100 overflow-hidden"
        style={{ height }}
      >
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${animated ? '' : ''}`}
          style={{
            width: `${clamped}%`,
            background: `linear-gradient(90deg, ${color}cc, ${color})`,
            boxShadow: clamped > 0 ? `0 2px 8px ${color}55` : 'none',
          }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1">
          <span className="text-xs font-bold font-display" style={{ color }}>{clamped}%</span>
        </div>
      )}
    </div>
  )
}
