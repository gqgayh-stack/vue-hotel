<script>
import { session, signIn } from '../session'

export default {
  data() {
    return { session, login: '', password: '', error: '', pending: false, leaving: false }
  },
  beforeRouteLeave() {
    this.leaving = true
  },
  methods: {
    async submitLogin() {
      if (this.pending) return
      this.pending = true
      this.error = ''

      try {
        await signIn(this.login.trim(), this.password)
        if (this.leaving) return
        await this.$router.replace({ name: 'manage' })
      } catch (error) {
        this.error = error instanceof TypeError || error?.name === 'TimeoutError' || error?.name === 'AbortError'
          ? 'Не удалось подключиться к серверу.'
          : error.message
      } finally {
        this.pending = false
      }
    },
  },
}
</script>

<template>
  <div class="d-flex justify-content-center mt-5">
      <section class="p-5 border bg-light col-3">
          <div class="mb-4 d-flex justify-content-between align-items-center">
              <h2>Вход</h2>
          </div>

          <form @submit.prevent="submitLogin" class="rounded-3">
              <div class="mb-3">
                  <label for="login">Логин</label>
                  <input id="login" v-model="login" type="text" autocomplete="username" required class="form-control" placeholder="Логин">
              </div>
              <div class="mb-3">
                  <label for="password">Пароль</label>
                  <input id="password" v-model="password" type="password" autocomplete="current-password" required class="form-control" placeholder="Пароль">
              </div>
              <button type="submit" class="btn btn-success" :disabled="pending">
                  {{ pending ? 'Вход…' : 'Войти' }}
              </button>
              <p v-if="error" class="text-danger mt-3 mb-0" role="status">
                  {{ error }}
              </p>
          </form>
      </section>
  </div>
</template>
