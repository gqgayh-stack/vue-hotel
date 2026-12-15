<script>
export default {
  emits: ['search'],
  data() {
    return { searchCode: '' }
  },
  methods: {
    searchBooking() {
      const code = this.searchCode.trim()
      if (code) {
        this.$emit('search', code)
      }
    },
  },
}
</script>

<template>
  <form class="my-2" @submit.prevent="searchBooking">
    <div class="input-group">
      <input
        class="form-control"
        v-model="searchCode"
        type="search"
        required
        placeholder="Поиск заявки по коду"
        aria-label="Поиск заявки по коду"
      />
      <div class="input-group-append">
        <button type="submit" class="btn btn-outline-light">Найти</button>
      </div>
    </div>
  </form>
</template>
