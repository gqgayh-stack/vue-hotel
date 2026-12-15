<script>
import RoomPhoto from '../components/RoomPhoto.vue'
import { guestData } from '../guestData'
import { guestConnection, guestRequest } from '../guestApi'

function createGuest() {
  return {
    surname: '',
    name: '',
    patronymic: '',
    birthday: '',
    gender: '',
    document_type_id: '1',
    document_number: '',
  }
}

export default {
  components: { RoomPhoto },
  data() {
    return {
      guestData,
      guestConnection,
      submissionUnconfirmed: false,
      categories: [],
      loading: true,
      sending: false,
      calculating: false,
      quote: null,
      error: '',
      submitted: false,
      guests: [],
      categoryId: '',
      email: '',
      phone: '',
      city: '',
      code: '',
    }
  },
  mounted() {
    this.updateGuests()
    this.loadCategories()
  },
  computed: {
    datesValid() {
      return this.guestData.arrival && this.guestData.departure > this.guestData.arrival
    },
    maxGuests() {
      return Math.max(3, ...this.categories.map(category => Number(category.guests) || 0))
    },
    category() {
      return this.categories.filter(category =>
        category.id === this.categoryId && category.guests >= this.guests.length)[0]
    },
    quoteKey() {
      return [this.guestData.arrival, this.guestData.departure, this.categoryId].join('/')
    },
    nights() {
      return (Date.parse(this.guestData.departure) - Date.parse(this.guestData.arrival)) / 86400000
    },
  },
  methods: {
    async loadCategories() {
      if (this.sending || this.calculating) return
      this.loading = true
      this.error = ''
      if (!this.submitted) this.quote = null
      try {
        this.categories = await guestRequest('/category', undefined, this.guestConnection)
      } catch (error) {
        this.error = error.message
      } finally {
        this.loading = false
      }
    },
    bookingDates() {
      return {
        arr_date: this.guestData.arrival,
        dep_date: this.guestData.departure,
        room_category_id: this.categoryId,
      }
    },
    onCategoryChange() {
      if (this.datesValid && this.category) this.calculate()
    },
    onDatesChange() {
      this.quote = null
      if (this.datesValid && this.category) this.calculate()
    },
    async calculate() {
      if (!this.datesValid || !this.category || this.calculating) return

      this.calculating = true
      this.error = ''
      this.quote = null
      const key = this.quoteKey
      const nights = this.nights
      try {
        const days = await guestRequest('/calculation', this.bookingDates(), this.guestConnection)
        if (!Array.isArray(days) || days.length !== nights ||
            days.some(day => day.value == null || !Number.isFinite(Number(day.value)))) {
          throw new Error('Сервер не вернул стоимость на все выбранные даты.')
        }
        this.quote = {
          key,
          local: days[0]?.local === true,
          available: days.every(day => Number(day.available_rooms) > 0),
          availableRooms: Math.min(...days.map(day => Number(day.available_rooms) || 0)),
          total: days.reduce((sum, day) => sum + Number(day.value), 0),
        }
      } catch (error) {
        this.error = error.message
      } finally {
        this.calculating = false
      }
    },
    updateGuests() {
      const target = Math.max(1, Number(this.guestData.count) || 1)
      while (this.guests.length < target) {
        this.guests.push(createGuest())
      }
      this.guests.length = target
      this.guestData.count = this.guests.length
    },
    addGuest() {
      if (this.guests.length >= this.maxGuests) return
      this.guests.push(createGuest())
      this.guestData.count = this.guests.length
    },
    removeGuest(index) {
      if (this.guests.length <= 1) return
      this.guests.splice(index, 1)
      this.guestData.count = this.guests.length
    },
    cardPrice(room) {
      if (this.categoryId === room.id && this.quote && this.quote.key === this.quoteKey) {
        return this.quote.total + ' руб'
      }
      if (room.price != null) {
        return room.price + ' руб'
      }
      return ''
    },
    async createBooking() {
      if (!this.datesValid || !this.category || this.sending || this.submitted || this.submissionUnconfirmed ||
          !this.quote?.available || this.quote.key !== this.quoteKey) return

      this.sending = true
      this.error = ''
      try {
        const booking = await guestRequest('/booking', {
          ...this.bookingDates(),
          email: this.email,
          phone: this.phone,
          city: this.city,
          guests: this.guests,
        }, this.guestConnection, this.quote.local)
        this.code = booking.code ?? booking.booking_code ?? booking.booking?.code ?? ''
        this.submitted = true
      } catch (error) {
        this.submissionUnconfirmed = error.submissionUnconfirmed === true
        this.error = error.message
      } finally {
        this.sending = false
      }
    },
  },
}
</script>

<template>
  <div class="container w-75 border bg-light mt-5 mb-5">
    <section class="p-5">
      <div class="mb-4 d-flex justify-content-between align-items-center">
        <h2>Заявка на бронирование номера</h2>
      </div>

      <div v-if="guestConnection.local" class="alert alert-warning">
        <p class="mb-2" role="status">
          Сервер не ответил. Цены и наличие учебные. Локальные заявки доступны до перезагрузки страницы.
        </p>
        <button type="button" class="btn btn-sm btn-outline-dark"
                :disabled="loading || sending || calculating || submissionUnconfirmed" @click="loadCategories">
          Проверить подключение
        </button>
      </div>
      <p v-if="loading" role="status">Загружаем категории номеров…</p>
      <p v-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
      <button v-if="!loading && !categories.length" type="button" class="btn btn-outline-primary"
              @click="loadCategories">Обновить список категорий</button>

      <div v-if="submitted" class="alert alert-success" role="status">
        <template v-if="code">
          {{ quote.local ? 'Локальная заявка создана.' : 'Заявка отправлена.' }} Код <strong>{{ code }}</strong>.
          <RouterLink :to="{ name: 'booking', query: { code } }" class="alert-link">Открыть заявку</RouterLink>
        </template>
        <template v-else>Сервер принял заявку. Код заявки отсутствует в ответе.</template>
      </div>

      <form v-else-if="categories.length" @submit.prevent="createBooking">
        <fieldset :disabled="sending">
          <div class="row">
            <div class="col-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Дата заезда*</label>
                <input v-model="guestData.arrival" type="date" class="form-control" required @change="onDatesChange">
              </div>
            </div>
            <div class="col-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Дата отъезда*</label>
                <input v-model="guestData.departure" type="date" class="form-control" required @change="onDatesChange">
              </div>
            </div>
          </div>
          <p v-if="guestData.arrival && guestData.departure && !datesValid" class="text-danger mb-3">
            Дата отъезда должна быть позже даты заезда.
          </p>

          <div class="form-outline mb-4">
            <div class="row g-3">
              <div v-for="room in categories" :key="room.id" class="col-12 col-sm-6 col-lg-3">
                <div class="card h-100">
                  <RoomPhoto :photo="room.photo" :name="room.name" class="card-img-top room-card-photo" />
                  <div class="card-img-overlay p-2" style="pointer-events: none;">
                    <div class="d-flex justify-content-between align-items-start flex-wrap gap-1" style="pointer-events: auto;">
                      <span v-if="cardPrice(room)" class="badge bg-info">{{ cardPrice(room) }}</span>
                      <span v-else></span>
                      <input
                        v-model="categoryId"
                        type="radio"
                        class="btn-check"
                        name="category"
                        :id="'category' + room.id"
                        :value="room.id"
                        :disabled="room.guests < guests.length"
                        autocomplete="off"
                        @change="onCategoryChange"
                      >
                      <label class="btn btn-sm btn-outline-warning room-select-btn" :for="'category' + room.id">Выбрать</label>
                    </div>
                  </div>
                  <div class="card-body d-flex flex-column">
                    <p v-if="room.code" class="card-text mb-1">
                      <small class="text-muted">{{ room.code }}</small>
                    </p>
                    <h5 class="card-title">{{ room.name }}</h5>
                    <div class="d-flex flex-row flex-wrap mb-2">
                      <div v-if="room.square != null" class="m-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
                             fill="currentColor"
                             class="bi bi-arrows-angle-expand text-primary me-1" viewBox="0 0 16 16">
                          <path fill-rule="evenodd"
                                d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707z" />
                        </svg>
                        <small>{{ room.square }} кв.м</small>
                      </div>
                      <div class="m-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
                             fill="currentColor"
                             class="bi bi-layout-split text-primary me-1" viewBox="0 0 16 16">
                          <path d="M0 3a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3zm8.5-1v12H14a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H8.5zm-1 0H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h5.5V2z" />
                        </svg>
                        <small>{{ room.rooms ?? room.room_count ?? 1 }} комн.</small>
                      </div>
                      <div class="m-1">
                        <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15"
                             fill="currentColor"
                             class="bi bi-people text-primary me-1" viewBox="0 0 16 16">
                          <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1h8zm-7.978-1A.261.261 0 0 1 7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002a.274.274 0 0 1-.014.002H7.022zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6.936 9.28a5.88 5.88 0 0 0-1.23-.247A7.35 7.35 0 0 0 5 9c-4 0-5 3-5 4 0 .667.333 1 1 1h4.216A2.238 2.238 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816zM4.92 10A5.493 5.493 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275zM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0zm3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
                        </svg>
                        <small>до {{ room.guests }} мест.</small>
                      </div>
                    </div>
                    <div v-if="categoryId === room.id && quote && quote.key === quoteKey">
                      Свободных номеров: {{ quote.availableRooms }}
                    </div>
                    <div v-else-if="room.available_rooms != null">
                      Свободных номеров: {{ room.available_rooms }}
                    </div>
                    <RouterLink :to="{ name: 'category' }" @click="guestData.categoryId = room.id"
                                class="btn btn-link mt-auto align-self-start px-0" style="position: relative;">Подробнее</RouterLink>
                  </div>
                </div>
              </div>
            </div>

            <div class="d-flex align-items-center gap-3 mt-2">
              <button v-if="datesValid && category && (!quote || quote.key !== quoteKey)"
                      type="button" class="btn btn-outline-primary btn-sm"
                      :disabled="loading || calculating" @click="calculate">
                {{ calculating ? 'Рассчитываем…' : 'Рассчитать стоимость' }}
              </button>
              <span v-else-if="calculating" role="status" class="text-muted">Рассчитываем стоимость…</span>
              <span v-if="quote && quote.key === quoteKey" role="status"
                    :class="quote.available ? 'text-success fw-semibold' : 'text-danger'">
                {{ quote.available ? 'Стоимость за ' + nights + ' ноч. — ' + quote.total + ' руб.' :
                  'На выбранные даты нет свободных номеров.' }}
              </span>
            </div>
          </div>

          <div v-for="(guest, index) in guests" :key="index" class="row mb-4">
            <div class="col-12">
              <div class="card">
                <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                  <h5 class="card-title">
                    Данные гостя №{{ index + 1 }}
                  </h5>
                  <button type="button" class="btn-close btn-close-white" aria-label="Close"
                          :disabled="guests.length <= 1" @click="removeGuest(index)"></button>
                </div>
                <div class="card-body">
                  <div class="row">
                    <div class="form-outline mb-4 col-4">
                      <label class="form-label">Фамилия</label>
                      <input v-model="guest.surname" type="text" class="form-control" required>
                    </div>
                    <div class="form-outline mb-4 col-4">
                      <label class="form-label">Имя*</label>
                      <input v-model="guest.name" type="text" class="form-control" required>
                    </div>
                    <div class="form-outline mb-4 col-4">
                      <label class="form-label">Отчество</label>
                      <input v-model="guest.patronymic" type="text" class="form-control">
                    </div>
                  </div>
                  <div class="row">
                    <div class="col-6 mb-3">
                      <div class="form-outline mb-2">
                        <label class="form-label">Дата рождения*</label>
                        <input v-model="guest.birthday" type="date" class="form-control" required>
                      </div>
                    </div>
                    <div class="col-6 mb-3">
                      <label class="form-label">Пол*</label>
                      <div class="d-flex flex-row border p-1">
                        <div class="form-check mx-2">
                          <input v-model="guest.gender" class="form-check-input" type="radio"
                                 :name="'gender-' + index" :id="'gender-m-' + index" value="м" required>
                          <label class="form-check-label" :for="'gender-m-' + index">
                            мужской
                          </label>
                        </div>
                        <div class="form-check mx-2">
                          <input v-model="guest.gender" class="form-check-input" type="radio"
                                 :name="'gender-' + index" :id="'gender-f-' + index" value="ж" required>
                          <label class="form-check-label" :for="'gender-f-' + index">
                            женский
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div class="row">
                    <label class="form-label">Документ, удостоверяющий личность*</label>
                    <div class="input-group mb-3">
                      <select v-model="guest.document_type_id" class="form-select" aria-label="Выбор типа документа" required>
                        <option disabled value="">Выбор типа документа</option>
                        <option value="1">Паспорт гражданина РФ</option>
                        <option value="2">Заграничный паспорт</option>
                        <option value="3">Свидетельство о рождении</option>
                      </select>
                      <input v-model="guest.document_number" type="text" class="form-control" placeholder="Номер документа">
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="d-grid gap-2">
            <button type="button" class="btn btn-outline-primary small"
                    :disabled="guests.length >= maxGuests" @click="addGuest">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor"
                   class="bi bi-person-plus-fill" viewBox="0 0 16 16">
                <path d="M1 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
                <path fill-rule="evenodd"
                      d="M13.5 5a.5.5 0 0 1 .5.5V7h1.5a.5.5 0 0 1 0 1H14v1.5a.5.5 0 0 1-1 0V8h-1.5a.5.5 0 0 1 0-1H13V5.5a.5.5 0 0 1 .5-.5z" />
              </svg>
              Добавить гостя
            </button>
          </div>

          <div class="row mt-5">
            <div class="col-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Email</label>
                <input v-model="email" type="email" class="form-control" required>
              </div>
            </div>
            <div class="col-6 mb-3">
              <div class="form-outline mb-2">
                <label class="form-label">Телефон</label>
                <input v-model="phone" type="tel" class="form-control" required>
              </div>
            </div>
          </div>
          <div class="form-outline mb-4">
            <label class="form-label">Город</label>
            <input v-model="city" type="text" class="form-control" required>
          </div>
          <button type="submit" class="btn btn-success mt-4"
                  :disabled="submissionUnconfirmed || !datesValid || !category || !quote?.available || quote.key !== quoteKey || calculating">
            {{ sending ? 'Отправляем…' : quote?.local ? 'Создать локальную заявку' : 'Бронировать' }}
          </button>
        </fieldset>
      </form>
    </section>
  </div>
</template>

<style scoped>
.room-card-photo {
  aspect-ratio: 3 / 2;
  width: 100%;
  object-fit: cover;
}

.room-select-btn {
  background-color: rgba(0, 0, 0, 0.55);
}

.btn-check:checked + .room-select-btn {
  background-color: #ffc107;
}
</style>
