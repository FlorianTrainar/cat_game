<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { comparisonCats, comparisonLayout, comparisonMotion } from './comparisonCats'

const host = ref(null)
const loading = ref(true)
const error = ref('')
let disposed = false
let cleanup = () => {}

onMounted(async () => {
  let app
  let initialized = false
  let pool
  let observer
  let media
  let sync
  cleanup = () => {
    observer?.disconnect()
    if (sync) {
      document.removeEventListener('visibilitychange', sync)
      media?.removeEventListener('change', sync)
    }
    if (initialized) {
      app.destroy(true, { children: true })
      initialized = false
    }
    pool?.dispose()
  }
  try {
    // Load the engine only when its category is first selected.
    const [{ Application, Graphics }, { createTexturePool }, { createPixiCat }] = await Promise.all(
      [
        import('pixi.js'),
        import('@/characters/pixi/svgParts'),
        import('@/characters/pixi/createPixiCat'),
      ],
    )
    if (disposed) return
    app = new Application()
    await app.init({
      preference: 'webgl',
      width: Math.max(1, host.value.clientWidth),
      height: Math.max(1, host.value.clientHeight),
      backgroundAlpha: 0,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      autoStart: false,
      sharedTicker: false,
    })
    initialized = true
    if (disposed) {
      cleanup()
      return
    }
    host.value.append(app.canvas)
    app.canvas.setAttribute('role', 'img')
    app.canvas.setAttribute('aria-label', 'Comparaison PixiJS : cinquante chats animés')
    pool = createTexturePool()
    const results = await Promise.allSettled(comparisonCats.map((cat) => createPixiCat(cat, pool)))
    if (disposed) {
      for (const result of results)
        if (result.status === 'fulfilled') result.value.root.destroy({ children: true })
      return
    }
    const failed = results.find((result) => result.status === 'rejected')
    if (failed) {
      for (const result of results)
        if (result.status === 'fulfilled') result.value.root.destroy({ children: true })
      throw failed.reason
    }
    const cats = results.map((result) => result.value)
    const ground = new Graphics()
    app.stage.addChild(ground)
    for (const cat of cats) app.stage.addChild(cat.root)
    let layout
    let sceneWidth = 1
    let elapsed = 0
    function positionCats() {
      cats.forEach((cat, index) => {
        const motion = media?.matches
          ? { left: layout.placements[index].left, facingLeft: false }
          : comparisonMotion(comparisonCats[index], layout.placements[index], sceneWidth, elapsed)
        cat.root.position.x = motion.left
        cat.setFacingLeft(motion.facingLeft)
      })
    }
    function resize() {
      const width = Math.max(1, host.value.clientWidth)
      const height = Math.max(1, host.value.clientHeight)
      app.renderer.resize(width, height, window.devicePixelRatio || 1)
      sceneWidth = width
      layout = comparisonLayout(width, height)
      ground.clear()
      for (const line of layout.lines) ground.moveTo(0, line.y).lineTo(width, line.y)
      ground.stroke({ color: 0x64748b, alpha: 0.3, width: 1 })
      cats.forEach((cat, index) => {
        const placement = layout.placements[index]
        cat.root.scale.set(placement.scale)
        cat.root.position.set(placement.left, placement.top - 200 * placement.scale)
      })
      positionCats()
      app.render()
    }
    media = matchMedia('(prefers-reduced-motion: reduce)')
    app.ticker.add((ticker) => {
      if (!media.matches) elapsed += ticker.deltaMS / 1000
      positionCats()
      for (const cat of cats) cat.update(ticker.deltaMS / 1000, media.matches)
    })
    sync = () => {
      if (document.hidden || media.matches) {
        app.stop()
        for (const cat of cats) cat.update(0, media.matches)
        positionCats()
        app.render()
      } else app.start()
    }
    document.addEventListener('visibilitychange', sync)
    media.addEventListener('change', sync)
    observer = new ResizeObserver(resize)
    observer.observe(host.value)
    resize()
    loading.value = false
    sync()
  } catch (reason) {
    cleanup()
    if (!disposed) {
      error.value = 'Le rendu PIXI n’a pas pu démarrer sur cet appareil.'
      console.error('PixiJS comparison:', reason)
    }
  }
})
onBeforeUnmount(() => {
  disposed = true
  cleanup()
})
</script>

<template>
  <div ref="host" class="relative h-full min-h-0 w-full overflow-hidden [&_canvas]:block">
    <p
      v-if="error"
      role="alert"
      class="absolute inset-0 grid place-items-center p-4 text-center text-rose-200"
    >
      {{ error }}
    </p>
    <p
      v-else-if="loading"
      role="status"
      class="absolute inset-0 grid place-items-center text-sm text-slate-300"
    >
      Préparation des cinquante chats PIXI…
    </p>
  </div>
</template>
