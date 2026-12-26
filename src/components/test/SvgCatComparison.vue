<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from 'vue'
import CatCharacter from '@/components/characters/CatCharacter.vue'
import { comparisonCats, comparisonLayout, comparisonMotion } from './comparisonCats'

const host = ref(null)
const size = ref({ width: 1, height: 1 })
const layout = computed(() => comparisonLayout(size.value.width, size.value.height))
const nodes = []
const facings = ref(comparisonCats.map(() => false))
let frame
let elapsed = 0
let previousTime
let observer
let media

function positionCats() {
  comparisonCats.forEach((cat, index) => {
    const placement = layout.value.placements[index]
    const motion = media?.matches
      ? { left: placement.left, facingLeft: false }
      : comparisonMotion(cat, placement, size.value.width, elapsed)
    if (nodes[index]) nodes[index].style.transform = `translateX(${motion.left - placement.left}px)`
    if (facings.value[index] !== motion.facingLeft) facings.value[index] = motion.facingLeft
  })
}
function tick(time) {
  if (previousTime !== undefined) elapsed += (time - previousTime) / 1000
  previousTime = time
  positionCats()
  frame = requestAnimationFrame(tick)
}
function sync() {
  cancelAnimationFrame(frame)
  previousTime = undefined
  positionCats()
  if (!document.hidden && !media.matches) frame = requestAnimationFrame(tick)
}
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    size.value = { width: entry.contentRect.width, height: entry.contentRect.height }
  })
  observer.observe(host.value)
  media = matchMedia('(prefers-reduced-motion: reduce)')
  document.addEventListener('visibilitychange', sync)
  media.addEventListener('change', sync)
  sync()
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  document.removeEventListener('visibilitychange', sync)
  media?.removeEventListener('change', sync)
})
</script>

<template>
  <div
    ref="host"
    class="relative h-full min-h-0 w-full overflow-hidden"
    aria-label="Comparaison SVG : cinquante chats animés"
  >
    <div
      v-for="(line, index) in layout.lines"
      :key="index"
      aria-hidden="true"
      class="pointer-events-none absolute inset-x-0 border-t border-slate-500/30"
      :style="{ top: `${line.y}px` }"
    />
    <div
      v-for="(cat, index) in comparisonCats"
      :key="cat.id"
      :ref="(element) => (nodes[index] = element)"
      class="absolute"
      :style="{
        left: `${layout.placements[index].left}px`,
        top: `${layout.placements[index].top}px`,
        width: `${layout.placements[index].size}px`,
        height: `${layout.placements[index].size}px`,
        zIndex: layout.placements[index].z,
      }"
    >
      <CatCharacter
        v-bind="cat"
        :facing-left="facings[index]"
        :label="`Chat ${cat.id}, ${cat.animation}`"
      />
    </div>
  </div>
</template>
