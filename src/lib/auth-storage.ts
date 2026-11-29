const TOKEN_KEY = 'ramons-app:token'
const EXPIRES_AT_KEY = 'ramons-app:expires-at'

/** Evento disparado no `window` quando a API responde 401. */
export const UNAUTHORIZED_EVENT = 'ramons-app:unauthorized'

export type StoredSession = {
  token: string
  /** ISO 8601, como devolvido por POST /auth/login */
  expiresAt: string
}

export function isExpired(expiresAt: string) {
  const time = Date.parse(expiresAt)
  return Number.isNaN(time) || time <= Date.now()
}

/** Sessão salva e ainda válida. Sessão expirada é descartada (= deslogado). */
export function getSession(): StoredSession | null {
  const token = localStorage.getItem(TOKEN_KEY)
  const expiresAt = localStorage.getItem(EXPIRES_AT_KEY)
  if (!token || !expiresAt) return null
  if (isExpired(expiresAt)) {
    clearSession()
    return null
  }
  return { token, expiresAt }
}

export function setSession(session: StoredSession) {
  localStorage.setItem(TOKEN_KEY, session.token)
  localStorage.setItem(EXPIRES_AT_KEY, session.expiresAt)
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(EXPIRES_AT_KEY)
}

export function getToken(): string | null {
  return getSession()?.token ?? null
}

/** Avisa o app que a sessão acabou; quem escuta faz o logout. */
export function emitUnauthorized() {
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
}

/** Registra um callback para o 401. Retorna a função que cancela. */
export function onUnauthorized(callback: () => void) {
  window.addEventListener(UNAUTHORIZED_EVENT, callback)
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, callback)
}
