<script setup>
import { ref } from 'vue'
import SvgCatComparison from './SvgCatComparison.vue'
import PixiCatComparison from './PixiCatComparison.vue'
import CatCharacter from '@/components/characters/CatCharacter.vue'
import GameLayout from '@/components/ui/layout/GameLayout.vue'
import { catGazeDirections } from '@/characters/catGaze'
import { catAnimations } from '@/characters/catAnimations'

const section = ref('animation')
const animation = ref('stand')
const animationCategory = ref('movement')
const staring = ref(false)
const gazeDirection = ref('center')
const furColor = ref('#ff9955')
const innerEarColor = ref('#ffaaaa')
const eyeColor = ref('#6fddc4')
</script>

<template>
  <GameLayout>
    <template #screen>
      <div
        class="grid h-full grid-rows-[minmax(0,1fr)] place-items-center bg-slate-800 px-4 pb-[min(12rem,30svh)] pt-4"
      >
        <SvgCatComparison v-if="section === 'svg'" />
        <PixiCatComparison v-else-if="section === 'pixi'" />
        <CatCharacter
          v-else
          :animation="animation"
          :staring="staring"
          :gaze-direction="gazeDirection"
          :fur-color="furColor"
          :inner-ear-color="innerEarColor"
          :eye-color="eyeColor"
          class="max-h-full max-w-lg"
        />
      </div>
    </template>
    <template #panel>
      <div class="space-y-4 p-4">
        <nav aria-label="Réglages du chat" class="flex flex-wrap gap-2">
          <button
            v-for="item in [
              { key: 'appearance', label: 'Apparence' },
              { key: 'animation', label: 'Animation' },
              { key: 'svg', label: 'SVG' },
              { key: 'pixi', label: 'PIXI' },
            ]"
            :key="item.key"
            type="button"
            :aria-pressed="section === item.key"
            class="rounded-lg px-4 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
            :class="
              section === item.key ? 'bg-sky-300 text-slate-950' : 'bg-slate-800 text-slate-200'
            "
            @click="section = item.key"
          >
            {{ item.label }}
          </button>
        </nav>
        <template v-if="section === 'animation'">
          <nav aria-label="Catégorie d’animation" class="flex gap-2">
            <button
              v-for="item in [
                { key: 'movement', label: 'Mouvement' },
                { key: 'gaze', label: 'Regard' },
              ]"
              :key="item.key"
              type="button"
              :aria-pressed="animationCategory === item.key"
              class="rounded px-3 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              :class="
                animationCategory === item.key ? 'bg-slate-700 text-sky-300' : 'text-slate-300'
              "
              @click="animationCategory = item.key"
            >
              {{ item.label }}
            </button>
          </nav>
          <fieldset v-if="animationCategory === 'movement'" class="flex flex-wrap gap-2">
            <legend class="mb-2 text-sm text-slate-300">Animation</legend>
            <button
              v-for="name in catAnimations"
              :key="name"
              type="button"
              :aria-pressed="animation === name"
              class="rounded-lg border px-4 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
              :class="
                animation === name
                  ? 'border-sky-300 bg-sky-300/10 text-sky-300'
                  : 'border-slate-600'
              "
              @click="animation = name"
            >
              {{ name }}
            </button>
          </fieldset>
          <fieldset v-else class="space-y-3">
            <legend class="mb-2 text-sm text-slate-300">Regard</legend>
            <label class="flex items-center gap-2 text-sm">
              <input v-model="staring" type="checkbox" class="size-4 accent-sky-300" />
              Staring — fixer une direction
            </label>
            <div
              v-if="staring"
              class="grid w-fit grid-cols-3 gap-1"
              role="group"
              aria-label="Direction du regard"
            >
              <button
                v-for="direction in catGazeDirections"
                :key="direction.key"
                type="button"
                :title="direction.label"
                :aria-label="direction.label"
                :aria-pressed="gazeDirection === direction.key"
                class="grid size-10 place-items-center rounded border text-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300"
                :class="
                  gazeDirection === direction.key
                    ? 'border-sky-300 bg-sky-300/10 text-sky-300'
                    : 'border-slate-600'
                "
                @click="gazeDirection = direction.key"
              >
                {{ direction.icon }}
              </button>
            </div>
            <p v-else class="text-sm text-slate-300">
              Wandering — le chat regarde autour de lui automatiquement.
            </p>
          </fieldset>
        </template>
        <fieldset v-else-if="section === 'appearance'" class="flex flex-wrap gap-4">
          <legend class="mb-2 text-sm text-slate-300">Couleurs</legend>
          <label class="flex items-center gap-2 text-sm"
            >Pelage <input v-model="furColor" type="color" class="h-9 w-10 cursor-pointer"
          /></label>
          <label class="flex items-center gap-2 text-sm"
            >Oreilles <input v-model="innerEarColor" type="color" class="h-9 w-10 cursor-pointer"
          /></label>
          <label class="flex items-center gap-2 text-sm"
            >Yeux <input v-model="eyeColor" type="color" class="h-9 w-10 cursor-pointer"
          /></label>
        </fieldset>
        <p v-else class="text-sm text-slate-300">
          50 chats · mêmes couleurs, poses et vitesses · {{ section === 'svg' ? 'SVG' : 'PIXI' }}
        </p>
      </div>
    </template>
  </GameLayout>
</template>
