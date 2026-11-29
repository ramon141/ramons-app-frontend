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

const LOGOUT_CHANNEL = 'ramons-app:logout'

/** Avisa as outras abas que o usuário saiu (o evento acima é local à aba). */
export function broadcastLogout() {
  if (typeof BroadcastChannel === 'undefined') return
  const channel = new BroadcastChannel(LOGOUT_CHANNEL)
  channel.postMessage('logout')
  channel.close()
}

/** Registra um callback para o logout feito em outra aba. Retorna o cancelamento. */
export function onRemoteLogout(callback: () => void) {
  if (typeof BroadcastChannel === 'undefined') return () => {}
  const channel = new BroadcastChannel(LOGOUT_CHANNEL)
  channel.onmessage = callback
  return () => channel.close()
}
