<script>
import { guestRequest } from '../guestApi'

const documentTypes = {
  1: 'Паспорт гражданина РФ',
  2: 'Заграничный паспорт',
  3: 'Свидетельство о рождении',
}

const bookingStatuses = {
  1: 'Ожидание',
  2: 'Согласована',
  3: 'Отклонена',
}

export default {
  props: { code: { type: String, default: '' } },
  data() {
    return { booking: null, error: '', loading: Boolean(this.code) }
  },
  async mounted() {
    if (!this.code) return

    try {
      const booking = await guestRequest('/booking/' + encodeURIComponent(this.code))
      this.booking = booking.booking ?? booking
    } catch (error) {
      this.error = error.message
    } finally {
      this.loading = false
    }
  },
  methods: {
    bookingStatusLabel(booking) {
      const raw = booking.booking_status?.name ?? booking.status?.name ?? booking.status ?? booking.booking_status
      if (raw == null || raw === '') return ''
      return bookingStatuses[raw] ?? raw
    },
    guestFullName(guest) {
      return [guest.surname, guest.name, guest.patronymic].filter(Boolean).join(' ')
    },
    guestDocumentType(guest) {
      if (guest.document_type?.name) return guest.document_type.name
      if (typeof guest.document_type === 'string' && guest.document_type) return guest.document_type
      return documentTypes[guest.document_type_id] ?? guest.document_type_id ?? ''
    },
  },
}
</script>

<template>
  <div class="container w-75 border bg-light mt-5 mb-5">
    <section class="p-5">
      <div class="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
        <h2 class="mb-0">Заявка на бронирование номера</h2>
        <div v-if="booking" class="badge bg-primary">
          <h2 class="mb-0">{{ booking.code ?? code }}</h2>
        </div>
      </div>

      <p v-if="loading" role="status">Ищем заявку…</p>
      <p v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
      <template v-else-if="booking">
        <div v-if="booking.room_category" class="my-2">
          <b>Категория номера:</b> {{ booking.room_category.name ?? booking.room_category }}
        </div>
        <div v-if="booking.arr_date" class="my-2">
          <b>Дата заезда:</b> {{ booking.arr_date }}
        </div>
        <div v-if="booking.dep_date" class="my-2">
          <b>Дата отъезда:</b> {{ booking.dep_date }}
        </div>
        <div v-if="bookingStatusLabel(booking)" class="my-2">
          <b>Статус:</b> {{ bookingStatusLabel(booking) }}
        </div>
        <div v-if="booking.email" class="my-2">
          <b>Email:</b> {{ booking.email }}
        </div>
        <div v-if="booking.phone" class="my-2">
          <b>Телефон:</b> {{ booking.phone }}
        </div>
        <div v-if="booking.city" class="my-2">
          <b>Город:</b> {{ booking.city }}
        </div>

        <div v-if="booking.guests?.length" class="row mt-4">
          <div v-for="(guest, index) in booking.guests" :key="guest.id ?? index" class="col-12 col-md-6">
            <div class="card mb-4 h-100">
              <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                <h5 class="card-title mb-0">
                  Гость №{{ index + 1 }}
                </h5>
              </div>
              <div class="card-body">
                <div v-if="guestFullName(guest)"><b>ФИО: </b>{{ guestFullName(guest) }}</div>
                <div v-if="guest.birthday"><b>Дата рождения: </b>{{ guest.birthday }}</div>
                <div v-if="guest.gender"><b>Пол: </b>{{ guest.gender }}</div>
                <div v-if="guestDocumentType(guest)"><b>Тип документа: </b>{{ guestDocumentType(guest) }}</div>
                <div v-if="guest.document_number"><b>Номер документа: </b>{{ guest.document_number }}</div>
              </div>
            </div>
          </div>
        </div>
      </template>
      <p v-else class="mb-0">Введите код заявки в строке поиска.</p>
    </section>
  </div>
</template>
