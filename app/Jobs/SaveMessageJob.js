import { createJob } from '../../utils/job.js'
import ChatMessageService from '../Services/ChatMessageService.js'

export default createJob({
    name: 'SaveMessageJob',
    handle: async (payload) => {
        const saved = await ChatMessageService.save({
            groupId: payload.roomId,
            userId: payload.userId,
            authorName: payload.authorName,
            message: payload.text
        })
        console.log(`[SaveMessageJob] Mensagem #${saved.id} gravada na sala #${saved.group_id}.`)
    }
})
