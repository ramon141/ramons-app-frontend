import { Search } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

/** Topo do início: busca em pílula e ações da casa. */
export function HomeHeader({ actions }: { actions: ReactNode }) {
  return (
    <header className="sticky top-0 z-30 rounded-b-3xl bg-card px-page pt-5 pb-4 shadow-md">
      <div className="flex items-center gap-1">
        <Link
          to="/buscar"
          className="flex h-14 flex-1 items-center justify-center gap-2 rounded-full border bg-card font-medium shadow-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Search className="size-5 text-primary" aria-hidden />
          Procurar na casa
        </Link>
        {actions}
      </div>
    </header>
  )
}
