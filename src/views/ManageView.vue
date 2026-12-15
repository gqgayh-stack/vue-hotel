<script>
import { apiBase } from '../apiConfig'
import { session, onSessionChange } from '../session'

export default {
  data() {
    return {
      session: { ...session },
      bookings: [],
      managers: [],
      prices: [],
      loading: true,
      error: '',
    }
  },
  mounted() {
    onSessionChange((next) => {
      this.session = next
    })
    this.loadData()
  },
  computed: {
    isAdmin() {
      return this.session.role === 'admin'
    },
    roleLabel() {
      return this.isAdmin ? 'Администратор' : 'Менеджер'
    },
  },
  methods: {
    async getData(path) {
      const response = await fetch(apiBase + path, {
        headers: { Accept: 'application/json', Authorization: `Bearer ${this.session.token}` },
        signal: AbortSignal.timeout(12000),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok || body?.error) {
        throw new Error(body?.error?.message || `Не удалось загрузить данные (HTTP ${body?.error?.code ?? response.status}).`)
      }
      const data = body?.data ?? body
      return Array.isArray(data) ? data : data?.data ?? data?.items ?? []
    },
    async loadData() {
      this.loading = true
      this.error = ''
      try {
        const requests = [this.getData('/booking')]
        if (this.isAdmin) requests.push(this.getData('/user'), this.getData('/price'))
        const results = await Promise.all(requests)
        this.bookings = results[0]
        if (this.isAdmin) {
          this.managers = results[1]
          this.prices = results[2]
        }
      } catch (error) {
        this.error = error.message || 'Не удалось загрузить данные с сервера.'
      } finally {
        this.loading = false
      }
    },
    bookingStatus(booking) {
      const status = booking.booking_status?.name ?? booking.status?.name ?? booking.status ?? booking.booking_status
      if (status == null || status === '') return '—'
      return { 1: 'Ожидание', 2: 'Согласована', 3: 'Отклонена' }[status] ?? status
    },
    fullName(user) {
      return [user.surname, user.name, user.patronymic].filter(Boolean).join(' ') || '—'
    },
    categoryName(item) {
      return item.room_category?.name ?? item.category?.name ?? item.room_category ?? item.category ?? '—'
    },
    date(value) {
      if (!value) return '—'
      const [year, month, day] = String(value).slice(0, 10).split('-')
      return year && month && day ? `${day}.${month}.${year}` : value
    },
  },
}
</script>

<template>
  <div class="container my-2">
    <div class="alert alert-info mt-4 mb-0" role="status">
      Роль: <strong>{{ roleLabel }}</strong><span v-if="session.login"> ({{ session.login }})</span>
    </div>

    <section class="py-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Управление заявками на бронирование</h2>
        <button class="btn btn-outline-primary" :disabled="loading" @click="loadData">Обновить</button>
      </div>
      <p v-if="loading" role="status">Загружаем данные…</p>
      <p v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
      <div v-else class="table-responsive">
        <table class="table">
          <thead><tr><th>#</th><th>Код</th><th>Статус</th><th>Дата заезда</th><th>Дата отъезда</th><th>Категория номера</th><th></th></tr></thead>
          <tbody>
            <tr v-for="(booking, index) in bookings" :key="booking.id ?? booking.code ?? index">
              <td>{{ booking.id ?? index + 1 }}</td><td>{{ booking.code ?? '—' }}</td><td>{{ bookingStatus(booking) }}</td>
              <td>{{ date(booking.arr_date) }}</td><td>{{ date(booking.dep_date) }}</td><td>{{ categoryName(booking) }}</td>
              <td><RouterLink :to="{ name: 'admin-booking', query: { id: booking.id } }" class="btn btn-primary btn-sm">Редактировать</RouterLink></td>
            </tr>
            <tr v-if="!bookings.length"><td colspan="7" class="text-center">Заявок нет.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <template v-if="isAdmin">
      <hr>
      <section class="py-5">
        <div class="mb-4 d-flex justify-content-between align-items-center"><h2>Управление менеджерами</h2><RouterLink :to="{ name: 'add-manager' }" class="btn btn-sm btn-success">Добавить менеджера</RouterLink></div>
        <table class="table"><thead><tr><th>#</th><th>ФИО</th><th>Логин</th><th>Статус</th><th>Фото</th></tr></thead>
          <tbody><tr v-for="(manager, index) in managers" :key="manager.id ?? manager.login ?? index">
            <td>{{ manager.id ?? index + 1 }}</td><td>{{ fullName(manager) }}</td><td>{{ manager.login ?? '—' }}</td><td>{{ manager.status ?? '—' }}</td>
            <td><img v-if="manager.photo_file" :src="manager.photo_file" class="img-thumbnail" width="80" alt="Фото менеджера"></td>
          </tr><tr v-if="!managers.length"><td colspan="5" class="text-center">Менеджеров нет.</td></tr></tbody>
        </table>
      </section>
      <hr>
      <section class="py-5">
        <div class="mb-4 d-flex justify-content-between align-items-center"><h2>Управление прайсами</h2><RouterLink :to="{ name: 'add-price' }" class="btn btn-sm btn-success">Добавить прайс</RouterLink></div>
        <table class="table"><thead><tr><th>#</th><th>Код</th><th>Категория номера</th><th>Дата начала действия</th><th>Цена за номер в день</th></tr></thead>
          <tbody><tr v-for="(price, index) in prices" :key="price.id ?? price.code ?? index">
            <td>{{ price.id ?? index + 1 }}</td><td>{{ price.code ?? '—' }}</td><td>{{ categoryName(price) }}</td><td>{{ date(price.start_date) }}</td><td>{{ price.value ?? '—' }}</td>
          </tr><tr v-if="!prices.length"><td colspan="5" class="text-center">Прайсов нет.</td></tr></tbody>
        </table>
      </section>
    </template>
  </div>
</template>
