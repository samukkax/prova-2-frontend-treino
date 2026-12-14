import WorkoutService from '../../Services/WorkoutService.js'

export default {
    async list(request, response) {
        return response.json(await WorkoutService.listByUser(request.userId))
    },

    async create(request, response) {
        const { title, category, duration_minutes, notes, workout_date } = request.body ?? {}
        if (!title || !category || !duration_minutes || !workout_date) {
            return response.status(400).json({ error: 'Preencha título, categoria, duração e data.' })
        }
        const created = await WorkoutService.createForUser(request.userId, { title, category, duration_minutes, notes, workout_date })
        return response.status(201).json(created)
    },

    async update(request, response) {
        const updated = await WorkoutService.updateForUser(request.userId, Number(request.params.id), request.body ?? {})
        if (!updated) {
            return response.status(404).json({ error: 'Treino não encontrado.' })
        }
        return response.json(updated)
    },

    async remove(request, response) {
        const isDeleted = await WorkoutService.removeForUser(request.userId, Number(request.params.id))
        if (!isDeleted) {
            return response.status(404).json({ error: 'Treino não encontrado.' })
        }
        return response.status(204).send()
    }
}
