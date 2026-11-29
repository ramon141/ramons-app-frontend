/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL base da API (outro domínio). */
  readonly VITE_API_URL: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
