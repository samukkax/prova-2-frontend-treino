import { publishToQueue } from '../database/connections/rabbit.js'
import { jobsDispatchedTotal } from './metrics.js'

export function createJob({ name, handle }) {
    if (!name || typeof name !== 'string') {
        throw new Error('Job precisa receber um name válido.')
    }
    if (typeof handle !== 'function') {
        throw new Error('Job precisa receber um handle(payload) válido.')
    }
    const dispatch = async (queueName, payload) => {
        await publishToQueue(queueName, { job: name, payload })
        jobsDispatchedTotal.inc({ job: name })
    }
    return { name, handle, dispatch }
}
