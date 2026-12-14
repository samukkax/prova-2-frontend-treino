import { z } from 'zod'
import { createTool } from '../../utils/tool.js'
import ChatMessageService from '../Services/ChatMessageService.js'

export default createTool({
    name: 'ultimas_mensagens_da_sala',
    description:
        'Devolve as mensagens mais recentes gravadas no chat de um grupo específico (autor, texto e data), sem dados sensíveis. ' +
        'Use quando perguntarem o que foi conversado ou as últimas mensagens de uma sala/grupo pelo ID. ' +
        'NÃO use para listar ou buscar grupos de treino (use listar_grupos ou buscar_grupos). ' +
        'Só leitura: não envia nem apaga mensagens.',
    input: {
        grupo_id: z.number().int().min(1).describe('ID numérico do grupo/sala de chat (ex.: 1).'),
        limite: z.number().int().min(1).max(50).default(10).describe('Quantidade máxima de mensagens (1 a 50).')
    },
    handle: async ({ grupo_id, limite }) => ChatMessageService.latestByRoom(grupo_id, limite)
})
