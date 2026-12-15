<script>
import { guestData } from '../guestData'

export default {
  data() {
    return { guestData }
  },
  computed: {
    datesValid() {
      return this.guestData.arrival && this.guestData.departure > this.guestData.arrival
    },
  },
}
</script>

<template>
  <div class="container d-flex justify-content-center">
    <form @submit.prevent class="bg-dark rounded-3 p-5 position-absolute top-50 start-50 translate-middle"
          style="--bs-bg-opacity: .7;">
      <h3 class="text-white">Бронирование номера</h3>
      <div class="row align-items-end">
        <div class="col-4">
          <div class="form-outline mb-4">
            <label class="form-label text-white-50 text-nowrap">Дата заезда*</label>
            <input v-model="guestData.arrival" type="date" class="form-control" required>
          </div>
        </div>
        <div class="col-4">
          <div class="form-outline mb-4">
            <label class="form-label text-white-50 text-nowrap">Дата выезда*</label>
            <input v-model="guestData.departure" type="date" class="form-control" required>
          </div>
        </div>
        <div class="col-4">
          <div class="form-outline mb-4">
            <label class="form-label text-white-50 text-nowrap">Количество гостей*</label>
            <select v-model.number="guestData.count" class="form-select" aria-label="Количество гостей">
              <option disabled value="">Количество</option>
              <option v-for="count in 3" :key="count" :value="count">{{ count }}</option>
            </select>
          </div>
        </div>
      </div>
      <p v-if="guestData.arrival && guestData.departure && !datesValid" class="text-white mb-3">
        Дата выезда должна быть позже даты заезда.
      </p>
      <div class="d-flex justify-content-end">
        <RouterLink v-if="datesValid" :to="{ name: 'add-booking' }" class="btn btn-success btn-block">
          Бронировать
        </RouterLink>
        <button v-else type="button" class="btn btn-success btn-block" disabled>Бронировать</button>
      </div>
    </form>
  </div>
</template>
