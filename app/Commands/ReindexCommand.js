import { createCommand } from '../../utils/command.js'
import GroupService from '../Services/GroupService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'

export default createCommand({
    name: 'reindex',
    description: 'Lê todos os grupos no PostgreSQL e despacha um SyncElasticJob por registro.',
    handle: async () => {
        const groups = await GroupService.listAllRaw()
        for (const group of groups) {
            await SyncElasticJob.dispatch('sync-elastic', { action: 'index', group })
        }
        console.log(`✓ ${groups.length} SyncElasticJob(s) despachados para a fila sync-elastic.`)
    }
})
