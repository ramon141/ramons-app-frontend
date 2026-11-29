import { CloudOff } from 'lucide-react'
import { Component } from 'react'
import type { ReactNode } from 'react'

import { EmptyState } from '@/components/empty-state'
import { Button } from '@/components/ui/button'

/** Chunk de tela que sumiu (novo deploy com a aba aberta) ou rede caída. */
const CHUNK_ERROR =
  /dynamically imported module|importing a module script|ChunkLoadError/i
const RELOAD_FLAG = 'chunk-reload-at'
const RELOAD_COOLDOWN_MS = 10_000

type Props = {
  children: ReactNode
  /** Quando muda (ex.: o caminho), o erro é descartado e tenta de novo. */
  resetKey: string
}
type State = { failed: boolean }

/** Recarrega uma vez (e só uma, num intervalo) para pegar os arquivos novos. */
function reloadOnce() {
  const last = Number(sessionStorage.getItem(RELOAD_FLAG) ?? 0)
  if (Date.now() - last < RELOAD_COOLDOWN_MS) return false
  sessionStorage.setItem(RELOAD_FLAG, String(Date.now()))
  window.location.reload()
  return true
}

/**
 * Evita a tela em branco quando uma tela quebra ao carregar. Navegar para
 * outra rota (`resetKey`) tenta de novo, sem remontar o app.
 */
export class RouteErrorBoundary extends Component<Props, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false })
    }
  }

  componentDidCatch(error: Error) {
    if (CHUNK_ERROR.test(error.message)) reloadOnce()
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <EmptyState
        icon={CloudOff}
        title="Não foi possível abrir esta tela"
        description="Pode ser a conexão ou uma versão nova do app. Recarregue para tentar de novo."
        action={
          <Button onClick={() => window.location.reload()}>Recarregar</Button>
        }
        className="min-h-dvh justify-center"
      />
    )
  }
}
