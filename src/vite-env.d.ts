/// <reference types="vite/client" />

/** Versão do app (`version` do package.json), embutida no build. */
declare const __APP_VERSION__: string

interface ImportMetaEnv {
  /** URL base da API (outro domínio). */
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
