<script setup>
import { computed, useId } from 'vue'
import { useCharacterGaze } from '@/composables/useCharacterGaze'
import { catGazeDirections } from '@/characters/catGaze'
import { useCharacterBlink } from '@/composables/useCharacterBlink'
import { createCatArtwork } from '@/characters/catArtwork'
import {
  catAnimations,
  walkingPaws,
  walkingJoints,
  walkingTail,
  lyingPose,
} from '@/characters/catAnimations'

const props = defineProps({
  animation: {
    type: String,
    default: 'stand',
    validator: (value) => catAnimations.includes(value),
  },
  furColor: { type: String, default: '#ff9955' },
  innerEarColor: { type: String, default: '#ffaaaa' },
  eyeColor: { type: String, default: '#6fddc4' },
  facingLeft: { type: Boolean, default: false },
  staring: { type: Boolean, default: false },
  gazeDirection: {
    type: String,
    default: 'center',
    validator: (value) => catGazeDirections.some((item) => item.key === value),
  },
  speed: { type: Number, default: 1 },
  animationOffset: { type: Number, default: 0 },
  label: { type: String, default: 'Chat animé' },
})
const blinking = useCharacterBlink()
const gaze = useCharacterGaze(
  () => props.staring,
  () => props.gazeDirection,
)
const prefix = `cat-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
const { definitions, sideTransform, tailTransform } = createCatArtwork(prefix)
const part = (name) => `#${prefix}-part-${name}`
const { hip, ankle } = walkingJoints
const backPaws = walkingPaws.filter((paw) => paw.layer === 'back')
const frontPaws = walkingPaws.filter((paw) => paw.layer === 'front')
const appearance = computed(() => ({
  '--cat-animation-offset': `${-Math.max(0, props.animationOffset)}s`,
  '--cat-look-x': `${gaze.value.x}px`,
  '--cat-look-y': `${gaze.value.y}px`,
  '--cat-eye-open': blinking.value ? 'none' : 'inline',
  '--cat-eye-closed': blinking.value ? 'inline' : 'none',
  '--cat-fur': props.furColor,
  '--cat-inner-ear': props.innerEarColor,
  '--cat-eyes': props.eyeColor,
  '--tail-angle': `${walkingTail.amplitude}deg`,
  '--tail-duration': `${walkingTail.duration / Math.max(0.1, props.speed)}s`,
  '--walk-duration': `${1 / Math.max(0.1, props.speed)}s`,
  '--breath-duration': `${4 / Math.max(0.1, props.speed)}s`,
}))
</script>

<template>
  <svg
    viewBox="0 200 850 850"
    role="img"
    :aria-label="label"
    :style="appearance"
    class="cat-character"
    :class="[`cat-character--${animation}`, { 'cat-character--blinking': blinking }]"
  >
    <defs v-html="definitions" />
    <use v-if="animation === 'stand'" :href="part('seated')" />
    <g
      v-else-if="animation === 'walk'"
      :transform="facingLeft ? 'translate(850 0) scale(-1 1)' : undefined"
    >
      <g :transform="sideTransform">
        <g
          v-for="paw in backPaws"
          :key="paw.key"
          :transform="`translate(${paw.x} ${paw.y}) scale(${paw.scale})`"
          opacity="0.75"
        >
          <g
            class="cat-paw"
            :style="{ '--paw-delay': `calc(var(--walk-duration) * ${paw.phase})` }"
          >
            <use :href="part('leg')" :transform="`translate(${-hip.x} ${-hip.y})`" />
            <g :transform="`translate(${ankle.x - hip.x} ${ankle.y - hip.y})`">
              <g class="cat-foot">
                <use :href="part('foot')" :transform="`translate(${-ankle.x} ${-ankle.y})`" />
              </g>
            </g>
          </g>
        </g>
        <use :href="part('belly')" />
        <g
          v-for="paw in frontPaws"
          :key="paw.key"
          :transform="`translate(${paw.x} ${paw.y}) scale(${paw.scale})`"
        >
          <g
            class="cat-paw"
            :style="{ '--paw-delay': `calc(var(--walk-duration) * ${paw.phase})` }"
          >
            <use :href="part('leg')" :transform="`translate(${-hip.x} ${-hip.y})`" />
            <g :transform="`translate(${ankle.x - hip.x} ${ankle.y - hip.y})`">
              <g class="cat-foot">
                <use :href="part('foot')" :transform="`translate(${-ankle.x} ${-ankle.y})`" />
              </g>
            </g>
          </g>
        </g>
        <g :transform="`translate(${walkingTail.x} ${walkingTail.y})`">
          <g class="cat-tail">
            <use
              :href="part('tail')"
              :transform="`translate(${-walkingTail.x} ${-walkingTail.y}) ${tailTransform}`"
            />
          </g>
        </g>
      </g>
    </g>
    <g v-else :transform="lyingPose.body" data-cat-pose="lying">
      <use :href="part('belly')" />
      <g :transform="lyingPose.leg">
        <use :href="part('leg')" />
        <use :href="part('foot')" :transform="lyingPose.foot" />
      </g>
      <use :href="part('tail')" :transform="lyingPose.tail" />
    </g>
    <g class="cat-head">
      <use :href="part('head')" />
    </g>
  </svg>
</template>

<style scoped>
.cat-character {
  display: block;
  width: 100%;
  height: 100%;
}
.cat-head {
  transform-box: fill-box;
  transform-origin: center bottom;
  animation: cat-breathe var(--breath-duration) ease-in-out infinite;
  animation-delay: calc(var(--breath-duration) * -0.1 + var(--cat-animation-offset));
}
.cat-paw {
  transform-origin: 0 0;
  animation: cat-walk var(--walk-duration) ease-in-out infinite;
  animation-delay: calc(var(--paw-delay) + var(--cat-animation-offset));
}
.cat-tail {
  transform-origin: 0 0;
  animation: cat-tail-sway var(--tail-duration) ease-in-out infinite;
  animation-delay: var(--cat-animation-offset);
}
.cat-foot {
  transform-origin: 0 0;
  animation: cat-foot-compensate var(--walk-duration) ease-in-out infinite;
  animation-delay: calc(var(--paw-delay) + var(--cat-animation-offset));
}
@keyframes cat-tail-sway {
  0%,
  100% {
    transform: rotate(calc(0deg - var(--tail-angle)));
  }
  50% {
    transform: rotate(var(--tail-angle));
  }
}
@keyframes cat-breathe {
  0%,
  100% {
    transform: translateY(0) rotate(-0.3deg);
  }
  50% {
    transform: translateY(-0.6%) rotate(0.3deg);
  }
}
@keyframes cat-walk {
  0%,
  100% {
    transform: rotate(-18deg);
  }
  50% {
    transform: rotate(18deg);
  }
}
/* Opposite angles with the same timing keep the foot parallel to the ground. */
@keyframes cat-foot-compensate {
  0%,
  100% {
    transform: rotate(18deg);
  }
  50% {
    transform: rotate(-18deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .cat-character {
    --cat-look-duration: 0ms;
  }
  .cat-head,
  .cat-paw,
  .cat-foot,
  .cat-tail {
    animation: none;
  }
}
</style>
