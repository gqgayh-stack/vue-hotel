import { apiBase } from './apiConfig'
import { localGuestRequest } from './localGuestApi'

export const guestConnection = { local: false }

export async function guestRequest(path, payload, connection, localBooking = false) {
  if (path.startsWith('/booking/LOCAL-') || localBooking) {
    return localGuestRequest(path, payload)
  }

  const canUseLocal = path === '/calculation' || path === '/category' || path.startsWith('/category/')
  if (canUseLocal && connection.local && path !== '/category') return localGuestRequest(path, payload)
  let response
  try {
    response = await fetch(apiBase + path, payload === undefined
      ? { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(12000) }
      : {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(12000),
        })
  } catch {
    if (canUseLocal) {
      connection.local = true
      return localGuestRequest(path, payload)
    }
    if (path === '/booking') {
      const error = new Error('Сервер не подтвердил отправку. Заявка могла быть создана.')
      error.submissionUnconfirmed = true
      throw error
    }
    throw new Error('Сервер недоступен. Онлайн-заявку сейчас найти нельзя.')
  }

  if (canUseLocal && response.status >= 500) {
    connection.local = true
    return localGuestRequest(path, payload)
  }

  const body = await response.json().catch(() => null)
  if (path.startsWith('/booking/') && [403, 404].includes(body?.error?.code ?? response.status)) {
    throw new Error('Заявка с таким кодом не найдена.')
  }
  if (!response.ok || body?.error) {
    const validation = body?.errors ?? body?.error?.errors
    if (validation) throw new Error(Object.values(validation).flat().join(' '))
    throw new Error(`Сервер отклонил запрос (HTTP ${body?.error?.code ?? response.status}).`)
  }
  if (!body) throw new Error('Сервер вернул ответ в неизвестном формате.')
  if (path === '/category') connection.local = false
  return body.data ?? body
}
