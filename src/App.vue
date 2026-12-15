<script>
import HotelHeader from './components/HotelHeader.vue'

export default {
  components: { HotelHeader },
  computed: {
    home() {
      return this.$route.name === 'home'
    },
    viewKey() {
      return this.$route.name === 'booking' ? this.$route.fullPath : this.$route.name
    },
  },
}
</script>

<template>
  <div :class="{ 'hotel-home': home }">
    <HotelHeader :home="home" />
    <RouterView :key="viewKey" />
  </div>
</template>

<style scoped>
.hotel-home {
  min-height: 100vh;
  background-image: url('./assets/images/hotel.jpg');
  background-size: cover;
}
</style>
