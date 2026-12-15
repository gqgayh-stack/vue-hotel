<script>
import RoomPhoto from '../components/RoomPhoto.vue'
import { guestData } from '../guestData'
import { guestConnection, guestRequest } from '../guestApi'

export default {
  components: { RoomPhoto },
  data() {
    return { guestConnection, category: null, error: '', loading: true }
  },
  async mounted() {
    try {
      this.category = await guestRequest('/category/' + guestData.categoryId, undefined, this.guestConnection)
    } catch (error) {
      this.error = error.message
    } finally {
      this.loading = false
    }
  },
}
</script>

<template>
  <div class="container">
    <section class="py-5">
      <p v-if="loading" role="status">Загружаем категорию…</p>
      <p v-else-if="error" class="alert alert-danger" role="alert">{{ error }}</p>
      <div v-else-if="category" class="row">
        <div class="col-5">
          <RoomPhoto :photo="category.photo" :name="category.name" class="mb-4 w-100" />
        </div>
        <div class="col-7">
          <h2 class="mb-2">{{ category.name }}</h2>
          <div v-if="category.code" class="text-muted">{{ category.code }}</div>
          <hr>
          <div class="d-flex flex-row">
            <div v-if="category.square != null" class="m-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor"
                   class="bi bi-arrows-angle-expand text-primary" viewBox="0 0 16 16">
                <path fill-rule="evenodd"
                      d="M5.828 10.172a.5.5 0 0 0-.707 0l-4.096 4.096V11.5a.5.5 0 0 0-1 0v3.975a.5.5 0 0 0 .5.5H4.5a.5.5 0 0 0 0-1H1.732l4.096-4.096a.5.5 0 0 0 0-.707zm4.344-4.344a.5.5 0 0 0 .707 0l4.096-4.096V4.5a.5.5 0 1 0 1 0V.525a.5.5 0 0 0-.5-.5H11.5a.5.5 0 0 0 0 1h2.768l-4.096 4.096a.5.5 0 0 0 0 .707z" />
              </svg>
              {{ category.square }} кв.м
            </div>
            <div class="m-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor"
                   class="bi bi-layout-split text-primary" viewBox="0 0 16 16">
                <path d="M0 3a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3zm8.5-1v12H14a1 1 0 0 0 1-1V3a1 1 0 0 0-1-1H8.5zm-1 0H2a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h5.5V2z" />
              </svg>
              {{ category.rooms ?? category.room_count ?? 1 }} комн.
            </div>
            <div v-if="category.guests != null" class="m-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor"
                   class="bi bi-people text-primary" viewBox="0 0 16 16">
                <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1h8zm-7.978-1A.261.261 0 0 1 7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002a.274.274 0 0 1-.014.002H7.022zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM6.936 9.28a5.88 5.88 0 0 0-1.23-.247A7.35 7.35 0 0 0 5 9c-4 0-5 3-5 4 0 .667.333 1 1 1h4.216A2.238 2.238 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816zM4.92 10A5.493 5.493 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275zM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0zm3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4z" />
              </svg>
              до {{ category.guests }} мест.
            </div>
          </div>
          <hr>
          <p v-if="category.local" class="mt-3">Категория из локального каталога.</p>
          <p v-else-if="category.description" class="mt-3">{{ category.description }}</p>
          <div v-if="category.service_icons?.length" class="border bg-light">
            <div v-for="service in category.service_icons" :key="service.id" class="m-3">
              <img v-if="service.icon || service.photo" :src="service.icon || service.photo"
                   width="20" height="20" class="me-2" alt="">
              {{ service.name }}
            </div>
          </div>
        </div>
      </div>
      <div class="mt-4">
        <RouterLink :to="{ name: 'add-booking' }" class="btn btn-primary">
          К выбору номера
        </RouterLink>
      </div>
    </section>
  </div>
</template>
