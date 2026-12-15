<template>
  <section class=" container p-5 border bg-light col-4 mt-4">
      <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Добавление прайса</h2>
      </div>
      <form @submit.prevent class="rounded-3">
          <div class="mb-3">
              <label>Категория номера</label>
              <select class="form-select" aria-label="Default select example">
                  <option selected disabled value="">Выбор категории номера</option>
                  <option value="1">One</option>
                  <option value="2">Two</option>
                  <option value="3">Three</option>
              </select>
          </div>
          <div class="mb-3">
              <label>Сумма</label>
              <input type="text" class="form-control" placeholder="Введите сумму">
          </div>
          <div class="mb-3">
              <label>Дата начала действия</label>
              <input type="date" class="form-control">
          </div>
          <RouterLink :to="{ name: 'manage' }" class="btn btn-success mt-3">Добавить</RouterLink>
      </form>
  </section>
</template>
