import GroupService from '../../Services/GroupService.js'
import ChatMessageService from '../../Services/ChatMessageService.js'

export default {
    async list(request, response) {
        const { data, cacheStatus } = await GroupService.listPaginated(request.query.page, request.query.limit)
        response.setHeader('X-Cache', cacheStatus)
        return response.json(data)
    },

    async create(request, response) {
        const { name, modality, description } = request.body ?? {}
        if (!name || !modality) {
            return response.status(400).json({ error: 'Informe nome e modalidade do grupo.' })
        }
        const created = await GroupService.create({ name, modality, description })
        return response.status(201).json(created)
    },

    async update(request, response) {
        const updated = await GroupService.update(Number(request.params.id), request.body ?? {})
        if (!updated) {
            return response.status(404).json({ error: 'Grupo não encontrado.' })
        }
        return response.json(updated)
    },

    async remove(request, response) {
        const isDeleted = await GroupService.remove(Number(request.params.id))
        if (!isDeleted) {
            return response.status(404).json({ error: 'Grupo não encontrado.' })
        }
        return response.status(204).send()
    },

    async messages(request, response) {
        const groupId = Number(request.params.id)
        const isMember = await GroupService.isUserMember(request.userId, groupId)
        if (!isMember) {
            return response.status(403).json({ error: 'Você precisa participar deste grupo para ler a sala.' })
        }
        return response.json(await ChatMessageService.latestByRoom(groupId, 30))
    }
}
