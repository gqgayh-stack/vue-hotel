<script>
import { apiBase } from '../apiConfig'
import { session } from '../session'

export default {
  props: { editable: Boolean, id: { type: String, default: '' } },
  data() {
    return { booking: null, status: '', loading: true, saving: false, error: '', saved: false }
  },
  async mounted() {
    if (!this.id) {
      this.error = 'Не указан номер заявки.'
      this.loading = false
      return
    }
    try {
      const bookings = await this.request('/booking')
      this.booking = bookings.find(item => String(item.id) === String(this.id)) ?? null
      if (!this.booking) throw new Error('Заявка не найдена.')
      const current = this.booking.booking_status_id ?? this.booking.booking_status?.id ?? this.booking.status?.id ?? this.booking.status
      this.status = current == null ? '' : String(current)
    } catch (error) {
      this.error = error.message
    } finally {
      this.loading = false
    }
  },
  methods: {
    async request(path, payload) {
      const response = await fetch(apiBase + path, {
        method: payload === undefined ? 'GET' : 'PATCH',
        headers: {
          Accept: 'application/json',
          ...(payload === undefined ? {} : { 'Content-Type': 'application/json' }),
          Authorization: `Bearer ${session.token}`,
        },
        ...(payload === undefined ? {} : { body: JSON.stringify(payload) }),
        signal: AbortSignal.timeout(12000),
      })
      const body = await response.json().catch(() => null)
      if (!response.ok || body?.error) throw new Error(body?.error?.message || `Ошибка сервера (HTTP ${body?.error?.code ?? response.status}).`)
      return body?.data ?? body
    },
    async saveStatus() {
      if (!this.booking || !this.status || this.saving) return
      this.saving = true
      this.error = ''
      this.saved = false
      try {
        await this.request(`/booking/${encodeURIComponent(this.booking.id)}`, { booking_status_id: this.status })
        this.booking.booking_status_id = this.status
        this.saved = true
      } catch (error) {
        this.error = error.message
      } finally {
        this.saving = false
      }
    },
    categoryName() {
      const category = this.booking?.room_category
      return category?.name ?? category ?? '—'
    },
    statusName() {
      const status = this.booking?.booking_status?.name ?? this.booking?.status?.name ?? this.booking?.status
      return { 1: 'Ожидание', 2: 'Согласована', 3: 'Отклонена' }[status] ?? status ?? '—'
    },
  },
}
</script>

<template>
  <div class="container w-75 border bg-light mt-5">
    <section class="p-5">
      <h2>Заявка на бронирование номера</h2>
      <p v-if="loading" role="status">Загружаем заявку…</p>
      <p v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
      <template v-else-if="booking">
        <div class="badge bg-primary"><h2>{{ booking.code }}</h2></div>
        <div class="my-2"><b>Категория номера:</b> {{ categoryName() }}</div>
        <div class="my-2"><b>Дата заезда:</b> {{ booking.arr_date ?? '—' }}</div>
        <div class="my-2"><b>Дата отъезда:</b> {{ booking.dep_date ?? '—' }}</div>
        <div class="my-2"><b>Статус:</b> {{ statusName() }}</div>
        <div class="my-2" v-if="booking.email"><b>Email:</b> {{ booking.email }}</div>
        <div class="my-2" v-if="booking.phone"><b>Телефон:</b> {{ booking.phone }}</div>
        <div class="my-2" v-if="booking.city"><b>Город:</b> {{ booking.city }}</div>
        <div v-if="booking.guests?.length" class="row mt-4">
          <div v-for="(guest, index) in booking.guests" :key="guest.id ?? index" class="col-12 col-md-6">
            <div class="card mb-4 h-100"><div class="card-header">Гость №{{ index + 1 }}</div><div class="card-body">
              <div><b>ФИО:</b> {{ [guest.surname, guest.name, guest.patronymic].filter(Boolean).join(' ') }}</div>
              <div v-if="guest.birthday"><b>Дата рождения:</b> {{ guest.birthday }}</div>
              <div v-if="guest.gender"><b>Пол:</b> {{ guest.gender }}</div>
              <div v-if="guest.document_type?.name || guest.document_type"><b>Тип документа:</b> {{ guest.document_type?.name ?? guest.document_type }}</div>
              <div v-if="guest.document_number"><b>Номер документа:</b> {{ guest.document_number }}</div>
            </div></div>
          </div>
        </div>
        <form v-if="editable" @submit.prevent="saveStatus" class="mt-3">
          <label for="booking-status" class="form-label"><b>Статус заявки:</b></label>
          <select id="booking-status" v-model="status" required class="form-select">
            <option disabled value="">Статус заявки</option><option value="1">Ожидание</option><option value="2">Согласована</option><option value="3">Отклонена</option>
          </select>
          <button type="submit" class="btn btn-success mt-4" :disabled="saving">{{ saving ? 'Сохраняем…' : 'Сохранить' }}</button>
          <p v-if="saved" class="mt-3 mb-0 text-success" role="status">Статус обновлён.</p>
        </form>
      </template>
    </section>
  </div>
</template>
