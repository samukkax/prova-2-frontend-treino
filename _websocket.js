import 'dotenv/config'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Command } from 'commander'
import { Server } from 'socket.io'
import jwt from 'jsonwebtoken'
import loadEvents from './utils/loadEvents.js'
import UserService from './app/Services/UserService.js'
import { removePresence } from './utils/presence.js'
import { getRabbitChannel, publishToExchange } from './database/connections/rabbit.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const program = new Command()
program
    .option('--exchange <exchange>', 'Exchange fanout', 'notifications')
    .option('--port <port>', 'Porta do websocket', '3001')
    .parse(process.argv)

const { exchange, port } = program.opts()
const events = await loadEvents(path.join(__dirname, 'app', 'Events'))

const extractCookie = (raw, key) => {
    for (const part of (raw ?? '').split(';')) {
        const idx = part.indexOf('=')
        if (idx === -1) {
            continue
        }
        if (part.slice(0, idx).trim() === key) {
            return decodeURIComponent(part.slice(idx + 1).trim())
        }
    }
    return null
}

const server = http.createServer()
const io = new Server(server, { cors: { origin: true, credentials: true } })

io.use(async (socket, next) => {
    const token = extractCookie(socket.handshake.headers.cookie, 'auth_token')
    if (!token) {
        return next(new Error('Token ausente'))
    }
    try {
        const { id } = jwt.verify(token, process.env.JWT_SECRET)
        const user = await UserService.getProfile(id)
        if (!user) {
            return next(new Error('Usuário inválido'))
        }
        socket.data.userId = user.id
        socket.data.userName = user.name
        return next()
    } catch {
        return next(new Error('Token inválido ou expirado'))
    }
})

const notify = async (event, data) => publishToExchange(exchange, { event, data })

const startExchangeListener = async () => {
    while (true) {
        try {
            const ch = await getRabbitChannel()
            await ch.assertExchange(exchange, 'fanout', { durable: false })
            const { queue } = await ch.assertQueue('', { exclusive: true })
            await ch.bindQueue(queue, exchange, '')
            ch.consume(queue, (raw) => {
                if (!raw) {
                    return
                }
                const { event, data } = JSON.parse(raw.content.toString())
                if (data?.roomId) {
                    io.to(`room:${data.roomId}`).emit(event, data)
                }
                ch.ack(raw)
            })
            console.log(`[websocket] Fila dinâmica ligada ao exchange "${exchange}".`)
            return
        } catch (error) {
            console.log(`[websocket] Aguardando RabbitMQ... (${error.message})`)
            await new Promise((r) => setTimeout(r, 3000))
        }
    }
}

io.on('connection', (socket) => {
    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => event.handle(payload, { socket, notify }))
    }
    socket.on('disconnect', async () => {
        if (!socket.data.roomId) {
            return
        }
        const users = removePresence(socket.data.roomId, socket.id)
        await notify('chat:presence', { roomId: socket.data.roomId, users })
    })
})

await startExchangeListener()
server.listen(Number(port), () => {
    console.log(`[websocket] Pronto na porta ${port} com ${Object.keys(events).length} event(s).`)
})
