import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
    root: 'resources',
    plugins: [react()],
    server: {
        host: '0.0.0.0',
        port: 5172
    },
    build: {
        outDir: '../public',
        emptyOutDir: true,
        manifest: true,
        rollupOptions: {
            input: {
                index: path.resolve(process.cwd(), 'resources/index.html'),
                login: path.resolve(process.cwd(), 'resources/login.html'),
                users: path.resolve(process.cwd(), 'resources/users.html'),
                profile: path.resolve(process.cwd(), 'resources/profile.html'),
                avatar: path.resolve(process.cwd(), 'resources/avatar.html'),
                workouts: path.resolve(process.cwd(), 'resources/workouts.html'),
                groups: path.resolve(process.cwd(), 'resources/groups.html'),
                'my-groups': path.resolve(process.cwd(), 'resources/my-groups.html'),
                search: path.resolve(process.cwd(), 'resources/search.html'),
                chat: path.resolve(process.cwd(), 'resources/chat.html')
            }
        }
    }
})
