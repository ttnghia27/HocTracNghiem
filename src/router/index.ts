import { createRouter, createWebHashHistory } from 'vue-router'
import DashboardView from '@/views/DashboardView.vue'
import ManageTopicView from '@/views/ManageTopicView.vue'
import QuizView from '@/views/QuizView.vue'
import ResultView from '@/views/ResultView.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: DashboardView,
    },
    {
      path: '/topics/:id/manage',
      name: 'manage-topic',
      component: ManageTopicView,
      props: true,
    },
    {
      path: '/topics/:id/quiz',
      name: 'quiz',
      component: QuizView,
      props: true,
    },
    {
      path: '/topics/:id/result',
      name: 'result',
      component: ResultView,
      props: true,
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

export default router
