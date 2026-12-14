import { createJob } from '../../utils/job.js'
import ElasticService from '../Services/ElasticService.js'

export default createJob({
    name: 'SyncElasticJob',
    handle: async (payload) => {
        if (payload.action === 'delete') {
            await ElasticService.deleteGroup(payload.id)
            console.log(`[SyncElasticJob] Grupo #${payload.id} removido do índice.`)
            return
        }
        await ElasticService.indexGroup(payload.group)
        console.log(`[SyncElasticJob] Grupo #${payload.group.id} (${payload.group.name}) indexado.`)
    }
})
