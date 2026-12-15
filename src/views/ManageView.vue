<script>
import { session, onSessionChange } from '../session'

export default {
  data() {
    return { session: { ...session } }
  },
  mounted() {
    onSessionChange((next) => {
      this.session = next
    })
  },
  computed: {
    isAdmin() {
      return this.session.role === 'admin'
    },
    roleLabel() {
      return this.isAdmin ? 'Администратор' : 'Менеджер'
    },
    isLocal() {
      return this.session.token.startsWith('local-')
    },
  },
}
</script>

<template>
  <div class="container my-2">
      <div class="alert alert-info d-flex justify-content-between align-items-center mt-4 mb-0" role="status">
        <span>
          Роль: <strong>{{ roleLabel }}</strong>
          <span v-if="session.login"> ({{ session.login }})</span>
        </span>
        <span v-if="isLocal" class="badge bg-secondary">Локальный режим (сервер недоступен)</span>
      </div>

      <section class="py-5">
        <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Управление заявками на бронирование</h2>
  <!--        <button class="btn btn-sm btn-success">Добавить статью</button>-->
        </div>
        <table class="table">
          <tr>
            <th>#</th>
            <th>code</th>
            <th>Дата и время</th>
            <th>Статус</th>
            <th>Дата заезда</th>
            <th>Дата отъезда</th>
            <th>Категория номера</th>
            <th></th>
          </tr>
          <tr>
            <td>1</td>
            <td>h564kl7</td>
            <td>09.02.2022 16:00</td>
            <td>Ожидание</td>
            <td>01.03.2022</td>
            <td>12.03.2022</td>
            <td>Двухместный номер</td>
            <td>
              <RouterLink :to="{ name: 'admin-booking' }" class="btn btn-primary btn-sm">Редактировать</RouterLink>
            </td>
          </tr>
        </table>
      </section>
      <template v-if="isAdmin">
        <hr>
        <section class="py-5">
          <div class="mb-4 d-flex justify-content-between align-items-center">
            <h2>Управление менеджерами</h2>
            <RouterLink :to="{ name: 'add-manager' }" class="btn btn-sm btn-success">Добавить менеджера</RouterLink>
          </div>
          <table class="table">
            <tr>
              <th>#</th>
              <th>ФИО</th>
              <th>login</th>
              <th>Статус</th>
              <th>Фото</th>
              <th></th>
            </tr>
            <tr>
              <td>1</td>
              <td>Иванов Иван Иванович</td>
              <td>manager1</td>
              <td>working</td>
              <td><img src="../assets/images/reviews-user-photo.jpg" class="img-thumbnail" width="100px" alt=""></td>
              <td>
                <button type="button" class="btn btn-danger btn-sm">Уволить</button>
              </td>
            </tr>
          </table>
        </section>
        <hr>
        <section class="py-5">
          <div class="mb-4 d-flex justify-content-between align-items-center">
            <h2>Управление прайсами</h2>
            <RouterLink :to="{ name: 'add-price' }" class="btn btn-sm btn-success">Добавить прайс</RouterLink>
          </div>
          <table class="table">
            <tr>
              <th>#</th>
              <th>code</th>
              <th>Категория номера</th>
              <th>Дата начала действия</th>
              <th>Цена за номер в день</th>
            </tr>
            <tr>
              <td>1</td>
              <td>single-01-03-2022</td>
              <td>Одноместный</td>
              <td>01.03.2022</td>
              <td>
                <form @submit.prevent class="d-flex d-inline-flex">
                  <input type="text" class="form-control" value="1000">
                  <RouterLink :to="{ name: 'manage' }" class="btn btn-primary">
                    Сохранить
                  </RouterLink>
                </form>
              </td>
            </tr>
          </table>
        </section>
      </template>
    </div>
</template>
