import { computed, onBeforeUnmount, onMounted, ref, toValue, watch } from 'vue'
import { catGazeDirections } from '@/characters/catGaze'

export function useCharacterGaze(staring = false, direction = 'center') {
  const wanderingDirection = ref('center')
  let timer
  let reducedMotion

  function schedule() {
    clearTimeout(timer)
    if (!reducedMotion || toValue(staring) || document.hidden || reducedMotion.matches) return
    timer = setTimeout(
      () => {
        const choices = catGazeDirections.filter((item) => item.key !== wanderingDirection.value)
        wanderingDirection.value = choices[Math.floor(Math.random() * choices.length)].key
        schedule()
      },
      1200 + Math.random() * 2400,
    )
  }

  onMounted(() => {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion.addEventListener('change', schedule)
    document.addEventListener('visibilitychange', schedule)
    schedule()
  })
  watch(() => toValue(staring), schedule)
  onBeforeUnmount(() => {
    clearTimeout(timer)
    reducedMotion?.removeEventListener('change', schedule)
    document.removeEventListener('visibilitychange', schedule)
  })

  return computed(() => {
    const key = toValue(staring) ? toValue(direction) : wanderingDirection.value
    return catGazeDirections.find((item) => item.key === key) ?? catGazeDirections[4]
  })
}
