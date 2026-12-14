import { clientApi } from './_clientApi'
import { createCrudApi } from './createCrudApi'
import type { ChatMessage, Group, GroupCreate, GroupUpdate, Paginated } from '../types/models'

const baseGroups = createCrudApi<Group, GroupCreate, GroupUpdate>('groups')

export const groupApi = {
    ...baseGroups,
    listMyGroups: async (signal?: AbortSignal): Promise<Group[]> => {
        const { data } = await clientApi.get<Group[]>('/me/groups', { signal })
        return data
    },
    syncMyGroups: async (groupIds: number[]): Promise<Group[]> => {
        const { data } = await clientApi.post<Group[]>('/me/groups', { groupIds })
        return data
    },
    search: async (query: string, signal?: AbortSignal): Promise<Paginated<Group>> => {
        const { data } = await clientApi.get<Paginated<Group>>('/search/groups', { params: { q: query }, signal })
        return data
    },
    listMessages: async (groupId: number, signal?: AbortSignal): Promise<ChatMessage[]> => {
        const { data } = await clientApi.get<ChatMessage[]>(`/groups/${groupId}/messages`, { signal })
        return data
    }
}
