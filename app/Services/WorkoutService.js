import { WorkoutModel } from '../Models/index.js'

export default {
    async listByUser(userId) {
        const rows = await WorkoutModel.findAll({
            where: { user_id: userId },
            order: [['workout_date', 'DESC'], ['id', 'DESC']]
        })
        return rows.map((row) => row.toJSON())
    },

    async createForUser(userId, { title, category, duration_minutes, notes, workout_date }) {
        const created = await WorkoutModel.create({
            user_id: userId,
            title: title.trim(),
            category: category.trim(),
            duration_minutes: Number(duration_minutes),
            notes: notes ? notes.trim() : null,
            workout_date
        })
        return created.toJSON()
    },

    async updateForUser(userId, workoutId, payload) {
        const workout = await WorkoutModel.findOne({ where: { id: workoutId, user_id: userId } })
        if (!workout) {
            return null
        }
        await workout.update({
            title: payload.title ? payload.title.trim() : workout.title,
            category: payload.category ? payload.category.trim() : workout.category,
            duration_minutes: payload.duration_minutes ? Number(payload.duration_minutes) : workout.duration_minutes,
            notes: payload.notes !== undefined ? payload.notes : workout.notes,
            workout_date: payload.workout_date || workout.workout_date
        })
        return workout.toJSON()
    },

    async removeForUser(userId, workoutId) {
        const deleted = await WorkoutModel.destroy({ where: { id: workoutId, user_id: userId } })
        return deleted > 0
    }
}
