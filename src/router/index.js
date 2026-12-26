import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/test', name: 'test', component: () => import('@/views/TestView.vue') },
    { path: '/:pathMatch(.*)*', redirect: { name: 'home' } },
  ],
})
