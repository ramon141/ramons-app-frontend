// Copia o openapi.json do backend (repositório irmão) ou baixa de
// ${VITE_API_URL}/openapi.json, e roda o Orval.
import { execSync } from 'node:child_process'
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const backendSpec = resolve(root, '../ramons-app-backend/openapi.json')
const target = resolve(root, 'openapi/openapi.json')
mkdirSync(dirname(target), { recursive: true })

function apiUrl() {
  if (process.env.VITE_API_URL) return process.env.VITE_API_URL
  const env = resolve(root, '.env.development')
  const line = readFileSync(env, 'utf8')
    .split('\n')
    .find((l) => l.startsWith('VITE_API_URL='))
  return line?.slice('VITE_API_URL='.length).trim()
}

if (existsSync(backendSpec)) {
  copyFileSync(backendSpec, target)
  console.log(`openapi copiado de ${backendSpec}`)
} else {
  const url = `${apiUrl()}/openapi.json`
  const response = await fetch(url)
  if (!response.ok)
    throw new Error(`Falha ao baixar ${url}: ${response.status}`)
  writeFileSync(target, await response.text())
  console.log(`openapi baixado de ${url}`)
}

execSync('npx orval', { cwd: root, stdio: 'inherit' })
