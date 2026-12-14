import UserService from '../../Services/UserService.js'

export default {
    async show(request, response) {
        const user = await UserService.getProfile(request.userId)
        if (!user) {
            return response.status(404).json({ error: 'Usuário não encontrado.' })
        }
        return response.json(user)
    },

    async update(request, response) {
        const { name, email } = request.body ?? {}
        if (!name && !email) {
            return response.status(400).json({ error: 'Informe ao menos nome ou e-mail.' })
        }
        const updated = await UserService.updateProfile(request.userId, { name, email })
        return response.json(updated)
    }
}
