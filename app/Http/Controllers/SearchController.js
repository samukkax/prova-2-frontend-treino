import ElasticService from '../../Services/ElasticService.js'

export default {
    async searchGroups(request, response) {
        const result = await ElasticService.searchGroups(request.query.q, request.query.page, request.query.limit)
        return response.json(result)
    }
}
