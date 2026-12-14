export type Group = {
    id: number
    name: string
    modality: string
    description: string
    created_at?: string
}

export type User = {
    id: number
    name: string
    email: string
    picture: string | null
    created_at?: string
    groups?: Pick<Group, 'id' | 'name' | 'modality'>[]
}

export type Workout = {
    id: number
    user_id: number
    title: string
    category: string
    duration_minutes: number
    notes: string | null
    workout_date: string
}

export type ChatMessage = {
    id?: number
    roomId?: number
    group_id?: number
    user_id?: number
    userId?: number
    author_name?: string
    authorName?: string
    message?: string
    text?: string
    created_at?: string
    createdAt?: string
}

export type UserCreate = Omit<User, 'id' | 'picture' | 'created_at' | 'groups'> & { password: string }
export type UserUpdate = Partial<Pick<User, 'name' | 'email'>>
export type WorkoutCreate = Omit<Workout, 'id' | 'user_id'>
export type WorkoutUpdate = Partial<WorkoutCreate>
export type GroupCreate = Omit<Group, 'id' | 'created_at'>
export type GroupUpdate = Partial<GroupCreate>

export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

export type LoginResponse = {
    token: string
    user: User
}
