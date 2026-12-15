<script>
import GuestSearch from './GuestSearch.vue'
import { session, onSessionChange, signOut } from '../session'

export default {
  components: { GuestSearch },
  props: { home: Boolean },
  data() {
    return {
      session: { ...session },
      logoutError: '',
    }
  },
  mounted() {
    onSessionChange((next) => {
      this.session = next
    })
  },
  methods: {
    searchBooking(code) {
      this.$router.push({ name: 'booking', query: { code } })
    },
    async logout() {
      this.logoutError = ''
      const token = this.session.token
      const request = signOut(token).catch(() => {
        this.logoutError = 'Сеанс в браузере завершён. Сервер не подтвердил выход.'
      })
      await this.$router.replace({ name: 'login' })
      await request
    },
  },
}
</script>

<template>
  <header class="text-white" :class="home ? 'hotel-header-home' : 'bg-primary'">
    <div class="container d-flex justify-content-between py-2">
      <RouterLink :to="{ name: 'home' }" class="navbar-brand text-white">
        <strong>HOTEL</strong>
      </RouterLink>
      <nav class="nav nav-pills">
        <RouterLink :to="{ name: 'home' }" class="nav-link text-white">Главная</RouterLink>
        <template v-if="session.token">
          <RouterLink :to="{ name: 'manage' }" class="nav-link text-white">Управление</RouterLink>
          <button type="button" class="nav-link text-white" @click="logout">Выход</button>
        </template>
        <RouterLink v-else :to="{ name: 'login' }" class="nav-link text-white">Вход</RouterLink>
      </nav>
      <GuestSearch :class="{ 'd-flex': !home }" @search="searchBooking" />
    </div>
    <p v-if="logoutError" class="alert alert-warning container mb-0" role="status">{{ logoutError }}</p>
  </header>
</template>

<style scoped>
.hotel-header-home {
  background-image: linear-gradient(to bottom, rgba(0, 0, 0, 0.7), rgba(255, 255, 255, 0));
}
</style>
