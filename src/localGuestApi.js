const rooms = [
  { id: 1, name: 'Одноместный номер', guests: 1, square: 20, price: 2500 },
  { id: 4, name: 'Двухместный номер', guests: 2, square: 20, price: 3800 },
  { id: 5, name: 'Номер с двумя кроватями', guests: 2, square: 18, price: 3800 },
  { id: 6, name: 'Трёхместный номер', guests: 3, square: 22, price: 5200 },
  { id: 7, name: 'Люкс', guests: 3, square: 40, price: 6800 },
]

const bookings = []
const dayMs = 86400000

export function localGuestRequest(path, payload) {
  if (path === '/category') return rooms
  if (path.startsWith('/booking/LOCAL-')) {
    const code = path.slice('/booking/'.length)
    const booking = bookings.filter(item => item.code === code)[0]
    if (!booking) throw new Error('Локальная заявка с таким кодом не найдена.')
    return booking
  }

  const id = path.startsWith('/category/') ? Number(path.slice('/category/'.length)) : payload?.room_category_id
  const room = rooms.filter(item => item.id === id)[0]
  if (!room) throw new Error('Эта категория недоступна в локальном режиме. Откройте список номеров.')
  if (path.startsWith('/category/')) return { ...room, local: true }

  const nights = (Date.parse(payload.dep_date) - Date.parse(payload.arr_date)) / dayMs
  if (!Number.isInteger(nights) || nights < 1 || nights > 366) {
    throw new Error('В локальном режиме можно выбрать от 1 до 366 ночей.')
  }
  if (path === '/calculation') {
    return Array.from({ length: nights }, () => ({
      value: room.price,
      available_rooms: 1,
      local: true,
    }))
  }
  if (path === '/booking') {
    const booking = {
      code: 'LOCAL-' + (bookings.length + 1),
      room_category: room.name,
      arr_date: payload.arr_date,
      dep_date: payload.dep_date,
      email: payload.email,
      phone: payload.phone,
      city: payload.city,
      guests: Array.isArray(payload.guests) ? payload.guests.map(guest => ({ ...guest })) : [],
      status: 'Локальная заявка',
      local: true,
    }
    bookings.push(booking)
    return booking
  }
  throw new Error('Этот запрос недоступен в локальном режиме.')
}
