import GroupService from '../../Services/GroupService.js'

export default {
    async list(request, response) {
        return response.json(await GroupService.listUserGroups(request.userId))
    },

    async sync(request, response) {
        const groupIds = request.body?.groupIds
        if (!Array.isArray(groupIds)) {
            return response.status(400).json({ error: 'Envie o campo "groupIds" como array de IDs.' })
        }
        const groups = await GroupService.syncUserGroups(request.userId, groupIds)
        return response.json(groups)
    },

    async remove(request, response) {
        const isDeleted = await GroupService.removeUserGroup(request.userId, Number(request.params.id))
        if (!isDeleted) {
            return response.status(404).json({ error: 'Vínculo não encontrado.' })
        }
        return response.status(204).send()
    }
}
