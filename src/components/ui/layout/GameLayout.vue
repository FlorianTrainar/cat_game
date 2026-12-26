<script setup>
import { computed, onBeforeUnmount, reactive, ref, useSlots, watch } from 'vue'

const props = defineProps({
  showCategoryNav: {
    type: Boolean,
    default: false,
  },
  categories: {
    type: Array,
    default: () => [],
  },
  activeCategoryIndex: {
    type: Number,
    default: 0,
  },
  animateCategoryScreen: {
    type: Boolean,
    default: false,
  },
  animateCategoryPanel: {
    type: Boolean,
    default: false,
  },
  animateCategoryFullPanel: {
    type: Boolean,
    default: false,
  },
})

const emit = defineEmits(['select-category', 'select-relative-category'])
const slots = useSlots()

const hasFullPanel = computed(() => Boolean(slots.fullPanel))
const canShowCategoryNav = computed(() => props.showCategoryNav && props.categories.length > 0)
const categoryMenu = ref(null)
const categoryTransitionDirection = ref('next')
const categoryTransitionName = computed(() =>
  categoryTransitionDirection.value === 'previous'
    ? 'game-layout-category-previous'
    : 'game-layout-category-next',
)
const isCategoryAnimating = ref(false)
let categoryAnimationTimeout = null
const shouldAnimateCategory = computed(
  () => props.animateCategoryScreen || props.animateCategoryPanel || props.animateCategoryFullPanel,
)
const categoryAnimationClass = computed(() => [
  categoryTransitionName.value,
  isCategoryAnimating.value ? 'game-layout-category-motion--active' : '',
])

const swipe = reactive({
  active: false,
  pointerId: null,
  startX: 0,
  startY: 0,
})

const startSwipeAt = (x, y, pointerId = null) => {
  if (!canShowCategoryNav.value) return
  swipe.active = true
  swipe.pointerId = pointerId
  swipe.startX = x
  swipe.startY = y
}

const endSwipeAt = (x, y, pointerId = null) => {
  if (!swipe.active || swipe.pointerId !== pointerId) return

  const deltaX = x - swipe.startX
  const deltaY = y - swipe.startY

  swipe.active = false
  swipe.pointerId = null

  if (Math.abs(deltaX) < 42 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return

  selectRelativeCategory(deltaX < 0 ? 1 : -1)
}

const selectCategory = (index) => {
  categoryTransitionDirection.value = index < props.activeCategoryIndex ? 'previous' : 'next'
  emit('select-category', index)
  categoryMenu.value?.removeAttribute('open')
}

const selectRelativeCategory = (direction) => {
  categoryTransitionDirection.value = direction < 0 ? 'previous' : 'next'
  emit('select-relative-category', direction)
}

const startPointerSwipe = (event) => {
  if (event.pointerType !== 'pen') return

  startSwipeAt(event.clientX, event.clientY, event.pointerId)
}

const endPointerSwipe = (event) => {
  endSwipeAt(event.clientX, event.clientY, event.pointerId)
}

const startTouchSwipe = (event) => {
  const touch = event.changedTouches[0]

  if (!touch) return

  startSwipeAt(touch.clientX, touch.clientY)
}

const endTouchSwipe = (event) => {
  const touch = event.changedTouches[0]

  if (!touch) return

  endSwipeAt(touch.clientX, touch.clientY)
}

const cancelPointerSwipe = (event) => {
  if (event.pointerId !== swipe.pointerId) return

  swipe.active = false
  swipe.pointerId = null
}

const cancelTouchSwipe = () => {
  swipe.active = false
  swipe.pointerId = null
}

watch(
  () => props.activeCategoryIndex,
  (nextIndex, previousIndex) => {
    if (nextIndex === previousIndex || !shouldAnimateCategory.value) return

    window.clearTimeout(categoryAnimationTimeout)
    isCategoryAnimating.value = false

    requestAnimationFrame(() => {
      isCategoryAnimating.value = true
      categoryAnimationTimeout = window.setTimeout(() => {
        isCategoryAnimating.value = false
      }, 190)
    })
  },
)

onBeforeUnmount(() => {
  window.clearTimeout(categoryAnimationTimeout)
})
</script>

<template>
  <section class="relative h-full min-h-0 w-full overflow-hidden rounded-xl bg-slate-950/50">
    <div v-if="$slots.overlay" class="pointer-events-none absolute inset-x-2 top-2 z-50">
      <slot name="overlay" />
    </div>
    <details v-if="canShowCategoryNav" ref="categoryMenu" class="absolute left-2 top-2 z-50">
      <summary
        class="grid size-10 cursor-pointer list-none place-items-center rounded-md bg-slate-950/50 text-slate-100 backdrop-blur-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 [&::-webkit-details-marker]:hidden"
        aria-label="Choisir une catégorie"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          class="size-6"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </summary>
      <nav
        class="mt-1 grid min-w-44 gap-1 rounded-md border border-slate-700 bg-slate-950/95 p-1.5 text-sm text-slate-100 shadow-xl backdrop-blur-sm"
        aria-label="Catégories"
      >
        <button
          v-for="(category, index) in categories"
          :key="category.key ?? category.value ?? index"
          type="button"
          class="rounded px-3 py-2 text-left font-bold transition-colors duration-150 motion-reduce:transition-none"
          :class="
            index === activeCategoryIndex
              ? 'bg-lime-400 text-slate-950'
              : 'focus-visible:bg-slate-800 focus-visible:outline-none'
          "
          :aria-current="index === activeCategoryIndex ? 'page' : undefined"
          @click="selectCategory(index)"
        >
          {{ category.label }}
        </button>
      </nav>
    </details>

    <div v-if="!hasFullPanel" class="absolute inset-0 min-h-0 min-w-0 overflow-hidden">
      <div
        class="absolute inset-0 min-h-0 min-w-0"
        :class="animateCategoryScreen ? categoryAnimationClass : null"
      >
        <slot name="screen" />
      </div>
      <div v-if="$slots['screen-menu']" class="pointer-events-none absolute inset-x-0 bottom-0 z-40">
        <slot name="screen-menu" />
      </div>
    </div>

    <section
      v-if="hasFullPanel"
      class="absolute inset-0 grid min-h-0 min-w-0 touch-pan-y overflow-x-hidden overflow-y-auto overscroll-contain px-px py-0.5 text-slate-50"
      @pointerdown="startPointerSwipe"
      @pointerup="endPointerSwipe"
      @pointercancel="cancelPointerSwipe"
      @touchstart.passive="startTouchSwipe"
      @touchend.passive="endTouchSwipe"
      @touchcancel="cancelTouchSwipe"
    >
      <div
        class="grid min-h-full min-w-0 content-start"
        :class="animateCategoryFullPanel ? categoryAnimationClass : null"
      >
        <slot name="fullPanel" />
      </div>
    </section>

    <footer
      v-if="$slots.panel && !hasFullPanel"
      class="absolute inset-x-0 bottom-0 z-30 flex max-h-[50%] min-h-0 min-w-0 touch-pan-y flex-col gap-2 overflow-x-hidden overflow-y-auto overscroll-contain border-t border-slate-700/50 bg-slate-950/90 text-slate-50"
      @pointerdown="startPointerSwipe"
      @pointerup="endPointerSwipe"
      @pointercancel="cancelPointerSwipe"
      @touchstart.passive="startTouchSwipe"
      @touchend.passive="endTouchSwipe"
      @touchcancel="cancelTouchSwipe"
    >
      <div
        class="flex min-w-0 shrink-0 flex-col gap-2"
        :class="animateCategoryPanel ? categoryAnimationClass : null"
      >
        <slot name="panel" />
      </div>
    </footer>
  </section>
</template>

<style scoped>
.game-layout-category-motion--active {
  animation-duration: 180ms;
  animation-timing-function: ease;
  animation-fill-mode: both;
}

.game-layout-category-next.game-layout-category-motion--active {
  animation-name: game-layout-category-next-motion;
}

.game-layout-category-previous.game-layout-category-motion--active {
  animation-name: game-layout-category-previous-motion;
}

@keyframes game-layout-category-next-motion {
  0% {
    opacity: 0.72;
    transform: translateX(1rem);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes game-layout-category-previous-motion {
  0% {
    opacity: 0.72;
    transform: translateX(-1rem);
  }

  100% {
    opacity: 1;
    transform: translateX(0);
  }
}
@media (prefers-reduced-motion: reduce) {
  .game-layout-category-motion--active {
    animation: none;
  }
}
</style>
