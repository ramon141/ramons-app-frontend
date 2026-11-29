import { ComponentsDemo } from './components-demo'
import { PhotoDemo } from './photo-demo'
import { TokensDemo } from './tokens-demo'

/** Página TEMPORÁRIA para conferir tokens e componentes do design system. */
export default function DesignPage() {
  return (
    <div className="space-y-section px-page pt-4 pb-safe-12">
      <header className="space-y-1 rounded-2xl bg-gradient-primary p-5 text-primary-foreground shadow-md">
        <h1 className="text-xl font-semibold">Design system</h1>
        <p className="text-sm opacity-90">
          Página temporária · tokens e componentes do Ramon&apos;s App
        </p>
      </header>
      <ComponentsDemo />
      <PhotoDemo />
      <TokensDemo />
    </div>
  )
}
