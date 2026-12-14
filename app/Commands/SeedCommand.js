import bcrypt from 'bcrypt'
import { createCommand } from '../../utils/command.js'
import { UserModel, WorkoutModel, GroupModel, UserGroupModel, MessageModel } from '../Models/index.js'

const SEED_USERS = [
    { name: 'Samuel Oliveira', email: 'teste@treinosquad.com' },
    { name: 'Ana Beatriz', email: 'ana@treinosquad.com' },
    { name: 'Carlos Eduardo', email: 'carlos@treinosquad.com' },
    { name: 'Mariana Costa', email: 'mariana@treinosquad.com' },
    { name: 'Rafael Mendes', email: 'rafael@treinosquad.com' },
    { name: 'Juliana Rocha', email: 'juliana@treinosquad.com' },
    { name: 'Lucas Ferreira', email: 'lucas@treinosquad.com' },
    { name: 'Fernanda Alves', email: 'fernanda@treinosquad.com' },
    { name: 'Pedro Henrique', email: 'pedro@treinosquad.com' },
    { name: 'Camila Duarte', email: 'camila@treinosquad.com' },
    { name: 'Bruno Nogueira', email: 'bruno@treinosquad.com' },
    { name: 'Larissa Ribeiro', email: 'larissa@treinosquad.com' }
]

const SEED_GROUPS = [
    { name: 'Corrida Matinal Atibaia', modality: 'Corrida', description: 'Treinos leves de 5km e 10km no Lago do Major.' },
    { name: 'Força & Hipertrofia', modality: 'Musculação', description: 'Divisões PPL focadas em progressão de carga.' },
    { name: 'Pedal Serra do Itapetinga', modality: 'Ciclismo', description: 'Saídas de MTB e speed aos sábados cedo.' },
    { name: 'Calistenia & Mobilidade', modality: 'Calistenia', description: 'Barras, paralelas, core e alongamento.' },
    { name: 'Natação Resistência', modality: 'Natação', description: 'Séries técnicas de crawl e respiração bilateral.' },
    { name: 'Cross & Condicionamento', modality: 'Funcional', description: 'Circuitos metabólicos intensos de 35 minutos.' }
]

export default createCommand({
    name: 'seed',
    description: 'Popula atletas, treinos, grupos, vínculos N×N e mensagens com senha bcrypt.',
    handle: async () => {
        const passwordHash = await bcrypt.hash('123456', 10)
        const users = []
        for (const item of SEED_USERS) {
            const [user] = await UserModel.findOrCreate({
                where: { email: item.email },
                defaults: { name: item.name, email: item.email, password: passwordHash }
            })
            users.push(user)
        }
        const groups = []
        for (const item of SEED_GROUPS) {
            const [group] = await GroupModel.findOrCreate({ where: { name: item.name }, defaults: item })
            groups.push(group)
        }
        const [mainUser, secondUser] = users
        const workoutCount = await WorkoutModel.count({ where: { user_id: mainUser.id } })
        if (workoutCount === 0) {
            await WorkoutModel.bulkCreate([
                { user_id: mainUser.id, title: 'Treino A - Peito e Tríceps', category: 'Musculação', duration_minutes: 55, notes: 'Supino inclinado 4x10.', workout_date: '2026-12-10' },
                { user_id: mainUser.id, title: 'Corrida Ritmada 6km', category: 'Corrida', duration_minutes: 34, notes: 'Pace médio 5:40/km.', workout_date: '2026-12-12' },
                { user_id: mainUser.id, title: 'Mobilidade + Core', category: 'Calistenia', duration_minutes: 25, notes: 'Prancha 3x60s.', workout_date: '2026-12-13' }
            ])
        }
        await UserGroupModel.findOrCreate({ where: { user_id: mainUser.id, group_id: groups[0].id } })
        await UserGroupModel.findOrCreate({ where: { user_id: mainUser.id, group_id: groups[1].id } })
        await UserGroupModel.findOrCreate({ where: { user_id: secondUser.id, group_id: groups[0].id } })
        await UserGroupModel.findOrCreate({ where: { user_id: secondUser.id, group_id: groups[1].id } })
        const msgCount = await MessageModel.count({ where: { group_id: groups[0].id } })
        if (msgCount === 0) {
            await MessageModel.bulkCreate([
                { group_id: groups[0].id, user_id: secondUser.id, author_name: secondUser.name, message: 'Quem anima 5km amanhã às 6h30?' },
                { group_id: groups[0].id, user_id: mainUser.id, author_name: mainUser.name, message: 'Tô dentro! Vou aquecer 10 min antes.' }
            ])
        }
        console.log('✓ Seed OK! Logins: teste@treinosquad.com / ana@treinosquad.com (senha: 123456)')
    }
})
