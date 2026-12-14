import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { UserModel, GroupModel } from '../Models/index.js'
import CacheService from './CacheService.js'

const SAFE_ATTRIBUTES = ['id', 'name', 'email', 'picture', 'created_at']

export default {
    async register({ name, email, password }) {
        const cleanEmail = (email ?? '').trim().toLowerCase()
        const existing = await UserModel.findOne({ where: { email: cleanEmail } })
        if (existing) {
            const error = new Error('E-mail já cadastrado.')
            error.status = 409
            throw error
        }
        const passwordHash = await bcrypt.hash(password, 10)
        const created = await UserModel.create({ name: name.trim(), email: cleanEmail, password: passwordHash })
        await CacheService.invalidatePrefix('users:list:')
        return { id: created.id, name: created.name, email: created.email, picture: created.picture }
    },

    async authenticate({ email, password }) {
        const cleanEmail = (email ?? '').trim().toLowerCase()
        const user = await UserModel.findOne({ where: { email: cleanEmail } })
        if (!user) {
            return null
        }
        const isPasswordValid = await bcrypt.compare(password, user.password)
        if (!isPasswordValid) {
            return null
        }
        const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || '1d'
        })
        return { token, user: { id: user.id, name: user.name, email: user.email, picture: user.picture } }
    },

    async listPaginated(page = 1, limit = 5) {
        const safePage = Math.max(1, Number(page) || 1)
        const safeLimit = Math.min(50, Math.max(1, Number(limit) || 5))
        const cacheKey = `users:list:p${safePage}:l${safeLimit}`
        return CacheService.getOrSet('users', cacheKey, 60, async () => {
            const offset = (safePage - 1) * safeLimit
            const { count, rows } = await UserModel.findAndCountAll({
                attributes: SAFE_ATTRIBUTES,
                order: [['id', 'ASC']],
                limit: safeLimit,
                offset
            })
            const next = offset + rows.length < count ? safePage + 1 : null
            return { page: safePage, limit: safeLimit, total: count, next, data: rows.map((r) => r.toJSON()) }
        })
    },

    async getProfile(userId) {
        const user = await UserModel.findByPk(userId, {
            attributes: SAFE_ATTRIBUTES,
            include: [{ model: GroupModel, as: 'groups', attributes: ['id', 'name', 'modality'], through: { attributes: [] } }]
        })
        return user ? user.toJSON() : null
    },

    async updateProfile(userId, { name, email }) {
        const user = await UserModel.findByPk(userId)
        if (!user) {
            return null
        }
        const nextName = name ? name.trim() : user.name
        const nextEmail = email ? email.trim().toLowerCase() : user.email
        await user.update({ name: nextName, email: nextEmail })
        await CacheService.invalidatePrefix('users:list:')
        return { id: user.id, name: user.name, email: user.email, picture: user.picture }
    },

    async updatePicture(userId, filename) {
        const user = await UserModel.findByPk(userId)
        if (!user) {
            return null
        }
        await user.update({ picture: filename })
        await CacheService.invalidatePrefix('users:list:')
        return { id: user.id, name: user.name, email: user.email, picture: user.picture }
    }
}
