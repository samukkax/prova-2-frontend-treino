import { GroupModel, UserGroupModel } from '../Models/index.js'
import CacheService from './CacheService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'

const SYNC_QUEUE = 'sync-elastic'

export default {
    async listPaginated(page = 1, limit = 10) {
        const safePage = Math.max(1, Number(page) || 1)
        const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10))
        const cacheKey = `groups:list:p${safePage}:l${safeLimit}`
        return CacheService.getOrSet('groups', cacheKey, 60, async () => {
            const offset = (safePage - 1) * safeLimit
            const { count, rows } = await GroupModel.findAndCountAll({
                order: [['id', 'ASC']],
                limit: safeLimit,
                offset
            })
            const next = offset + rows.length < count ? safePage + 1 : null
            return { page: safePage, limit: safeLimit, total: count, next, data: rows.map((r) => r.toJSON()) }
        })
    },

    async listAllRaw() {
        const rows = await GroupModel.findAll({ order: [['id', 'ASC']] })
        return rows.map((row) => row.toJSON())
    },

    async create({ name, modality, description }) {
        const created = await GroupModel.create({
            name: name.trim(),
            modality: modality.trim(),
            description: (description ?? '').trim()
        })
        const plain = created.toJSON()
        await CacheService.invalidatePrefix('groups:list:')
        await SyncElasticJob.dispatch(SYNC_QUEUE, { action: 'index', group: plain })
        return plain
    },

    async update(groupId, { name, modality, description }) {
        const group = await GroupModel.findByPk(groupId)
        if (!group) {
            return null
        }
        await group.update({
            name: name ? name.trim() : group.name,
            modality: modality ? modality.trim() : group.modality,
            description: description !== undefined ? description.trim() : group.description
        })
        const plain = group.toJSON()
        await CacheService.invalidatePrefix('groups:list:')
        await SyncElasticJob.dispatch(SYNC_QUEUE, { action: 'index', group: plain })
        return plain
    },

    async remove(groupId) {
        const deleted = await GroupModel.destroy({ where: { id: groupId } })
        if (deleted === 0) {
            return false
        }
        await CacheService.invalidatePrefix('groups:list:')
        await SyncElasticJob.dispatch(SYNC_QUEUE, { action: 'delete', id: Number(groupId) })
        return true
    },

    async listUserGroups(userId) {
        const links = await UserGroupModel.findAll({ where: { user_id: userId } })
        const ids = links.map((link) => link.group_id)
        if (ids.length === 0) {
            return []
        }
        const rows = await GroupModel.findAll({ where: { id: ids }, order: [['id', 'ASC']] })
        return rows.map((row) => row.toJSON())
    },

    async syncUserGroups(userId, groupIds) {
        const uniqueIds = [...new Set(groupIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))]
        await UserGroupModel.destroy({ where: { user_id: userId } })
        if (uniqueIds.length > 0) {
            await UserGroupModel.bulkCreate(uniqueIds.map((group_id) => ({ user_id: userId, group_id })))
        }
        return this.listUserGroups(userId)
    },

    async removeUserGroup(userId, groupId) {
        const deleted = await UserGroupModel.destroy({ where: { user_id: userId, group_id: Number(groupId) } })
        return deleted > 0
    },

    async isUserMember(userId, groupId) {
        const count = await UserGroupModel.count({ where: { user_id: userId, group_id: Number(groupId) } })
        return count > 0
    }
}
