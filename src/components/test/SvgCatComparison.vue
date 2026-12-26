<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import CatCharacter from '@/components/characters/CatCharacter.vue'
import { comparisonCats, comparisonLayout } from './comparisonCats'

const host = ref(null)
const columns = ref(2)
const rows = ref(5)
let observer
onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    const layout = comparisonLayout(entry.contentRect.width, entry.contentRect.height)
    columns.value = layout.columns
    rows.value = layout.rows
  })
  observer.observe(host.value)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div
    ref="host"
    class="grid h-full min-h-0 w-full gap-2"
    :style="{
      gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
    }"
    aria-label="Comparaison SVG : dix chats animés"
  >
    <CatCharacter
      v-for="cat in comparisonCats"
      :key="cat.id"
      v-bind="cat"
      :label="`Chat ${cat.id}, ${cat.animation}`"
      class="min-h-0 min-w-0"
    />
  </div>
</template>
