import { createRouter, createWebHashHistory } from 'vue-router'
import { session } from './session'
import HomeView from './views/HomeView.vue'
import LoginView from './views/LoginView.vue'
import AddBookingView from './views/AddBookingView.vue'
import CategoryView from './views/CategoryView.vue'
import GuestBookingView from './views/GuestBookingView.vue'
import ManageView from './views/ManageView.vue'
import BookingView from './views/BookingView.vue'
import AddManagerView from './views/AddManagerView.vue'
import AddPriceView from './views/AddPriceView.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      alias: '/index.html',
      name: 'home',
      component: HomeView,
      meta: { title: 'HOTEL' },
    },
    {
      path: '/login',
      alias: '/login.html',
      name: 'login',
      component: LoginView,
      meta: { title: 'Вход' },
    },
    {
      path: '/add-booking',
      alias: '/addBooking.html',
      name: 'add-booking',
      component: AddBookingView,
      meta: { title: 'Заявка на бронирование номера' },
    },
    {
      path: '/category',
      alias: '/category.html',
      name: 'category',
      component: CategoryView,
      meta: { title: 'Категория номера' },
    },
    {
      path: '/booking',
      alias: '/booking.html',
      name: 'booking',
      component: GuestBookingView,
      props: (route) => ({ code: typeof route.query.code === 'string' ? route.query.code : '' }),
      meta: { title: 'Бронирование' },
    },
    {
      path: '/admin',
      alias: ['/manage', '/manage.html'],
      name: 'manage',
      component: ManageView,
      meta: { title: 'Управление отелем', requiresSession: true },
    },
    {
      path: '/admin/booking',
      name: 'admin-booking',
      component: BookingView,
      props: (route) => ({ editable: true, id: typeof route.query.id === 'string' ? route.query.id : '' }),
      meta: { title: 'Редактирование заявки', requiresSession: true },
    },
    {
      path: '/admin/add-manager',
      alias: ['/add-manager', '/addManager.html'],
      name: 'add-manager',
      component: AddManagerView,
      meta: { title: 'Добавление менеджера', requiresSession: true, requiresAdmin: true },
    },
    {
      path: '/admin/add-price',
      alias: ['/add-price', '/addPrice.html'],
      name: 'add-price',
      component: AddPriceView,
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
