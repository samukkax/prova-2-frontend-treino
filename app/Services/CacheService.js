import { getRedis } from '../../database/connections/redis.js'
import { cacheHitsTotal, cacheMissesTotal } from '../../utils/metrics.js'

const DEFAULT_TTL_SECONDS = 60

export default {
    async getOrSet(entity, key, ttlSeconds, fetcher) {
        const redis = await getRedis()
        const cached = await redis.get(key)
        if (cached) {
            cacheHitsTotal.inc({ entity })
            return { data: JSON.parse(cached), cacheStatus: 'HIT' }
        }
        cacheMissesTotal.inc({ entity })
        const fresh = await fetcher()
        await redis.set(key, JSON.stringify(fresh), { EX: ttlSeconds || DEFAULT_TTL_SECONDS })
        return { data: fresh, cacheStatus: 'MISS' }
    },

    async invalidatePrefix(prefix) {
        const redis = await getRedis()
        const keys = await redis.keys(`${prefix}*`)
        if (keys.length === 0) {
            return
        }
        await redis.del(keys)
    }
}
