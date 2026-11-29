# Ramon's App — frontend

App pessoal (usuário único, só em português, mobile-first) para cadastrar os itens da casa com foto e saber onde cada coisa está. Vite + React + TypeScript + Tailwind + shadcn/ui + TanStack Query.

## Rodando

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # tsc -b + vite build
npm run lint
npx tsc --noEmit
```

A página `/design` mostra os tokens do design system e só existe em desenvolvimento (`npm run dev`); não vai para o build de produção.

## Variáveis de ambiente

| Variável        | Onde    | Descrição                                                                       |
| --------------- | ------- | ------------------------------------------------------------------------------- |
| `VITE_API_URL`  | build   | URL pública da API (outro domínio), sem barra no fim. É **embutida no bundle**. |
| `FRONTEND_PORT` | compose | Porta local (só loopback) do container. Padrão `8080`.                          |

- `.env.example`: modelo (copie para `.env` na VPS).
- `.env.development`: `http://localhost:3000` (versionado).
- `.env`, `.env.local` e `.env.*.local` não são versionados.
- Como o Vite embute `VITE_API_URL` no build, **trocar a URL da API exige novo build** da imagem.

## Rodando junto com o backend local

O backend fica em `../ramons-app-backend` (detalhes em `docs/backend-api.md`):

```bash
cd ../ramons-app-backend
docker compose -f docker-compose.dev.yml up -d   # Postgres + MinIO (porta 9000)
npm run migrate && npm run seed                  # só na primeira vez ou após mudar o schema
npm run dev                                      # API em http://localhost:3000
```

Depois, no frontend, `npm run dev`. O CORS do backend libera só `http://localhost:5173`: se o Vite subir em outra porta, ajuste `CORS_ORIGIN` no `.env` do backend. O usuário de desenvolvimento é criado pelo seed local do backend (credenciais definidas no `.env` do backend, nunca versionadas).

## Cliente da API (Orval)

O código de `src/api/generated` é **gerado: não edite à mão**.

```bash
npm run api:generate  # roda o Orval lendo http://localhost:3000/openapi.json (ou $OPENAPI_URL); o backend precisa estar no ar
```

Rode `api:generate` sempre que o backend mudar (com o backend rodando). Commite o código gerado.

- Hooks e tipos: `src/api/generated/<tag>/` e `src/api/generated/model`.
- Schemas zod: `src/api/generated/zod`.
- Mutator (`src/api/client.ts`): base em `VITE_API_URL`, `credentials: 'include'` (a sessão é um cookie HttpOnly, o JS não lê o token), multipart no upload, erros como `ApiError { status, code?, message, details?, data? }`. Em 401 (fora de `/auth/`) dispara o evento de `onUnauthorized` (`src/lib/auth-events.ts`).

## Cache (TanStack Query)

- `src/lib/query-client.ts`: as URLs de foto expiram em 300 s, então os dados ficam velhos em 2 min e são relidos a cada 4 min enquanto a tela está aberta. Erros 4xx não são repetidos.
- `src/api/query-keys.ts`: helpers de invalidação para usar no `onSuccess` das mutations (`invalidateNode`, `invalidateChildren`, `invalidateOutOfPlace`, `invalidateAfterTreeChange`, `invalidateAfterTagChange`...). Mover, excluir e mudar status afetam várias listas: use `invalidateAfterTreeChange()`.

## Estrutura

```
src/api/          cliente, query-keys e código gerado
src/components/   componentes (ui/ = shadcn)
src/features/     código por área
src/pages/        telas
src/lib/          utilitários (motion, dayjs, auth-events, label-colors)
src/hooks/        hooks
```

## Build

```bash
npm run build     # tsc -b + vite build → dist/
npm run lint
npm run preview   # serve o dist/ localmente
```

O build separa `react`, `router`, `motion` e `query` em chunks próprios (cache entre deploys) e cada tela é carregada sob demanda. A página `/design` não entra no build de produção.

## Deploy (VPS, Docker + nginx)

O frontend é um site estático servido por nginx dentro de um container. O domínio e o HTTPS ficam no **proxy reverso do dono da VPS** (fora do escopo deste repositório). Exemplo de desenho, com dois domínios:

```
https://app.seudominio.com  ──proxy──▶  127.0.0.1:8080  (este container, nginx)
https://api.seudominio.com  ──proxy──▶  127.0.0.1:3000  (backend)
```

Arquivos: `Dockerfile` (multi-stage: Node faz o build → nginx serve o `dist`), `deploy/nginx.conf`, `docker-compose.yml`, `.dockerignore`.

O nginx faz:

- fallback de SPA: qualquer rota (`/lugar/12`, `/buscar`...) devolve o `index.html`;
- `/assets/*` (nome com hash) com `Cache-Control: public, max-age=31536000, immutable`;
- `index.html` com `Cache-Control: no-store`, para um deploy novo chegar na hora;
- ícones e manifest com `no-cache`; gzip ligado; `GET /healthz` para o healthcheck.

### Passo a passo

1. Suba o **backend** primeiro (`../ramons-app-backend/doc/deploy.md`), com a API acessível em `https://api.seudominio.com`.
2. No backend, configure o **CORS** com a origem exata do frontend (esquema + domínio, sem barra no fim, sem caminho):

   ```env
   CORS_ORIGIN=https://app.seudominio.com
   ```

   Várias origens: separadas por vírgula. Sem isso o navegador bloqueia todas as chamadas (login falha com "Sem conexão com o servidor"). Reinicie o backend depois de mudar.

3. No backend, `MINIO_PUBLIC_URL` precisa apontar para um endereço público do MinIO (via proxy), senão as fotos não abrem no navegador.
4. Na VPS, dentro desta pasta:

   ```bash
   cp .env.example .env
   # edite o .env:  VITE_API_URL=https://api.seudominio.com
   docker compose up -d --build
   ```

   (ou sem compose: `docker build --build-arg VITE_API_URL=https://api.seudominio.com -t ramons-app-frontend .` e `docker run -d -p 127.0.0.1:8080:80 ramons-app-frontend`).

5. Aponte o proxy do host para `127.0.0.1:8080` (o container só escuta em loopback). Exemplo em nginx:

   ```nginx
   server {
       server_name app.seudominio.com;
       # listen 443 ssl; certificados: por conta do dono do proxy
       location / {
           proxy_pass http://127.0.0.1:8080;
           proxy_set_header Host $host;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   ```

6. Abra `https://app.seudominio.com`, entre e confira. Se o login falhar por rede, revise `VITE_API_URL` (rebuild) e `CORS_ORIGIN`.

### Atualizando

```bash
git pull && docker compose up -d --build
```

Quem estava com o app aberto durante a troca recebe uma tela "Recarregar" se uma tela nova não existir mais no servidor (o app tenta recarregar sozinho uma vez).

## Limitações conhecidas

- Sem service worker/PWA offline: o app precisa de conexão. O `manifest` permite só "adicionar à tela inicial".
- `VITE_API_URL` é fixa por build (uma imagem por ambiente).
- O JWT (30 dias, sem refresh) fica em cookie `HttpOnly` definido pela API; o app descobre a sessão com `GET /auth/me` ao abrir. Ao expirar ou dar 401, volta ao login. `COOKIE_SECURE`/`COOKIE_SAME_SITE` no backend; front e API precisam estar no mesmo site (ex.: `app.x.com` e `api.x.com`) com `SameSite=lax`, ou sites distintos com `none`.
- Fotos do iPhone em HEIC/HEVC podem ser recusadas pelo backend (415); o app recorta e comprime no navegador antes de enviar.
