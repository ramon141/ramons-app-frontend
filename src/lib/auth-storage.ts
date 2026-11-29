const TOKEN_KEY = 'ramons-app:token'

/** Evento disparado no `window` quando a API responde 401. */
export const UNAUTHORIZED_EVENT = 'ramons-app:unauthorized'

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

/** Avisa o app que a sessão acabou; quem escuta redireciona ao login. */
export function emitUnauthorized() {
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
}

/** Registra um callback para o 401. Retorna a função que cancela. */
export function onUnauthorized(callback: () => void) {
  window.addEventListener(UNAUTHORIZED_EVENT, callback)
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, callback)
}
