import { createEvent } from '../../../utils/event.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(socket.data.roomId)
        const text = (payload?.text ?? '').trim()
        if (!roomId || !text) {
            return
        }
        const msg = {
            roomId,
            userId: socket.data.userId,
            authorName: socket.data.userName,
            text,
            createdAt: new Date().toISOString()
        }
        await notify('chat:message', msg)
        await SaveMessageJob.dispatch('save-message', msg)
    }
})
