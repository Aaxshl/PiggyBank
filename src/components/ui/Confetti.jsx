import { useEffect, useState } from 'react'

const COLORS = [
  '#FF6B9D', '#C77DFF', '#4CC9F0', '#06D6A0', '#FFD166', '#FF9F1C',
  '#f472b6', '#818cf8', '#34d399', '#fb923c', '#fbbf24', '#60a5fa',
]

const SHAPES = ['rounded-full', 'rounded-sm', 'rounded-none']

function randomBetween(a, b) {
  return a + Math.random() * (b - a)
}

function createPiece(i) {
  // Burst outward in all directions from the center of the card
  const angle = randomBetween(0, 360) // degrees
  const distance = randomBetween(60, 160)
  const rad = (angle * Math.PI) / 180
  const tx = Math.cos(rad) * distance
  const ty = Math.sin(rad) * distance - randomBetween(20, 80) // slight upward bias

  return {
    id: i,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    left: `${randomBetween(20, 80)}%`,
    top: `${randomBetween(30, 70)}%`,
    width: `${randomBetween(6, 13)}px`,
    height: `${randomBetween(6, 16)}px`,
    delay: `${randomBetween(0, 0.35)}s`,
    duration: `${randomBetween(0.9, 1.4)}s`,
    tx: `${tx}px`,
    ty: `${ty}px`,
    rot: `${randomBetween(180, 720)}deg`,
  }
}

/**
 * Confetti burst anchored inside a `relative overflow-hidden` parent.
 * Pass `active={true}` to fire the animation. It auto-clears after ~1.8s.
 */
export default function Confetti({ active }) {
  const [pieces, setPieces] = useState([])

  useEffect(() => {
    if (!active) return
    const newPieces = Array.from({ length: 44 }, (_, i) => createPiece(i))
    setPieces(newPieces)
    const timer = setTimeout(() => setPieces([]), 1900)
    return () => clearTimeout(timer)
  }, [active])

  if (pieces.length === 0) return null

  return (
    <div className="absolute inset-0 pointer-events-none z-20" style={{ borderRadius: 'inherit' }}>
      {pieces.map(p => (
        <div
          key={p.id}
          className={`confetti-piece ${p.shape}`}
          style={{
            left: p.left,
            top: p.top,
            width: p.width,
            height: p.height,
            background: p.color,
            animationDelay: p.delay,
            animationDuration: p.duration,
            '--tx': p.tx,
            '--ty': p.ty,
            '--rot': p.rot,
          }}
        />
      ))}
    </div>
  )
}
