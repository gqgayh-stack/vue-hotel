import { createRouter, createWebHashHistory } from 'vue-router'
import { session } from './session'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      alias: '/index.html',
      name: 'home',
      component: () => import('./views/HomeView.vue'),
      meta: { title: 'HOTEL' },
    },
    {
      path: '/login',
      alias: '/login.html',
      name: 'login',
      component: () => import('./views/LoginView.vue'),
      meta: { title: 'Вход' },
    },
    {
      path: '/add-booking',
      alias: '/addBooking.html',
      name: 'add-booking',
      component: () => import('./views/AddBookingView.vue'),
      meta: { title: 'Заявка на бронирование номера' },
    },
    {
      path: '/category',
      alias: '/category.html',
      name: 'category',
      component: () => import('./views/CategoryView.vue'),
      meta: { title: 'Категория номера' },
    },
    {
      path: '/booking',
      alias: '/booking.html',
      name: 'booking',
      component: () => import('./views/GuestBookingView.vue'),
      props: (route) => ({ code: typeof route.query.code === 'string' ? route.query.code : '' }),
      meta: { title: 'Бронирование' },
    },
    {
      path: '/admin',
      alias: ['/manage', '/manage.html'],
      name: 'manage',
      component: () => import('./views/ManageView.vue'),
      meta: { title: 'Управление отелем', requiresSession: true },
    },
    {
      path: '/admin/booking',
      name: 'admin-booking',
      component: () => import('./views/BookingView.vue'),
      props: { editable: true },
      meta: { title: 'Редактирование заявки', requiresSession: true },
    },
    {
      path: '/admin/add-manager',
      alias: ['/add-manager', '/addManager.html'],
      name: 'add-manager',
      component: () => import('./views/AddManagerView.vue'),
      meta: { title: 'Добавление менеджера', requiresSession: true, requiresAdmin: true },
    },
    {
      path: '/admin/add-price',
      alias: ['/add-price', '/addPrice.html'],
      name: 'add-price',
      component: () => import('./views/AddPriceView.vue'),
      meta: { title: 'Добавление прайса', requiresSession: true, requiresAdmin: true },
    },
  ],
})

router.beforeEach((to) => {
  if (to.meta.requiresSession && !session.token) return { name: 'login' }
  if (to.meta.requiresAdmin && session.role !== 'admin') return { name: 'manage' }
  if (to.name === 'login' && session.token) return { name: 'manage' }
})

router.afterEach((to) => {
  document.title = to.meta.title || 'HOTEL'
})

export default router
