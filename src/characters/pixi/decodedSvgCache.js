// Keep decoded source images between visits, without retaining a WebGL scene.
// Bound approximate RGBA memory as well as entry count for mobile devices.
const entries = new Map()
const maxBytes = 16 * 1024 * 1024
const maxEntries = 128
let bytes = 0

export function decodeSvg(markup) {
  const cached = entries.get(markup)
  if (cached) {
    entries.delete(markup)
    entries.set(markup, cached)
    return cached.promise
  }
  const entry = { bytes: 0, promise: null }
  entries.set(markup, entry)
  entry.promise = (async () => {
    try {
      const image = new Image()
      image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`
      await image.decode()
      if (entries.get(markup) === entry) {
        entry.bytes = image.naturalWidth * image.naturalHeight * 4
        bytes += entry.bytes
        for (const [key, candidate] of entries) {
          if (bytes <= maxBytes && entries.size <= maxEntries) break
          if (!candidate.bytes) continue
          bytes -= candidate.bytes
          entries.delete(key)
        }
      }
      return image
    } catch (error) {
      if (entries.get(markup) === entry) entries.delete(markup)
      throw error
    }
  })()
  return entry.promise
}
