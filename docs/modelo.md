# Modelo de Dados — TreinoSquad

```mermaid
erDiagram
    users ||--o{ workouts : "registra (1:N)"
    users ||--o{ user_groups : "participa"
    groups ||--o{ user_groups : "agrupa"
    groups ||--o{ messages : "possui (1:N)"
    users ||--o{ messages : "envia (1:N)"

    users {
        int id PK
        string name
        string email UK
        string password_hash
        string picture
    }
    workouts {
        int id PK
        int user_id FK
        string title
        string category
        int duration_minutes
        date workout_date
    }
    groups {
        int id PK
        string name
        string modality
        string description
    }
    user_groups {
        int user_id PK,FK
        int group_id PK,FK
    }
    messages {
        int id PK
        int group_id FK
        int user_id FK
        string author_name
        text message
    }
```

## Resumo das Relações

- **1×N (`users` → `workouts`):** cada atleta gerencia seus próprios treinos via rotas contextuais (`/api/me/workouts`).
- **N×N (`users` ↔ `groups`):** tabela pivô `user_groups` controla quais salas de treino o atleta participa.
- **Chat (`groups` / `users` → `messages`):** mensagens gravadas de forma assíncrona pelo worker `SaveMessageJob`.
- **Upload de imagem:** armazenada em volume compartilhado e referenciada pelo campo `users.picture`.
