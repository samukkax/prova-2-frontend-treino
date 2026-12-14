import fs from 'node:fs'
import path from 'node:path'
import UserService from '../../Services/UserService.js'

const ALLOWED_EXTS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']

export default {
    async upload(request, response) {
        const file = request.files?.picture
        if (!file || Array.isArray(file)) {
            return response.status(400).json({ error: 'Envie uma imagem no campo "picture".' })
        }
        const ext = path.extname(file.name).toLowerCase()
        if (!ALLOWED_EXTS.includes(ext)) {
            return response.status(400).json({ error: 'Extensão inválida. Use jpg, jpeg, png, gif ou webp.' })
        }
        const filename = `user-${request.userId}-${Date.now()}${ext}`
        await file.mv(path.resolve('storage', filename))
        const user = await UserService.updatePicture(request.userId, filename)
        return response.json(user)
    },

    async show(request, response) {
        const user = await UserService.getProfile(request.userId)
        if (!user?.picture) {
            return response.status(404).json({ error: 'Nenhuma foto cadastrada.' })
        }
        const filePath = path.resolve('storage', path.basename(user.picture))
        if (!fs.existsSync(filePath)) {
            return response.status(404).json({ error: 'Arquivo não encontrado no volume.' })
        }
        return response.sendFile(filePath)
    }
}
