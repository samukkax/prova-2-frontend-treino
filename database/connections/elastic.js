import 'dotenv/config'

const host = process.env.ELASTIC_HOST || 'elasticsearch_host'
const port = Number(process.env.ELASTIC_PORT || 9200)
export const ELASTIC_BASE_URL = `http://${host}:${port}`

export async function elasticRequest(urlPath, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers ?? {}) }
    const response = await fetch(`${ELASTIC_BASE_URL}${urlPath}`, { ...options, headers })
    const text = await response.text()
    const body = text ? JSON.parse(text) : null
    return { status: response.status, isOk: response.ok, body }
}
