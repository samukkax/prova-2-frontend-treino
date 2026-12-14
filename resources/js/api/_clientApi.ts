import axios, { AxiosError } from 'axios'

export const clearAuthCookie = (): void => {
    document.cookie = 'auth_token=; path=/; max-age=0; SameSite=Strict'
}

export const hasAuthCookie = (): boolean => document.cookie.includes('auth_token=')

export const requireAuth = (): boolean => {
    if (!hasAuthCookie()) {
        window.location.href = '/login'
        return false
    }
    return true
}

export const clientApi = axios.create({
    baseURL: '/api',
    withCredentials: true
})

clientApi.interceptors.response.use(
    (response) => response,
    (error: AxiosError<{ error?: string }>) => {
        const isUnauthorized = error.response?.status === 401
        const isLoginPage = window.location.pathname.startsWith('/login')
        if (isUnauthorized && !isLoginPage) {
            clearAuthCookie()
            window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

export const getErrorMessage = (error: unknown): string => {
    if (axios.isAxiosError<{ error?: string }>(error)) {
        return error.response?.data?.error ?? error.message
    }
    if (error instanceof Error) {
        return error.message
    }
    return 'Erro inesperado ao comunicar com a API.'
}
