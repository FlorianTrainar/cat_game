<script setup>
import { RouterLink } from 'vue-router'

const links = [
  { name: 'home', label: 'Home', icon: 'M3 10.5 12 3l9 7.5M5 9v12h5v-7h4v7h5V9' },
  {
    name: 'test',
    label: 'Test',
    icon: 'M9 3h6M10 3v7L4 20a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1l-6-10V3M8 14h8',
  },
]
</script>

<template>
  <nav
    aria-label="Navigation principale"
    class="flex justify-center gap-2 border-b border-slate-800 p-2"
  >
    <RouterLink
      v-for="link in links"
      :key="link.name"
      :to="{ name: link.name }"
      :aria-label="link.label"
      :title="link.label"
      class="grid size-10 place-items-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 motion-reduce:transition-none"
      exact-active-class="bg-slate-800 !text-sky-300"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="1.75"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="size-5"
        aria-hidden="true"
      >
        <path :d="link.icon" />
      </svg>
    </RouterLink>
  </nav>
</template>
