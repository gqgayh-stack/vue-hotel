<script>
export default {
  props: { photo: String, name: String },
  data() {
    return { failedPhoto: '' }
  },
}
</script>

<template>
  <img v-if="photo && failedPhoto !== photo" :src="photo" :alt="name" class="rounded"
       @error="failedPhoto = photo">
  <img v-else src="../assets/images/placeholder-blue.png" alt="" class="rounded">
</template>

<style scoped>
img {
  object-fit: cover;
}
</style>
