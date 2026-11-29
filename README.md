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

| Variável       | Descrição                                          |
| -------------- | -------------------------------------------------- |
| `VITE_API_URL` | URL base da API (outro domínio), sem barra no fim. |

- `.env.example`: modelo.
- `.env.development`: `http://localhost:3000` (versionado).
- Para produção, defina `VITE_API_URL` no build. Arquivos `.env`, `.env.local` e `.env.*.local` não são versionados.

## Rodando junto com o backend local

O backend fica em `../ramons-app-backend` (detalhes em `docs/backend-api.md`):

```bash
cd ../ramons-app-backend
docker compose -f docker-compose.dev.yml up -d   # Postgres + MinIO (porta 9000)
npm run migrate && npm run seed                  # só na primeira vez ou após mudar o schema
npm run dev                                      # API em http://localhost:3000
```

Depois, no frontend, `npm run dev`. O CORS do backend libera só `http://localhost:5173`: se o Vite subir em outra porta, ajuste `CORS_ORIGIN` no `.env` do backend. Login de desenvolvimento: usuário `ramon`, senha `admin-dev-123`.

## Cliente da API (Orval)

O código de `src/api/generated` é **gerado: não edite à mão**.

```bash
npm run api:sync      # copia ../ramons-app-backend/openapi.json (ou baixa de ${VITE_API_URL}/openapi.json) e roda o Orval
npm run api:generate  # só roda o Orval, a partir de openapi/openapi.json
```

Rode `api:sync` sempre que o backend mudar. Para regerar o spec no backend: `npm run openapi:spec`. Commite `openapi/openapi.json` e o código gerado.

- Hooks e tipos: `src/api/generated/<tag>/` e `src/api/generated/model`.
- Schemas zod: `src/api/generated/zod`.
- Mutator (`src/api/client.ts`): base em `VITE_API_URL`, `Authorization: Bearer` (token em `src/lib/auth-storage.ts`), multipart no upload, erros como `ApiError { status, code?, message, details?, data? }`. Em 401 limpa o token e dispara o evento de `onUnauthorized`.

## Cache (TanStack Query)

- `src/lib/query-client.ts`: as URLs de foto expiram em 300 s, então os dados ficam velhos em 2 min e são relidos a cada 4 min enquanto a tela está aberta. Erros 4xx não são repetidos.
- `src/api/query-keys.ts`: helpers de invalidação para usar no `onSuccess` das mutations (`invalidateNode`, `invalidateChildren`, `invalidateOutOfPlace`, `invalidateAfterTreeChange`, `invalidateAfterTagChange`...). Mover, excluir e mudar status afetam várias listas: use `invalidateAfterTreeChange()`.

## Estrutura

```
src/api/          cliente, query-keys e código gerado
src/components/   componentes (ui/ = shadcn)
src/features/     código por área
src/pages/        telas
src/lib/          utilitários (motion, dayjs, auth-storage, label-colors)
src/hooks/        hooks
```
