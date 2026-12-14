import { clientApi } from './_clientApi'
import { createCrudApi } from './createCrudApi'
import type { User, UserCreate, UserUpdate } from '../types/models'

const baseUsers = createCrudApi<User, UserCreate, UserUpdate>('users')

export const userApi = {
    listPaginated: baseUsers.listPaginated,
    getMe: async (signal?: AbortSignal): Promise<User> => {
        const { data } = await clientApi.get<User>('/me', { signal })
        return data
    },
    updateMe: async (payload: UserUpdate): Promise<User> => {
        const { data } = await clientApi.put<User>('/me', payload)
        return data
    },
    uploadPicture: async (file: File): Promise<User> => {
        const form = new FormData()
        form.append('picture', file)
        const { data } = await clientApi.post<User>('/me/picture', form)
        return data
    },
    fetchPictureBlob: async (signal?: AbortSignal): Promise<Blob> => {
        const { data } = await clientApi.get<Blob>('/me/picture', { responseType: 'blob', signal })
        return data
    }
}
