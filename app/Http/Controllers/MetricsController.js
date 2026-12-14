import register from '../../../utils/metrics.js'

export default async function MetricsController(_request, response) {
    response.setHeader('Content-Type', register.contentType)
    return response.send(await register.metrics())
}
