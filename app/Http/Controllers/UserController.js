import UserService from '../../Services/UserService.js'

export default {
    async list(request, response) {
        const { data, cacheStatus } = await UserService.listPaginated(request.query.page, request.query.limit)
        response.setHeader('X-Cache', cacheStatus)
        return response.json(data)
    }
}
