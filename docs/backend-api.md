# Resumo técnico do backend (LoopBack 4) para o frontend

## Arquivos e acesso
- **OpenAPI:** `/home/ramon/Documentos/MyProjects/ramons-app/ramons-app-backend/openapi.json`. Para regerar, rode `npm run openapi:spec` no diretório do backend; isso não precisa de banco nem de `.env`. O servidor também serve o spec em `/openapi.json` e a documentação em `/explorer`.
- **API local:** `http://localhost:3000`.
- **Subir o backend:**
  ```bash
  cd /home/ramon/Documentos/MyProjects/ramons-app/ramons-app-backend
  docker compose -f docker-compose.dev.yml up -d   # Postgres + MinIO (porta 9000) + bucket privado
  npm run migrate && npm run seed                  # só na primeira vez ou após mudança de schema
  npm run dev                                      # ou: nodemon .
  ```
- **Credenciais de desenvolvimento** (só locais): definidas no `.env` do backend, nunca versionadas.
- **CORS:** o `.env` local libera só `http://localhost:5173`. Outra origem recebe `Access-Control-Allow-Origin` ausente. Para outras origens, ajuste `CORS_ORIGIN` (várias, separadas por vírgula).
- **Autenticação:** cookie de sessão `HttpOnly; Secure; SameSite` em tudo, exceto `POST /auth/login`, `POST /auth/logout`, `GET /health`, `/openapi.json` e `/explorer`. O JWT dura 30 dias por padrão, vai no `Set-Cookie` do login (nunca no corpo) e o front envia com `credentials: 'include'`. `GET /auth/me` informa se há sessão.

## Formato de erro (sempre)
```json
{"error": {"statusCode": 409, "message": "texto em português", "code": "NODE_NOT_EMPTY", "details": [{"campo":"/name","mensagem":"...","codigo":"..."}], "data": {}}}
```
- `code` só aparece nos erros especiais.
- `details` só vem em 422. Cada item tem `campo` (por exemplo `/parentId`), `mensagem` e `codigo`.
- `data` leva dados extras. Hoje só o `NODE_NOT_EMPTY` usa.
- Erros que a API conhece ficam abaixo de 500.

**Códigos especiais:**
| code | status | quando |
|---|---|---|
| `NODE_NOT_EMPTY` | 409 | `DELETE /nodes/{id}` num nó com conteúdo e sem `strategy`; `data = {placesCount, itemsCount}` |
| `CONTAINER_NOT_EMPTY` | 409 | `PATCH` com `isContainer=false` num item com conteúdo; use `container-off` |
| `NOT_A_CONTAINER` | 409 | `container-off` num item que já não guarda coisas |
| `INVALID_TARGET` | 422 | mover para si mesmo ou descendente, destino inexistente ou que não guarda coisas |
| `ROOT_NOT_MOVABLE` | 422 | tentar mover a raiz |
| `ROOT_NOT_DELETABLE` | 422 | tentar excluir a raiz |
| `ROOT_STATUS_IMMUTABLE` | 422 | mudar o status da raiz |
| `TAG_NAME_TAKEN` | 409 | etiqueta com nome duplicado (sem acento e sem diferenciar maiúsculas) |
| `UNDO_CONFLICT` | 409 | o nó foi alterado ou excluído depois, ou o local de origem não existe mais |
| `ALREADY_UNDONE` | 409 | operação já desfeita |

Outros erros: 401 (sem token ou token inválido), 404 (nó, token ou etiqueta inexistente), 413 (upload grande demais), 415 (imagem inválida).

## Endpoints
Os ids são inteiros. `*` marca obrigatório; `?` marca campo anulável.

| Método e rota | operationId | Body → resposta |
|---|---|---|
| POST `/auth/login` | `login` | `{username*, password*}` → `{token, expiresAt}` |
| GET `/auth/me` | `getMe` | → `{id, username}` |
| GET `/health` | `getHealth` | → `{status:"ok", uptime}` |
| POST `/photos` | `uploadPhoto` | multipart, campo `file` → `StoredPhotoDto` |
| GET `/places/root` | `getRootPlace` | → `NodeDto` da "Casa" |
| GET `/nodes/{id}` | `getNode` | → `NodeDetailDto` (`NodeDto` + `path`) |
| GET `/nodes/{id}/children` | `getNodeChildren` | query `onlyContainers` → `NodeDto[]` (lugares antes, A–Z) |
| GET `/nodes/{id}/history` | `getNodeHistory` | query `limit` (1–200, padrão 50) e `offset` → `{items, total, limit, offset, hasMore}` |
| POST `/places` | `createPlace` | `{parentId*, name*, description?, photoKey?+thumbKey?, tagIds?, newTags?}` → 201 `NodeDto` |
| POST `/items` | `createItem` | `{parentId*, name*, photoKey*, thumbKey*, hasQuantity*, quantity (obrigatório se hasQuantity), isContainer*, description?, notes?, tagIds?, newTags?}` → 201 `NodeDto` |
| PATCH `/nodes/{id}` | `updateNode` | só os campos enviados mudam: `name, description, notes, hasQuantity, quantity, isContainer, photoKey+thumbKey, tagIds, newTags` → `NodeDto`. `parentId` e `status` são rejeitados com 422 |
| POST `/items/{id}/container-off` | `itemContainerOff` | `{strategy: move_up\|delete_all}` → `NodeDto` |
| GET `/nodes/{id}/delete-preview` | `previewNodeDelete` | → `{placesCount, itemsCount}` |
| DELETE `/nodes/{id}?strategy=move_up\|delete_all` | `deleteNode` | → `{operationId, deletedIds, movedIds}`. É definitivo e não dá para desfazer |
| POST `/nodes/move` | `moveNodes` | `{nodeIds*, targetId*}` → `{undoToken?, movedIds, skippedIds}` |
| GET `/nodes/move-targets` | `listMoveTargets` | query `q`, `excludeIds` (vírgulas) e `limit` (padrão 50, máx. 100) → `[{id, kind, name, path, thumbUrl}]` |
| POST `/nodes/status/out` | `markOutOfPlace` | `{nodeIds*}` → `{undoToken?, changedIds, skippedIds}` |
| POST `/nodes/status/back` | `markBack` | `{nodeIds*}` → mesma resposta de `out` |
| POST `/nodes/status/lend` | `lendNodes` | `{nodeIds*, type*: emprestado\|fora_de_casa, note*, since? (ISO 8601)}` → mesma resposta |
| POST `/nodes/status/return` | `returnNodes` | `{nodeIds*}` → mesma resposta |
| POST `/operations/{undoToken}/undo` | `undoOperation` | → `{undoToken, restoredIds}` |
| GET `/out-of-place/count` | `countOutOfPlace` | → `{count}` |
| GET `/out-of-place` | `listOutOfPlace` | → `OutOfPlaceNodeDto[]` |
| GET `/lent` | `listLent` | → `LentNodeDto[]` |
| GET `/search` | `searchNodes` | query `q`, `tagIds` (vírgulas), `kind`, `limit` (1–100, padrão 20) e `offset` → `{items: NodeDetailDto[], total, limit, offset, hasMore}`. Sem `q` e sem `tagIds` dá 422 |
| GET `/recent?limit=` | `listRecent` | → `RecentNodeDto[]` |
| GET `/pending` | `getPending` | → `{placesWithoutPhoto, emptyPlaces}`, ambos `PendingPlaceDto[]` |
| GET `/tags` | `listTags` | → `TagDto[]` |
| POST `/tags` | `createTag` | `{name*, color*}` → 201 `TagDto` |
| PATCH `/tags/{id}` | `updateTag` | `{name?, color?}`, ao menos um → `TagDto` |
| DELETE `/tags/{id}` | `deleteTag` | → `{id, removedFromNodes}` |

## DTO de nó e enums
**`NodeDto`:**
- `id`, `kind`, `name`, `description?`, `notes?`
- `hasQuantity`, `quantity?`, `isContainer`, `isRoot`, `parentId?`
- `status`, `statusSince?`, `statusNote?`
- `photoUrl?`, `thumbUrl?`
- `tags: [{id, name, color}]`
- `childrenCount`
- `effectiveStatus: {status, inherited, ancestor: {id, name, kind}?}`
- `createdAt`, `updatedAt`

`NodeDetailDto` acrescenta `path: [{id, name, kind}]`, que vai da raiz até o pai. É `[]` na raiz.

**Enums:**
- `kind`: `lugar` | `item`
- `status`: `no_lugar` | `fora_do_lugar` | `emprestado` | `fora_de_casa`
- `effectiveStatus.status`: os mesmos valores de `status`. `inherited=true` quando o status vem de um ancestral.
- **Cores das etiquetas:** `verde`, `azul`, `ambar`, `vermelho`, `roxo`, `rosa`, `ciano`, `cinza`.
- **Ações do histórico:** `criado`, `editado`, `movido`, `status_alterado`, `guarda_coisas_alterado`, `desfeito`, `quantidade_alterada`, `foto_alterada`, `etiquetas_alteradas`, `excluido`, `tirado_do_lugar`, `guardado`, `emprestado`, `fora_de_casa`, `devolvido`.
- **Ações de `/recent`:** `criado`, `editado`, `movido`, `tirado_do_lugar`, `guardado`.

**Outros DTOs:**
- `TagDto` = `{id, name, color, usageCount}`.
- `OutOfPlaceNodeDto` = `{id, kind, name, photoUrl?, thumbUrl?, statusSince?, daysOut, isOverdue, returnPath (texto), returnPathNodes [{id,name}], contents}`. `contents` é uma árvore de `{id, kind, name, status, thumbUrl, children}`.
- `LentNodeDto` = `{id, kind, name, photoUrl?, thumbUrl?, statusSince?, daysOut, type, statusNote?, originPath, originPathNodes}`.
- `RecentNodeDto` = `{id, kind, name, action, actionLabel, at, thumbUrl?, path, pathText}`.
- `HistoryEntryDto` = `{id, action, at, description (pt-BR), changes: [{field, label, before?, after?}], oldPath?, newPath?}`.

## Upload de fotos
- `POST /photos` com `multipart/form-data` e um único campo `file` (JPEG, PNG, WebP ou HEIC/HEIF). O formato é detectado pelo conteúdo, não pelo `Content-Type`.
- O limite padrão é 15 MB (`MAX_UPLOAD_MB`); acima disso, 413.
- Arquivo ausente ou campos extras dão 400. Imagem corrompida ou formato não suportado dá 415.
- O backend corrige a orientação EXIF, recorta ao centro em quadrado, gera WebP 1200×1200 e uma miniatura 300×300, e remove os metadados.
- A resposta é `{photoKey, thumbKey, photoUrl, thumbUrl}`.
- Ao criar ou editar um nó, envie `photoKey` e `thumbKey` juntos, e só os do mesmo upload. Não reaproveite chaves de outro nó.
- As URLs `photoUrl` e `thumbUrl` são assinadas e temporárias (`SIGNED_URL_TTL_SECONDS`, padrão 300 s). Não as guarde: releia o nó para obter novas.
- Em dev as URLs apontam para `http://localhost:9000`.
- O HEIC com HEVC (fotos de iPhone) pode falhar com 415. Converta ou comprima no frontend antes de enviar.
- Fotos enviadas e não usadas são apagadas depois de 24 h.

## `undoToken` e desfazer
- `moveNodes`, `markOutOfPlace`, `markBack`, `lendNodes` e `returnNodes` devolvem um `undoToken`, que é nulo quando nada mudou.
- `POST /operations/{undoToken}/undo` restaura o estado anterior de todos os nós da operação, ou de nenhum. Só dá para desfazer uma vez; repetir dá 409 `ALREADY_UNDONE`.
- Se algum nó foi alterado depois, excluído, ou o local de origem sumiu ou deixou de guardar coisas, o retorno é 409 `UNDO_CONFLICT`. Mudar só etiquetas não bloqueia o desfazer.
- Token desconhecido dá 404. Exclusões não geram `undoToken`.
- Não há prazo no servidor. Os "alguns segundos" do botão são controlados pelo frontend.

## Decisões que o frontend precisa conhecer
- **Status por herança:** mudar o status de um nó não altera `parentId` nem o status dos descendentes. Eles aparecem como fora do lugar por herança em `effectiveStatus`. Um status próprio do descendente vence o herdado.
- **Exclusividade de status:** marcar um status tira o outro, e as duas mudanças ficam no histórico.
- **Itens ignorados:** `skippedIds` lista os nós que já estavam no estado pedido, por exemplo já no destino ou já fora do lugar. Eles não geram erro nem histórico.
- **Tudo ou nada:** em mover e mudar status, se qualquer id for inválido (inexistente ou raiz), nada muda e a resposta é 422.
- **Contador `/out-of-place/count`:** conta **itens**. Soma os itens com status próprio `fora_do_lugar` e os itens dentro de nós nesse status, sem duplicar. Lugares não contam. Se um nó dentro tiver status próprio emprestado ou fora de casa, ele e o conteúdo dele não entram. Exemplo: estojo com 4 itens dá 5.
- **`isOverdue`:** vale quando está fora do lugar há mais de 7 dias.
- **Etiquetas no `PATCH`:** enviar `tagIds` e/ou `newTags` substitui a lista inteira de etiquetas do nó. `newTags` cria a etiqueta ou reaproveita uma de mesmo nome.
- **Excluir etiqueta:** só a remove dos nós, sem alterar os nós e sem gerar histórico.
- **Pendências:** a raiz "Casa" nunca aparece em `/pending`.
- **Busca:** é sem acento nem maiúsculas. Todas as palavras de `q` precisam bater no nome, na descrição ou em alguma etiqueta. `tagIds` exige todas as etiquetas (E, não OU). A raiz pode aparecer nos resultados.
- **Exclusão:** é definitiva e apaga as fotos do MinIO. Use `delete-preview` para mostrar a contagem antes de confirmar.
- **Falha inesperada de banco ou servidor:** erro que a API não prevê (por exemplo, o banco cair) ainda responde 500 com "Erro interno do servidor.". Isso contraria a regra de nunca devolver 500+ do CLAUDE.md. Se quiser, troco por um status abaixo de 500.
- **Produção:** `Dockerfile` e `docker-compose.prod.yml`, com o passo a passo em `doc/deploy.md`. O MinIO não tem porta pública, então o `MINIO_PUBLIC_URL` precisa apontar para um proxy que o alcance. Sem isso, o navegador não consegue abrir as fotos em produção.
