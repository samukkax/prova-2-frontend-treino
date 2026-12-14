import { createEvent } from '../../../utils/event.js'

export default createEvent({
    name: 'chat:typing',
    handle: async (_payload, { socket, notify }) => {
        const roomId = Number(socket.data.roomId)
        if (!roomId) {
            return
        }
        await notify('chat:typing', {
            roomId,
            userId: socket.data.userId,
            authorName: socket.data.userName
        })
    }
})
