import { apiBase } from './apiConfig'

const STORAGE_KEYS = {
  token: 'hotel_session_token',
  role: 'hotel_session_role',
  login: 'hotel_session_login',
}

function readStorage(key) {
  try {
    return localStorage.getItem(key) || ''
  } catch {
    return ''
  }
}

function writeStorage(key, value) {
  try {
    if (value) localStorage.setItem(key, value)
    else localStorage.removeItem(key)
  } catch {
    // ignore storage errors
  }
}

export const session = {
  token: readStorage(STORAGE_KEYS.token),
  role: readStorage(STORAGE_KEYS.role),
  login: readStorage(STORAGE_KEYS.login),
}

const listeners = []

export function onSessionChange(callback) {
  listeners.push(callback)
}

export function setSession({ token, role = '', login = '' }) {
  session.token = token
  session.role = role
  session.login = login
  writeStorage(STORAGE_KEYS.token, token)
  writeStorage(STORAGE_KEYS.role, role)
  writeStorage(STORAGE_KEYS.login, login)
  listeners.forEach((callback) => callback({ ...session }))
}

export function clearSession() {
  setSession({ token: '', role: '', login: '' })
}

async function detectRole(token) {
  try {
    const response = await fetch(`${apiBase}/user`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    })
    const data = await response.json().catch(() => null)
    if (response.ok && data && !data.error) return 'admin'
  } catch {
    // default to manager when admin probe fails
  }
  return 'manager'
}

const LOCAL_ACCOUNTS = {
  admin: { password: 'admin', role: 'admin', token: 'local-admin-token' },
  manager: { password: 'manager', role: 'manager', token: 'local-manager-token' },
}

export function isLocalSession() {
  return session.token.startsWith('local-')
}

export async function signIn(login, password) {
  let response
  try {
    response = await fetch(`${apiBase}/login`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password }),
      signal: AbortSignal.timeout(3500),
    })
  } catch (error) {
    const account = LOCAL_ACCOUNTS[login]
    if (account && account.password === password) {
      setSession({ token: account.token, role: account.role, login })
      return { token: account.token, role: account.role, login, local: true }
    }
    if (account || login) {
      throw new Error('Сервер недоступен. Для локального входа используйте admin / admin или manager / manager.')
    }
    throw error
  }

  const data = await response.json().catch(() => null)
  const errorCode = Number(data?.error?.code ?? response.status)

  if (!response.ok || data?.error) {
    const validation = data?.errors ?? data?.error?.errors
    if (validation) {
      throw new Error(Object.values(validation).flat().join(' '))
    }
    if ([400, 401, 403, 422].includes(errorCode)) {
      throw new Error('Неверный логин или пароль.')
    }
    throw new Error(`Ошибка сервера при входе (HTTP ${errorCode}).`)
  }

  const token =
    data?.data?.user_token ??
    data?.user_token ??
    data?.token ??
    data?.access_token ??
    data?.data?.token ??
    data?.data?.access_token

  if (typeof token !== 'string' || !token.trim()) {
    throw new Error('Сервер не вернул токен входа.')
  }

  const cleanToken = token.trim()
  const role = await detectRole(cleanToken)
  setSession({ token: cleanToken, role, login })

  return { token: cleanToken, role, login }
}

export async function signOut(token) {
  clearSession()
  if (token && !token.startsWith('local-')) {
    const response = await fetch(`${apiBase}/logout`, {
      headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(8000),
    })
    const data = await response.json().catch(() => null)
    if (!response.ok || data?.error) throw new Error('Сервер не подтвердил выход.')
  }
}
