<script>
export default {
  props: { editable: Boolean },
  data() {
    return { status: '', savedStatus: '' }
  },
}
</script>

<template>
  <div class="container w-50 border bg-light mt-5">
      <section class="p-5">
          <div class="d-flex justify-content-between">
              <h2>Заявка на бронирование номера</h2>
              <div class="badge bg-primary"><h2>h564kl7</h2></div>
          </div>
          <div class="my-2">
              <b>Категория номера:</b> Двухместный
          </div>
          <div class="my-2">
              <b>Email:</b> login@domain.com
          </div>
          <div class="my-2">
              <b>Телефон:</b> 89627451245
          </div>
          <div class="my-2">
              <b>Город:</b> Москва
          </div>
          <div class="row mt-4">
              <div class="col-4">
                  <div class="card mb-4">
                      <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                          <h5 class="card-title">
                              Гость №1
                          </h5>
                      </div>
                      <div class="card-body">
                          <div><b>ФИО: </b>Иванов Иван Иванович</div>
                          <div><b>Дата рождения: </b>12.06.1990</div>
                          <div><b>Пол: </b>м</div>
                          <div><b>Тип документа: </b>Паспорт гражданина РФ</div>
                          <div><b>Номер документа: </b>123456789</div>
                      </div>
                  </div>
              </div>
              <div class="col-4">
                  <div class="card mb-4">
                      <div class="card-header d-flex justify-content-between bg-secondary bg-opacity-75 text-white">
                          <h5 class="card-title">
                              Гость №2
                          </h5>
                      </div>
                      <div class="card-body">
                          <div><b>ФИО: </b>Смирнова Наталья Петровна</div>
                          <div><b>Дата рождения: </b>22.02.1991</div>
                          <div><b>Пол: </b>ж</div>
                          <div><b>Тип документа: </b>Паспорт гражданина РФ</div>
                          <div><b>Номер документа: </b>987654321</div>
                      </div>
                  </div>
              </div>

          </div>
          <form v-if="editable" @submit.prevent="savedStatus = status">
                  <label for="booking-status" class="form-label"><b>Статус заявки: </b></label>
                  <select id="booking-status" v-model="status" required class="form-select">
                      <option disabled value="">Статус заявки</option>
                      <option value="1">Ожидание</option>
                      <option value="2">Согласована</option>
                      <option value="3">Отклонена</option>
                  </select>
                  <button type="submit" class="btn btn-success mt-4">Сохранить</button>
                  <p v-if="savedStatus && savedStatus === status" class="mt-3 mb-0" role="status">
                      Статус обновлён в макете.
                  </p>
          </form>
      </section>
  </div>
</template>
