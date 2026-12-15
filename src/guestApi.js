import { apiBase } from './apiConfig'

export async function guestRequest(path, payload) {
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
    if (path === '/booking') {
      const error = new Error('Сервер не подтвердил отправку. Заявка могла быть создана.')
      error.submissionUnconfirmed = true
      throw error
    }
    throw new Error('Сервер недоступен. Не удалось загрузить актуальные данные.')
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
  return body.data ?? body
}
