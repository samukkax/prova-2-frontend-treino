export type OnlineUser = {
    id: number
    name: string
}

export interface ClientToServerEvents {
    'chat:join': (payload: { roomId: number }) => void
    'chat:message': (payload: { roomId: number; text: string }) => void
    'chat:typing': (payload: { roomId: number }) => void
}

export interface ServerToClientEvents {
    'chat:presence': (payload: { roomId: number; users: OnlineUser[] }) => void
    'chat:message': (payload: { roomId: number; userId: number; authorName: string; text: string; createdAt: string }) => void
    'chat:typing': (payload: { roomId: number; userId: number; authorName: string }) => void
    'chat:error': (payload: { message: string }) => void
}
