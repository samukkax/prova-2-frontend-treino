import client from 'prom-client'

const register = new client.Registry()
client.collectDefaultMetrics({ register })

export const httpRequestsTotal = new client.Counter({
    name: 'http_requests_total',
    help: 'Total de requisições HTTP recebidas pela API',
    labelNames: ['method', 'route', 'status'],
    registers: [register]
})

export const cacheHitsTotal = new client.Counter({
    name: 'cache_hits_total',
    help: 'Total de acertos (HIT) no cache Redis',
    labelNames: ['entity'],
    registers: [register]
})

export const cacheMissesTotal = new client.Counter({
    name: 'cache_misses_total',
    help: 'Total de falhas (MISS) no cache Redis',
    labelNames: ['entity'],
    registers: [register]
})

export const jobsDispatchedTotal = new client.Counter({
    name: 'jobs_dispatched_total',
    help: 'Total de Jobs despachados para filas RabbitMQ',
    labelNames: ['job'],
    registers: [register]
})

export default register
