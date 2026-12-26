import { onBeforeUnmount, onMounted, ref, toValue, watch } from 'vue'

export function useCharacterBlink(enabled = true) {
  const blinking = ref(false)
  let timer
  let reducedMotion

  function reset() {
    clearTimeout(timer)
    blinking.value = false
    if (!toValue(enabled) || document.hidden || reducedMotion.matches) return
    timer = setTimeout(
      () => {
        blinking.value = true
        timer = setTimeout(reset, 140)
      },
      3000 + Math.random() * 3000,
    )
  }

  onMounted(() => {
    reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    reducedMotion.addEventListener('change', reset)
    document.addEventListener('visibilitychange', reset)
    reset()
  })

  watch(
    () => toValue(enabled),
    () => {
      if (reducedMotion) reset()
    },
  )

  onBeforeUnmount(() => {
    clearTimeout(timer)
    reducedMotion?.removeEventListener('change', reset)
    document.removeEventListener('visibilitychange', reset)
  })

  return blinking
}
