<template>
  <section class=" container p-5 border bg-light col-4 mt-4">
      <div class="mb-4 d-flex justify-content-between align-items-center">
          <h2>Добавление менеджера</h2>
      </div>
      <form @submit.prevent class="rounded-3">
          <div class="mb-3">
              <label>Фамилия</label>
              <input type="text" class="form-control" placeholder="Фамилия">
          </div>
          <div class="mb-3">
              <label>Имя*</label>
              <input type="text" class="form-control" placeholder="Имя">
          </div>
          <div class="mb-3">
              <label>Отчество</label>
              <input type="text" class="form-control" placeholder="Отчество">
          </div>
          <div class="mb-3">
              <label>Логин*</label>
              <input type="text" class="form-control" placeholder="Логин">
          </div>
          <div class="mb-3">
              <label>Пароль</label>
              <input type="password" class="form-control" placeholder="Пароль">
          </div>
          <div class="mb-3">
              <label>Фото*</label>
              <input type="file" class="form-control">
          </div>
          <RouterLink :to="{ name: 'manage' }" class="btn btn-success mt-3">Добавить</RouterLink>
      </form>
  </section>
</template>
