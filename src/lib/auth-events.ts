/** Evento disparado no `window` quando a API responde 401 (sessão acabou). */
export const UNAUTHORIZED_EVENT = 'ramons-app:unauthorized'

/** Avisa o app que a sessão acabou; quem escuta faz o logout. */
export function emitUnauthorized() {
  window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
}

/** Registra um callback para o 401. Retorna a função que cancela. */
export function onUnauthorized(callback: () => void) {
  window.addEventListener(UNAUTHORIZED_EVENT, callback)
  return () => window.removeEventListener(UNAUTHORIZED_EVENT, callback)
}
