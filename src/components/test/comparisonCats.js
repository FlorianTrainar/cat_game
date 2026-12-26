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
export const comparisonCats = palettes.map((furColor, index) => ({
  id: `specimen-${index + 1}`,
  furColor,
  innerEarColor: index % 2 ? '#e5a5b4' : '#ffaaaa',
  eyeColor: ['#6fddc4', '#d4ac58', '#83b9e8'][index % 3],
  animation: ['stand', 'walk', 'lying'][index % 3],
  speed: [1, 0.85, 1.15][index % 3],
}))

export function comparisonLayout(width, height) {
  const columns = width > height ? 5 : 2
  const rows = Math.ceil(comparisonCats.length / columns)
  const gap = 8
  return {
    columns,
    rows,
    gap,
    cellWidth: (width - gap * (columns - 1)) / columns,
    cellHeight: (height - gap * (rows - 1)) / rows,
  }
}
