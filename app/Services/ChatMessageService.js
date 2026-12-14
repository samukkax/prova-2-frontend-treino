import { MessageModel } from '../Models/index.js'

export default {
    async save({ groupId, userId, authorName, message }) {
        const created = await MessageModel.create({
            group_id: Number(groupId),
            user_id: Number(userId),
            author_name: authorName,
            message
        })
        return created.toJSON()
    },

    async latestByRoom(groupId, limit = 20) {
        const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20))
        const rows = await MessageModel.findAll({
            where: { group_id: Number(groupId) },
            order: [['created_at', 'DESC'], ['id', 'DESC']],
            limit: safeLimit,
            attributes: ['id', 'group_id', 'user_id', 'author_name', 'message', 'created_at']
        })
        return rows.map((row) => row.toJSON()).reverse()
    }
}
