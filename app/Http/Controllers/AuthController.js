import UserService from '../../Services/UserService.js'

const COOKIE_MAX_AGE = 86400

export default {
    async register(request, response) {
        const { name, email, password } = request.body ?? {}
        if (!name || !email || !password || String(password).length < 6) {
            return response.status(400).json({ error: 'Informe nome, e-mail e senha (mín. 6 caracteres).' })
        }
        const user = await UserService.register({ name, email, password })
        return response.status(201).json(user)
    },

    async login(request, response) {
        const { email, password } = request.body ?? {}
        if (!email || !password) {
            return response.status(400).json({ error: 'Informe e-mail e senha.' })
        }
        const result = await UserService.authenticate({ email, password })
        if (!result) {
            return response.status(401).json({ error: 'E-mail ou senha inválidos.' })
        }
        response.setHeader('Set-Cookie', `auth_token=${result.token}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Strict`)
        return response.json(result)
    },

    async logout(_request, response) {
        response.setHeader('Set-Cookie', 'auth_token=; Path=/; Max-Age=0; SameSite=Strict')
        return response.json({ ok: true })
    }
}
