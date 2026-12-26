<script setup>
import { RouterView } from 'vue-router'
import AppNavigation from '@/components/ui/navigation/AppNavigation.vue'
</script>

<template>
  <div
    class="mx-auto grid h-[100svh] max-w-7xl grid-rows-[auto_minmax(0,1fr)] overflow-hidden bg-slate-950 text-slate-50 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
  >
    <AppNavigation />
    <RouterView />
  </div>
</template>
