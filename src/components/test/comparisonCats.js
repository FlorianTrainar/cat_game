const palettes = [
  '#ff9955',
  '#b9a18b',
  '#e8d4b8',
  '#777f95',
  '#c37d62',
  '#d2b563',
  '#f0d7c6',
  '#9c8baf',
  '#a8b5a0',
  '#dfad82',
]
// Keep one population for both renderers, including random placement and phase.
export const comparisonCats = Array.from({ length: 50 }, (_, index) => ({
  id: `specimen-${index + 1}`,
  furColor: palettes[index % palettes.length],
  innerEarColor: index % 2 ? '#e5a5b4' : '#ffaaaa',
  eyeColor: ['#6fddc4', '#d4ac58', '#83b9e8'][index % 3],
  animation: ['stand', 'walk', 'lying'][index % 3],
  speed: 0.8 + Math.random() * 0.4,
  animationOffset: Math.random() * 12,
  travelPhase: Math.random() * 2,
  travelDuration: 8 + Math.random() * 6,
  lane: Math.floor(index / 10),
  slot: index % 10,
  jitter: (Math.random() - 0.5) * 0.45,
}))

export const comparisonGround = { stand: 970, walk: 980, lying: 860 }

export function comparisonLayout(width, height) {
  const lines = Array.from({ length: 5 }, (_, lane) => ({
    y: height * (0.44 + lane * 0.125),
    depth: 0.72 + lane * 0.07,
  }))
  const baseSize = Math.min(width * 2, height * 2) / 10
  const placements = comparisonCats.map((cat) => {
    const line = lines[cat.lane]
    const size = baseSize * line.depth
    const x = width * (0.12 + ((cat.slot + cat.jitter) / 9) * 0.76)
    const scale = size / 850
    return {
      x,
      y: line.y,
      size,
      scale,
      left: x - size / 2,
      top: line.y - (comparisonGround[cat.animation] - 200) * scale,
      // All cats on a farther line render before any cat on a nearer line.
      z: cat.lane * 10 + cat.slot,
    }
  })
  return { lines, placements }
}

// A triangle wave gives continuous back-and-forth motion, with no teleport at edges.
export function comparisonMotion(cat, placement, width, elapsed) {
  if (cat.animation !== 'walk') return { left: placement.left, facingLeft: false }
  const phase = (elapsed / cat.travelDuration + cat.travelPhase) % 2
  const facingLeft = phase >= 1
  const progress = facingLeft ? 2 - phase : phase
  const margin = placement.size / 2
  const x = margin + progress * Math.max(0, width - margin * 2)
  return { left: x - placement.size / 2, facingLeft }
}
