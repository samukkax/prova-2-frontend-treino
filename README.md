# TreinoSquad — Prova 2 de Front-End (UNIFAAT 2026.2)

Aplicação distribuída de **registro de treinos pessoais e grupos comunitários** construída com Docker Compose, Node.js (ES Modules), PostgreSQL, Redis, RabbitMQ, Elasticsearch, Socket.IO, Prometheus, Grafana, Servidor MCP e Frontend em React + TypeScript (`strict: true`).

- **Aluno (Grupo de 1):** Samuel Oliveira — RA `3917176`
- **GitHub:** https://github.com/samukkax
- **Repositório:** https://github.com/samukkax/prova-2-frontend-treino

## Arquitetura e Entrypoints

| Entrypoint | Container | Unidade de Execução | Papel |
|---|---|---|---|
| `_web.js` | `nodeweb-container` | Controller | API REST contextual (`/api/*`), JWT em cookie, upload e `/metrics` |
| `_websocket.js` | `nodewebsocket-container` | Event | Chat em tempo real com 3 Events (`chat:join`, `chat:message`, `chat:typing`) e fila dinâmica no exchange `notifications` |
| `_worker.js` | `nodeworkersavemessage-container` / `nodeworkersyncelastic-container` | Job | Consome filas `save-message` (grava chat no Postgres) e `sync-elastic` (indexa grupos no Elasticsearch) |
| `_command.js` | `nodecommand-container` | Command | Comandos pontuais (`migrate`, `seed`, `reindex`) |
| `_mcp.js` | `nodemcp-container` | Tool | Servidor MCP HTTP/stdio com 3 Tools (`buscar_grupos`, `listar_grupos`, `ultimas_mensagens_da_sala`) |

## Redes e Isolamento

- **`edge-network` (borda):** `nginx-container`, `nodevitecompiler-container`, `nodeweb-container`, `nodewebsocket-container` e `grafana-container`.
- **`data-network` (dados):** `postgres-container`, `redis-container`, `rabbitmq-container`, `elasticsearch-container`, `prometheus-container`, workers, `nodecommand-container` e `nodemcp-container`.
- **Portas publicadas no host:** apenas `8080` (Nginx), `3002` (Grafana), `3003` (MCP) e `15672` (painel RabbitMQ). Postgres, Redis, Elasticsearch, Prometheus e `/api/metrics` ficam inacessíveis externamente.

## Como Rodar do Zero

```bash
cp .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

- **Aplicação:** http://localhost:8080/login (`teste@treinosquad.com` / `123456`)
- **Grafana:** http://localhost:3002 (`admin` / `admin` — dashboard `TreinoSquad · Observabilidade`)
- **RabbitMQ:** http://localhost:15672 (`aluno` / `123456`)
- **Servidor MCP:** http://localhost:3003/mcp

## Mapa das 9 Views (React + TypeScript `strict`)

| View | Rota | Recursos Demonstrados |
|---|---|---|
| **V1** | `/login` | Login e cadastro com `bcrypt`, JWT em cookie `auth_token` (`SameSite=Strict`), sem `localStorage` |
| **V2** | `/users` | Listagem paginada (`Paginated<User>`) com selo `X-Cache: HIT / MISS` do Redis |
| **V3** | `/profile` | Perfil contextual via `GET /api/me` e `PUT /api/me` (sem `:id` na URL) + `useRef` |
| **V4** | `/avatar` | Upload validado (`POST /api/me/picture`), preview local e download autenticado via `Blob` |
| **V5** | `/workouts` | CRUD completo 1×N contextual (`/api/me/workouts`) usando fábrica genérica `createCrudApi<T>` |
| **V6** | `/groups` | CRUD completo de grupos com cache Redis e sincronização assíncrona via `SyncElasticJob` |
| **V7** | `/my-groups` | Relação N×N (`user_groups`) carregada em paralelo com `Promise.all` |
| **V8** | `/search` | Busca fuzzy no Elasticsearch (`/api/search/groups`) com debounce de 300 ms e `AbortController` |
| **V9** | `/chat` | Chat por grupo via Socket.IO tipado (`chat:join`, `chat:message`, `chat:typing`), exchange fanout e persistência via worker |

## Regras de Arquitetura e Documentação

- Toda regra de negócio vive em `app/Services/` (`UserService`, `WorkoutService`, `GroupService`, `ChatMessageService`, `CacheService`, `ElasticService`), compartilhada entre Controllers, Events, Jobs, Commands e Tools.
- Diagrama entidade-relacionamento e justificativas de modelagem: [`docs/modelo.md`](./docs/modelo.md).

## Testando o Servidor MCP (`nodemcp`, porta `3003`)

```bash
curl -s http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada.
