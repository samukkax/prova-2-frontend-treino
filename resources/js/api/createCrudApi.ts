import { clientApi } from './_clientApi'
import type { Paginated } from '../types/models'

export type ListWithCache<T> = {
    result: Paginated<T>
    cacheStatus: string
}

export const createCrudApi = <T extends { id: number }, TCreate, TUpdate = Partial<TCreate>>(resource: string) => ({
    listPaginated: async (page: number, limit = 10, signal?: AbortSignal): Promise<ListWithCache<T>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit }, signal })
        const cacheStatus = String(response.headers['x-cache'] ?? 'NONE')
        return { result: response.data, cacheStatus }
    },
    listAll: async (signal?: AbortSignal): Promise<T[]> => {
        const { data } = await clientApi.get<T[]>(`/${resource}`, { signal })
        return data
    },
    create: async (body: TCreate): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },
    update: async (id: number, body: TUpdate): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})
