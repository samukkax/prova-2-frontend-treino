# Arquitetura — TreinoSquad

```mermaid
flowchart LR
    Browser[Navegador · React + TS] -->|HTTP / WS :8080| Nginx
    IA[Harness / Cliente IA] -->|MCP :3003| MCP

    subgraph edge-network [Rede de Borda]
        Nginx[nginx-container]
        Vite[nodevitecompiler]
        Web[nodeweb · _web.js]
        WS[nodewebsocket · _websocket.js]
        Grafana[grafana :3002]
    end

    subgraph data-network [Rede de Dados]
        PG[(PostgreSQL)]
        Redis[(Redis Cache)]
        RMQ[[RabbitMQ]]
        ES[(Elasticsearch)]
        WMsg[worker · save-message]
        WES[worker · sync-elastic]
        Cmd[nodecommand · _command.js]
        MCP[nodemcp · _mcp.js]
        Prom[Prometheus]
    end
    Vite -->|public-volume| Nginx
    Nginx -->|/api| Web
    Nginx -->|/socket.io| WS
    Web --> PG
    Web --> Redis
    Web --> ES
    Web -->|SyncElasticJob| RMQ
    WS -->|fanout + SaveMessageJob| RMQ
    RMQ --> WMsg --> PG
    RMQ --> WES --> ES
    Cmd --> PG
    Cmd --> ES
    MCP --> PG
    MCP --> ES
    Prom -->|/metrics| Web
    Grafana --> Prom
```

## Decisões de Isolamento

- **Borda vs. Dados:** Postgres, Redis, Elasticsearch, Prometheus e `/api/metrics` ficam apenas na `data-network`, inacessíveis pelo host.
- **Regras centralizadas:** `app/Services/` concentra toda regra de negócio compartilhada pelos 5 entrypoints (`_web.js`, `_websocket.js`, `_worker.js`, `_command.js` e `_mcp.js`).
