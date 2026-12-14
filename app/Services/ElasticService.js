import { elasticRequest } from '../../database/connections/elastic.js'

const INDEX_NAME = 'groups'

export default {
    async indexGroup(group) {
        const doc = { id: group.id, name: group.name, modality: group.modality, description: group.description }
        await elasticRequest(`/${INDEX_NAME}/_doc/${group.id}?refresh=true`, {
            method: 'PUT',
            body: JSON.stringify(doc)
        })
    },

    async deleteGroup(groupId) {
        await elasticRequest(`/${INDEX_NAME}/_doc/${groupId}?refresh=true`, { method: 'DELETE' })
    },

    async searchGroups(queryText, page = 1, limit = 10) {
        const safePage = Math.max(1, Number(page) || 1)
        const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10))
        const from = (safePage - 1) * safeLimit
        const trimmed = (queryText ?? '').trim()
        const query = trimmed
            ? { multi_match: { query: trimmed, fields: ['name^2', 'modality', 'description'], fuzziness: 'AUTO' } }
            : { match_all: {} }
        const res = await elasticRequest(`/${INDEX_NAME}/_search`, {
            method: 'POST',
            body: JSON.stringify({ from, size: safeLimit, query })
        })
        if (!res.isOk || !res.body?.hits) {
            return { page: safePage, limit: safeLimit, total: 0, next: null, data: [] }
        }
        const total = res.body.hits.total?.value ?? 0
        const data = res.body.hits.hits.map((hit) => hit._source)
        const next = from + data.length < total ? safePage + 1 : null
        return { page: safePage, limit: safeLimit, total, next, data }
    }
}
