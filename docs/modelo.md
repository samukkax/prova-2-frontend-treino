# Modelo de Dados · TreinoSquad

- **Entidades:** users (Atletas), workouts (Treinos) e groups (Grupos de Treino)
- **Relação 1×N:** users 1 — N workouts
- **Relação N×N:** users N — N groups (tabela pivô user_groups)
- **Upload de imagem:** campo picture em users (volume /app/storage)
- **Chat:** tabela messages gravada apenas pelo worker SaveMessageJob

```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string email UK
        string password "hash bcrypt"
        string picture "nullable"
        timestamp created_at
    }
    WORKOUTS {
        int id PK
        int user_id FK
        string title
        string category
        int duration_minutes
        text notes
        date workout_date
        timestamp created_at
    }
    GROUPS {
        int id PK
        string name
        string modality
        text description
        timestamp created_at
    }
    USER_GROUPS {
        int id PK
        int user_id FK
        int group_id FK
        timestamp created_at
    }
    MESSAGES {
        int id PK
        int group_id FK
        int user_id FK
        string author_name
        text message
        timestamp created_at
    }
    USERS ||--o{ WORKOUTS : "1:N"
    USERS ||--o{ USER_GROUPS : "participa"
    GROUPS ||--o{ USER_GROUPS : "N:N"
    GROUPS ||--o{ MESSAGES : "sala"
    USERS ||--o{ MESSAGES : "envia"
```
