import 'dotenv/config'
import { createClient } from 'redis'

const host = process.env.REDIS_HOST || 'redis_host'
const port = Number(process.env.REDIS_PORT || 6379)
const client = createClient({ url: `redis://${host}:${port}` })
const state = { connectPromise: null }

client.on('error', (error) => {
    console.error('[Redis] Erro de conexão:', error.message)
})

export async function getRedis() {
    if (client.isOpen) {
        return client
    }
    if (!state.connectPromise) {
        state.connectPromise = client.connect().catch((error) => {
            state.connectPromise = null
            throw error
        })
    }
    await state.connectPromise
    return client
}

export default client
