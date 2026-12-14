export default function ParseCookiesMiddleware(request, _response, next) {
    const raw = request.headers.cookie ?? ''
    const cookies = {}
    for (const pair of raw.split(';')) {
        const idx = pair.indexOf('=')
        if (idx === -1) {
            continue
        }
        const key = pair.slice(0, idx).trim()
        const value = decodeURIComponent(pair.slice(idx + 1).trim())
        if (key) {
            cookies[key] = value
        }
    }
    request.cookies = cookies
    return next()
}
