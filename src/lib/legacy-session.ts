/** Chaves em que versões antigas guardavam o JWT no navegador. */
const LEGACY_KEYS = ['ramons-app:token', 'ramons-app:expires-at']

/**
 * A sessão agora vive em cookie HttpOnly. Apaga o JWT que versões antigas
 * deixaram no `localStorage`, para ele não ficar exposto a scripts da página.
 */
export function purgeLegacySession() {
  for (const key of LEGACY_KEYS) localStorage.removeItem(key)
}
