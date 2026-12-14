import { httpRequestsTotal } from '../../../utils/metrics.js'

export default function MetricsMiddleware(request, response, next) {
    response.on('finish', () => {
        if (request.path === '/metrics') {
            return
        }
        const route = request.route?.path ?? request.path
        httpRequestsTotal.inc({
            method: request.method,
            route,
            status: String(response.statusCode)
        })
    })
    return next()
}
