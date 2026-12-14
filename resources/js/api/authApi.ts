import { clientApi, clearAuthCookie } from './_clientApi'
import type { LoginResponse, User, UserCreate } from '../types/models'

export const authApi = {
    login: async (email: string, password: string): Promise<LoginResponse> => {
        const body = new URLSearchParams({ email, password })
        const { data } = await clientApi.post<LoginResponse>('/login', body)
        return data
    },
    register: async (payload: UserCreate): Promise<User> => {
        const { data } = await clientApi.post<User>('/users', payload)
        return data
    },
    logout: async (): Promise<void> => {
        await clientApi.post('/logout')
        clearAuthCookie()
    }
}
