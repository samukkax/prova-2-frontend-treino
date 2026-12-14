import { createEvent } from '../../../utils/event.js'
import GroupService from '../../Services/GroupService.js'
import { addPresence, removePresence } from '../../../utils/presence.js'

export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        if (!roomId) {
            return
        }
        const isMember = await GroupService.isUserMember(socket.data.userId, roomId)
        if (!isMember) {
            socket.emit('chat:error', { message: 'Você precisa participar deste grupo para entrar na sala.' })
            return
        }
        const previousRoomId = socket.data.roomId
        if (previousRoomId && previousRoomId !== roomId) {
            socket.leave(`room:${previousRoomId}`)
            const prevUsers = removePresence(previousRoomId, socket.id)
            await notify('chat:presence', { roomId: previousRoomId, users: prevUsers })
        }
        socket.join(`room:${roomId}`)
        socket.data.roomId = roomId
        const users = addPresence(roomId, socket.id, { id: socket.data.userId, name: socket.data.userName })
        await notify('chat:presence', { roomId, users })
    }
})
