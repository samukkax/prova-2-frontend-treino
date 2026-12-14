import { createCommand } from '../../utils/command.js'
import sequelize from '../../database/connections/sequelize.js'

const QUERIES = [
    `CREATE TABLE IF NOT EXISTS users (id SERIAL PRIMARY KEY, name VARCHAR(120) NOT NULL, email VARCHAR(160) NOT NULL UNIQUE, password VARCHAR(255) NOT NULL, picture VARCHAR(255) NULL, created_at TIMESTAMP NOT NULL DEFAULT NOW());`,
    `CREATE TABLE IF NOT EXISTS workouts (id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, title VARCHAR(140) NOT NULL, category VARCHAR(80) NOT NULL, duration_minutes INTEGER NOT NULL, notes TEXT NULL, workout_date DATE NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT NOW());`,
    `CREATE TABLE IF NOT EXISTS groups (id SERIAL PRIMARY KEY, name VARCHAR(120) NOT NULL, modality VARCHAR(80) NOT NULL, description TEXT NOT NULL DEFAULT '', created_at TIMESTAMP NOT NULL DEFAULT NOW());`,
    `CREATE TABLE IF NOT EXISTS user_groups (id SERIAL PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE, created_at TIMESTAMP NOT NULL DEFAULT NOW(), UNIQUE (user_id, group_id));`,
    `CREATE TABLE IF NOT EXISTS messages (id SERIAL PRIMARY KEY, group_id INTEGER NOT NULL REFERENCES groups(id) ON DELETE CASCADE, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, author_name VARCHAR(120) NOT NULL, message TEXT NOT NULL, created_at TIMESTAMP NOT NULL DEFAULT NOW());`
]

export default createCommand({
    name: 'migrate',
    description: 'Cria todas as tabelas do TreinoSquad no PostgreSQL.',
    handle: async () => {
        for (const query of QUERIES) {
            await sequelize.query(query)
        }
        console.log('✓ Migrations executadas com sucesso (5 tabelas prontas).')
    }
})
