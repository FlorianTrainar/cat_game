<script setup>
import GameLayout from '@/components/ui/layout/GameLayout.vue'
import catCharacter from '@/assets/img/cat-character.svg'
</script>

<template>
  <main class="h-full min-h-0 overflow-hidden">
    <GameLayout>
      <template #screen>
        <div class="grid h-full place-items-center bg-slate-800 p-8">
          <img :src="catCharacter" alt="Personnage chat" class="max-h-full w-2/3 object-contain" />
        </div>
      </template>
      <template #panel>
        <div class="p-6">
          <h1 class="font-dynapuff">Cat Game</h1>
          <p class="mt-3 text-slate-300">Une nouvelle aventure commence ici.</p>
        </div>
      </template>
    </GameLayout>
  </main>
</template>
